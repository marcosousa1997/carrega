-- Saídas: quem deixa de dar sinal durante 20 s fica ausente ("foi buscar uma bifana") até voltar.
-- O sinal de vida fica numa tabela à parte, sem realtime, para não acordar todos os ecrãs a cada sinal.
create table if not exists public.cr_presenca (
  sala text not null references public.cr_salas(code) on delete cascade,
  id uuid not null,
  visto_em timestamptz not null default now(),
  primary key (sala, id)
);
alter table public.cr_presenca enable row level security;
revoke all on public.cr_presenca from public, anon, authenticated;

alter table public.cr_jogadores add column if not exists ausente boolean not null default false;
alter table public.cr_salas add column if not exists chefe_titular uuid;  -- a quem se devolve o comando quando voltar

-- Interno: por quantas respostas é que a pergunta aberta deve esperar
create or replace function public.cr_recontar(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare s cr_salas; v_n int;
begin
  select * into s from cr_salas where code = p_code;
  if not found or s.fase not in ('pergunta', 'minijogo') or s.estado ->> 'tipo' = 'sardinha' then return; end if;
  select count(*) into v_n from cr_jogadores j where j.sala = p_code and (
    (not j.ausente and (s.estado ->> 'tipo' <> 'pau_de_sebo' or j.altura > 0))
    or exists (select 1 from cr_toques t where t.sala = p_code and t.seq = s.seq and t.jogador = j.id));
  if v_n is distinct from (s.estado ->> 'elegiveis')::int then
    update cr_salas set estado = jsonb_set(estado, '{elegiveis}', to_jsonb(v_n)), updated_at = now() where code = p_code;
  end if;
end $$;

-- Interno: arruma a sala depois de alguém sair (comando, sardinha, contagem, sala vazia)
create or replace function public.cr_arrumar(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare s cr_salas; v_prox uuid; v_port uuid; v_agora double precision := cr_agora();
begin
  select * into s from cr_salas where code = p_code for update;
  if not found then return; end if;
  if s.chefe is not null and not exists (select 1 from cr_jogadores where sala = p_code and id = s.chefe and not ausente) then
    select id into v_prox from cr_jogadores where sala = p_code and not ausente order by entrou_em limit 1;
    if v_prox is not null then
      update cr_salas set chefe = v_prox, updated_at = now(),
        chefe_titular = (select j.id from cr_jogadores j where j.sala = p_code and j.id = coalesce(s.chefe_titular, s.chefe))
      where code = p_code;
    end if;
  end if;
  if s.fase in ('pergunta', 'resultado', 'minijogo') and not s.pausa
     and not exists (select 1 from cr_jogadores where sala = p_code and not ausente) then
    update cr_salas set pausa = true, pausada_em = v_agora, updated_at = now() where code = p_code;
  end if;
  if s.fase = 'pergunta' and s.estado ->> 'tipo' = 'sardinha' then
    v_port := (s.estado ->> 'portador')::uuid;
    if not exists (select 1 from cr_jogadores where sala = p_code and id = v_port and not ausente) then
      select id into v_prox from cr_jogadores where sala = p_code and not ausente order by random() limit 1;
      if v_prox is not null then
        update cr_salas set estado = estado || jsonb_build_object('portador', v_prox, 'fugiu', v_port),
          fecha_em = greatest(fecha_em, v_agora + 12000), updated_at = now()
        where code = p_code;
      end if;
    end if;
  end if;
  perform cr_recontar(p_code);
end $$;

-- Os telemóveis chamam isto de 6 em 6 s enquanto estão à vista
create or replace function public.cr_presente(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare v_me uuid := auth.uid(); v_voltou boolean; s cr_salas;
begin
  if not exists (select 1 from cr_jogadores where sala = p_code and id = v_me) then return; end if;
  insert into cr_presenca (sala, id) values (p_code, v_me)
  on conflict (sala, id) do update set visto_em = now();
  update cr_jogadores set ausente = false where sala = p_code and id = v_me and ausente;
  v_voltou := found;
  select * into s from cr_salas where code = p_code;
  if s.chefe_titular = v_me then
    update cr_salas set chefe = v_me, chefe_titular = null, updated_at = now() where code = p_code;
  elsif s.chefe is null or (s.chefe <> v_me and not exists (select 1 from cr_jogadores where sala = p_code and id = s.chefe and not ausente)) then
    update cr_salas set chefe = v_me, updated_at = now(),
      chefe_titular = (select j.id from cr_jogadores j where j.sala = p_code and j.id = coalesce(s.chefe_titular, s.chefe))
    where code = p_code;
  end if;
  if v_voltou then perform cr_recontar(p_code); end if;
end $$;

-- O ecrã principal pergunta de 5 em 5 s quem deixou de dar sinal. Quem nunca deu sinal (versão antiga, campainha física) nunca fica ausente.
create or replace function public.cr_ausencias(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not exists (select 1 from cr_salas where code = p_code and host = auth.uid()) then return; end if;
  update cr_jogadores j set ausente = true from cr_presenca p
  where j.sala = p_code and p.sala = j.sala and p.id = j.id and not j.ausente and p.visto_em < now() - interval '20 seconds';
  if found then perform cr_arrumar(p_code); end if;
end $$;

-- Quem manda pode tirar alguém da sala
create or replace function public.cr_tirar(p_code text, p_id uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not cr_manda(p_code) or p_id = auth.uid() then return; end if;
  delete from cr_toques t using cr_salas s where s.code = p_code and t.sala = p_code and t.seq = s.seq and t.jogador = p_id and s.fase in ('pergunta', 'minijogo');
  delete from cr_presenca where sala = p_code and id = p_id;
  delete from cr_jogadores where sala = p_code and id = p_id;
  if not found then return; end if;
  update cr_salas set updated_at = now(), chefe_titular = nullif(chefe_titular, p_id),
    estado = case when fase in ('pergunta', 'minijogo') and estado ? 'respondidos'
      then jsonb_set(estado, '{respondidos}', to_jsonb((select count(*) from cr_toques t where t.sala = p_code and t.seq = cr_salas.seq))) else estado end
  where code = p_code;
  perform cr_arrumar(p_code);
end $$;

create or replace function public.cr_chefe(p_code text, p_para uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  update cr_salas set chefe = p_para, chefe_titular = null, updated_at = now()
  where code = p_code and cr_manda(p_code) and exists (select 1 from cr_jogadores where sala = p_code and id = p_para);
end $$;

-- As funções do jogo deixam de contar com quem está ausente
do $do$
declare d text; n text; a text[]; i int;
begin
  -- cr_proxima: contagem e sardinha
  d := pg_get_functiondef('public.cr_proxima(text)'::regprocedure);
  a := array[
    'select count(*) into v_eleg from cr_jogadores where sala = p_code and altura > 0;',
    'select count(*) into v_eleg from cr_jogadores where sala = p_code and altura > 0 and not ausente;',
    'select count(*) into v_eleg from cr_jogadores where sala = p_code;',
    'select count(*) into v_eleg from cr_jogadores where sala = p_code and not ausente;',
    'v_estado := v_estado || jsonb_build_object(''portador'', v_port);',
    'if not exists (select 1 from cr_jogadores where sala = p_code and id = v_port and not ausente) then
      select id into v_port from cr_jogadores where sala = p_code order by ausente, random() limit 1;
    end if;
    v_estado := v_estado || jsonb_build_object(''portador'', v_port);'];
  for i in 1..3 loop
    n := replace(d, a[2*i-1], a[2*i]);
    if n = d then raise exception 'cr_proxima: troca % falhou', i; end if;
    d := n;
  end loop;
  execute d;

  d := pg_get_functiondef('public.cr_mj_iniciar(text,integer)'::regprocedure);
  n := replace(d, 'select count(*) into v_n from cr_jogadores where sala = p_code;', 'select count(*) into v_n from cr_jogadores where sala = p_code and not ausente;');
  if n = d then raise exception 'cr_mj_iniciar: troca falhou'; end if;
  execute n;

  -- escolhas ao acaso quando ninguém escolhe: primeiro quem está presente; à sardinha só se atira a quem está
  d := pg_get_functiondef('public.cr_passar(text,uuid)'::regprocedure);
  n := replace(d, 'order by random()', 'order by ausente, random()');
  n := replace(n, 'and id = v_alvo)', 'and id = v_alvo and not ausente)');
  if n not like '%order by ausente, random()%' or n not like '%v_alvo and not ausente)%' then raise exception 'cr_passar: troca falhou'; end if;
  execute n;

  d := pg_get_functiondef('public.cr_pregar(text,uuid,text)'::regprocedure);
  n := replace(d, 'order by random()', 'order by ausente, random()');
  if n = d then raise exception 'cr_pregar: troca falhou'; end if;
  execute n;
end $do$;

revoke execute on function public.cr_recontar(text), public.cr_arrumar(text) from public, anon, authenticated;
revoke execute on function public.cr_presente(text), public.cr_ausencias(text), public.cr_tirar(text, uuid) from public, anon;
grant execute on function public.cr_presente(text), public.cr_ausencias(text), public.cr_tirar(text, uuid) to authenticated;
