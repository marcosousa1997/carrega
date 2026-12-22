-- O anfitrião no telemóvel: quem entra primeiro na sala manda (ou quem receber o comando)
alter table public.cr_salas add column if not exists chefe uuid;
alter table public.cr_salas add column if not exists pausa boolean not null default false;
alter table public.cr_salas add column if not exists pausada_em double precision;

-- Manda quem criou a sala (a TV) ou quem tem o comando
create or replace function public.cr_manda(p_code text) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from cr_salas where code = p_code and auid is not null and (host = auid or chefe = auid))
  from (select auth.uid() as auid) u
$$;
revoke execute on function public.cr_manda(text) from public, anon, authenticated;

create or replace function public.cr_config(p_code text, p_duracao text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  update cr_salas set duracao = p_duracao, plano = cr_plano(p_duracao), updated_at = now()
  where code = p_code and cr_manda(p_code) and fase = 'espera';
end $$;

create or replace function public.cr_config_mj(p_code text, p_ligado boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  update cr_salas set minijogos = p_ligado, updated_at = now() where code = p_code and cr_manda(p_code) and fase = 'espera';
end $$;

create or replace function public.cr_config_distancia(p_code text, p_ligado boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  update cr_salas set distancia = p_ligado, updated_at = now() where code = p_code and cr_manda(p_code);
end $$;

create or replace function public.cr_reiniciar(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare v_dur text;
begin
  if not cr_manda(p_code) then return; end if;
  select duracao into v_dur from cr_salas where code = p_code;
  update cr_jogadores set pontos = 0, altura = null where sala = p_code;
  update cr_salas set fase = 'espera', ronda = -1, pergunta_n = 0, pergunta = null, estado = '{}',
    plano = cr_plano(v_dur), iniciada = null, pausa = false, pausada_em = null, updated_at = now()
  where code = p_code;
end $$;

-- Pausa: a pergunta em curso acaba e o jogo espera no resultado. A sardinha não queima durante a pausa.
create or replace function public.cr_retomar(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare v_desde double precision;
begin
  select pausada_em into v_desde from cr_salas where code = p_code and pausa;
  if not found then return; end if;
  update cr_segredos set queima_em = queima_em + greatest(0, cr_agora() - coalesce(v_desde, cr_agora())) where sala = p_code and queima_em is not null;
  update cr_salas set pausa = false, pausada_em = null, updated_at = now() where code = p_code;
end $$;
revoke execute on function public.cr_retomar(text) from public, anon, authenticated;

create or replace function public.cr_pausa(p_code text, p_ligada boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not cr_manda(p_code) then return; end if;
  if coalesce(p_ligada, false) then
    update cr_salas set pausa = true, pausada_em = cr_agora(), updated_at = now()
    where code = p_code and not pausa and fase in ('pergunta', 'resultado', 'minijogo');
  else
    perform cr_retomar(p_code);
  end if;
end $$;

-- Avanço automático (o ecrã principal): espera enquanto houver pausa
create or replace function public.cr_auto(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if (select pausa from cr_salas where code = p_code) then return; end if;
  perform cr_proxima(p_code);
end $$;

-- Passar o comando a outra pessoa da sala
create or replace function public.cr_chefe(p_code text, p_para uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  update cr_salas set chefe = p_para, updated_at = now()
  where code = p_code and cr_manda(p_code) and exists (select 1 from cr_jogadores where sala = p_code and id = p_para);
end $$;

-- Quem entra primeiro fica com o comando
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.cr_entrar(text,text,text)'::regprocedure);
  n := replace(d, 'update cr_salas set updated_at = now() where code = v_code;',
    'update cr_salas set updated_at = now(), chefe = coalesce(chefe, auth.uid()) where code = v_code;');
  if n = d then raise exception 'cr_entrar: troca falhou'; end if;
  execute n;
end $do$;

-- cr_proxima: também para quem tem o comando; tira a pausa e nunca salta um minijogo a meio
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.cr_proxima(text)'::regprocedure);
  n := replace(d, 'if s.host <> auth.uid() then raise exception ''só o anfitrião''; end if;',
    'if not cr_manda(p_code) then raise exception ''só o anfitrião''; end if;
  perform cr_retomar(p_code);');
  n := replace(n, 'if s.fase = ''pergunta'' then return; end if;', 'if s.fase in (''pergunta'', ''minijogo'') then return; end if;');
  if n not like '%cr_manda(p_code)%' or n not like '%perform cr_retomar(p_code)%' or n not like '%in (''pergunta'', ''minijogo'')%' then
    raise exception 'cr_proxima: troca falhou'; end if;
  execute n;
end $do$;

revoke execute on function public.cr_auto(text), public.cr_pausa(text, boolean), public.cr_chefe(text, uuid) from public, anon;
grant execute on function public.cr_auto(text), public.cr_pausa(text, boolean), public.cr_chefe(text, uuid) to authenticated;
