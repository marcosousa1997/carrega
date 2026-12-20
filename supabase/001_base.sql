-- Carrega! · fase A: salas, jogadores, perguntas, toques e funções do jogo.
-- Tudo o que muda o jogo passa por funções (security definer); os clientes só leem salas e jogadores.

create table if not exists public.cr_salas (
  code text primary key,
  host uuid not null default auth.uid(),
  fase text not null default 'espera',          -- espera | pergunta | resultado | fim
  duracao text not null default 'normal',
  plano jsonb not null default '[]'::jsonb,     -- [{tipo, n}]
  ronda int not null default -1,
  pergunta_n int not null default 0,
  seq int not null default 0,
  pergunta jsonb,                               -- {id, tema, texto, opcoes} sem a resposta
  abre_em double precision,                     -- hora do servidor em ms
  fecha_em double precision,
  estado jsonb not null default '{}'::jsonb,
  usadas int[] not null default '{}',
  iniciada timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cr_jogadores (
  sala text not null references public.cr_salas(code) on delete cascade,
  id uuid not null default auth.uid(),
  nome text not null,
  cor text not null,
  pontos int not null default 0,
  entrou_em timestamptz not null default now(),
  primary key (sala, id)
);

create table if not exists public.cr_perguntas (
  id serial primary key,
  tema text not null,
  texto text not null,
  opcoes text[] not null,          -- a certa é guardada primeiro; o jogo baralha
  certa int not null default 0,
  dificuldade int not null default 1,
  fonte text
);

create table if not exists public.cr_toques (
  sala text not null references public.cr_salas(code) on delete cascade,
  seq int not null,
  jogador uuid not null,
  t_toque double precision not null,   -- instante do toque, já na hora do servidor
  opcao int,
  recebido double precision not null,
  primary key (sala, seq, jogador)
);

create table if not exists public.cr_segredos (
  sala text primary key references public.cr_salas(code) on delete cascade,
  certa int
);

alter table public.cr_salas enable row level security;
alter table public.cr_jogadores enable row level security;
alter table public.cr_perguntas enable row level security;
alter table public.cr_toques enable row level security;
alter table public.cr_segredos enable row level security;

drop policy if exists "ver salas" on public.cr_salas;
create policy "ver salas" on public.cr_salas for select to authenticated using (true);
drop policy if exists "ver jogadores" on public.cr_jogadores;
create policy "ver jogadores" on public.cr_jogadores for select to authenticated using (true);

revoke all on public.cr_salas, public.cr_jogadores, public.cr_perguntas, public.cr_toques, public.cr_segredos from anon, authenticated;
grant select on public.cr_salas, public.cr_jogadores to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.cr_salas;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.cr_jogadores;
exception when duplicate_object then null; end $$;

-- Hora do servidor em milissegundos (sincronização de relógios)
create or replace function public.cr_agora() returns double precision
language sql volatile security definer set search_path = public
as $$ select extract(epoch from clock_timestamp()) * 1000 $$;

create or replace function public.cr_plano(p_duracao text) returns jsonb
language sql immutable set search_path = public as $$
  select case p_duracao
    when 'curta' then '[{"tipo":"aquecimento","n":5},{"tipo":"campainha","n":6}]'
    when 'longa' then '[{"tipo":"aquecimento","n":6},{"tipo":"campainha","n":8},{"tipo":"aquecimento","n":6},{"tipo":"campainha","n":8},{"tipo":"aquecimento","n":6},{"tipo":"campainha","n":8}]'
    else '[{"tipo":"aquecimento","n":6},{"tipo":"campainha","n":7},{"tipo":"aquecimento","n":6},{"tipo":"campainha","n":7}]'
  end::jsonb
$$;

create or replace function public.cr_criar_sala(p_duracao text default 'normal') returns text
language plpgsql security definer set search_path = public as $$
declare v_code text; v_letras text := 'ABCDEFGHJKLMNPQRSTUVWXYZ'; i int;
begin
  if auth.uid() is null then raise exception 'sem sessão'; end if;
  delete from cr_salas where updated_at < now() - interval '24 hours';
  if (select count(*) from cr_salas where host = auth.uid() and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'demasiadas salas criadas na última hora';
  end if;
  loop
    v_code := '';
    for i in 1..4 loop
      v_code := v_code || substr(v_letras, 1 + floor(random() * length(v_letras))::int, 1);
    end loop;
    exit when not exists (select 1 from cr_salas where code = v_code);
  end loop;
  insert into cr_salas (code, host, duracao, plano)
  values (v_code, auth.uid(), coalesce(p_duracao, 'normal'), cr_plano(coalesce(p_duracao, 'normal')));
  return v_code;
end $$;

create or replace function public.cr_config(p_code text, p_duracao text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update cr_salas set duracao = p_duracao, plano = cr_plano(p_duracao), updated_at = now()
  where code = p_code and host = auth.uid() and fase = 'espera';
end $$;

create or replace function public.cr_entrar(p_code text, p_nome text, p_cor text) returns void
language plpgsql security definer set search_path = public as $$
declare v_code text := upper(trim(p_code)); v_nome text := left(trim(coalesce(p_nome, '')), 16);
begin
  if auth.uid() is null then raise exception 'sem sessão'; end if;
  if not exists (select 1 from cr_salas where code = v_code) then raise exception 'sala não existe'; end if;
  if v_nome = '' then raise exception 'falta o nome'; end if;
  if (select count(*) from cr_jogadores where sala = v_code and id <> auth.uid()) >= 8 then
    raise exception 'sala cheia';
  end if;
  insert into cr_jogadores (sala, id, nome, cor) values (v_code, auth.uid(), v_nome, left(coalesce(p_cor, '#6FA8FF'), 9))
  on conflict (sala, id) do update set nome = excluded.nome, cor = excluded.cor;
  update cr_salas set updated_at = now() where code = v_code;
end $$;

-- Avança para a pergunta seguinte (ou para o fim). Só o ecrã principal.
create or replace function public.cr_proxima(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare
  s cr_salas; q cr_perguntas; v_r int; v_n int; v_tipo text; v_ord int[]; v_ops text[]; v_certa int;
  v_agora double precision := cr_agora(); v_intro boolean; v_dur int; v_abre double precision;
  v_nomes text[]; v_venc text; v_usadas int[];
begin
  select * into s from cr_salas where code = p_code for update;
  if not found then raise exception 'sala não existe'; end if;
  if s.host <> auth.uid() then raise exception 'só o anfitrião'; end if;
  if s.fase = 'pergunta' then return; end if;

  v_r := s.ronda; v_n := s.pergunta_n;
  if v_r < 0 then v_r := 0; v_n := 1;
  elsif v_n < (s.plano -> v_r ->> 'n')::int then v_n := v_n + 1;
  else v_r := v_r + 1; v_n := 1;
  end if;

  if v_r >= jsonb_array_length(s.plano) then
    if s.fase <> 'fim' then
      select array_agg(nome order by pontos desc, entrou_em) into v_nomes from cr_jogadores where sala = p_code;
      v_venc := v_nomes[1];
      insert into registo_partidas (jogo, sala, comecou, acabou, jogadores, vencedor)
      values ('Carrega!', p_code, coalesce(s.iniciada, s.created_at), now(), coalesce(v_nomes, '{}'), v_venc);
    end if;
    update cr_salas set fase = 'fim', estado = '{}', updated_at = now() where code = p_code;
    return;
  end if;

  v_tipo := s.plano -> v_r ->> 'tipo';
  v_usadas := s.usadas;
  select * into q from cr_perguntas where id <> all (v_usadas) order by random() limit 1;
  if not found then
    v_usadas := '{}';
    select * into q from cr_perguntas order by random() limit 1;
  end if;

  select array_agg(i order by random()) into v_ord from generate_series(1, 4) i;
  v_ops := array[q.opcoes[v_ord[1]], q.opcoes[v_ord[2]], q.opcoes[v_ord[3]], q.opcoes[v_ord[4]]];
  v_certa := array_position(v_ord, q.certa + 1) - 1;
  v_intro := v_n = 1;
  v_dur := case v_tipo when 'campainha' then 20000 else 15000 end;
  v_abre := v_agora + case when v_intro then 6000 else 2500 end;

  update cr_salas set
    fase = 'pergunta', ronda = v_r, pergunta_n = v_n, seq = s.seq + 1,
    pergunta = jsonb_build_object('id', q.id, 'tema', q.tema, 'texto', q.texto, 'opcoes', to_jsonb(v_ops)),
    abre_em = v_abre, fecha_em = v_abre + v_dur,
    estado = jsonb_build_object('tipo', v_tipo, 'intro', v_intro, 'bloqueados', '[]'::jsonb, 'respondidos', 0),
    usadas = v_usadas || q.id,
    iniciada = coalesce(s.iniciada, now()),
    updated_at = now()
  where code = p_code;

  insert into cr_segredos (sala, certa) values (p_code, v_certa)
  on conflict (sala) do update set certa = excluded.certa;
end $$;

-- Interno: resposta errada na Campainha
create or replace function public.cr_errar(p_code text, p_jog uuid, p_opcao int) returns void
language plpgsql security definer set search_path = public as $$
begin
  update cr_jogadores set pontos = pontos - 100 where sala = p_code and id = p_jog;
  update cr_salas set estado = estado || jsonb_build_object(
      'bloqueados', coalesce(estado -> 'bloqueados', '[]'::jsonb) || to_jsonb(p_jog::text),
      'respondente', null, 'resposta_ate', null,
      'janela_ate', cr_agora(),
      'ultimo_erro', jsonb_build_object('jogador', p_jog, 'opcao', p_opcao)),
    updated_at = now()
  where code = p_code;
end $$;

-- Toque de um jogador: campainha (p_opcao nula) ou resposta (0 a 3)
create or replace function public.cr_tocar(p_code text, p_t double precision, p_opcao int default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_agora double precision := cr_agora(); v_tipo text; v_certa int; v_me uuid := auth.uid(); v_n int; v_t double precision := p_t;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.fase <> 'pergunta' then return jsonb_build_object('ok', false, 'motivo', 'fechada'); end if;
  if not exists (select 1 from cr_jogadores where sala = p_code and id = v_me) then
    return jsonb_build_object('ok', false, 'motivo', 'fora');
  end if;
  if v_t is null or v_t > v_agora + 200 then v_t := v_agora; end if;
  if v_t < s.abre_em - 100 then return jsonb_build_object('ok', false, 'motivo', 'cedo'); end if;
  if v_t < s.abre_em then v_t := s.abre_em; end if;
  v_tipo := s.estado ->> 'tipo';

  if v_tipo = 'aquecimento' then
    if v_agora > s.fecha_em + 1500 then return jsonb_build_object('ok', false, 'motivo', 'tarde'); end if;
    if p_opcao is null or p_opcao not between 0 and 3 then return jsonb_build_object('ok', false); end if;
    insert into cr_toques (sala, seq, jogador, t_toque, opcao, recebido)
    values (p_code, s.seq, v_me, v_t, p_opcao, v_agora) on conflict do nothing;
    select count(*) into v_n from cr_toques where sala = p_code and seq = s.seq;
    update cr_salas set estado = jsonb_set(estado, '{respondidos}', to_jsonb(v_n)), updated_at = now() where code = p_code;
    return jsonb_build_object('ok', true);
  end if;

  if coalesce(s.estado -> 'bloqueados', '[]'::jsonb) ? v_me::text then
    return jsonb_build_object('ok', false, 'motivo', 'bloqueado');
  end if;

  if p_opcao is null then
    if v_agora > s.fecha_em + 1500 then return jsonb_build_object('ok', false, 'motivo', 'tarde'); end if;
    insert into cr_toques (sala, seq, jogador, t_toque, opcao, recebido)
    values (p_code, s.seq, v_me, v_t, null, v_agora) on conflict do nothing;
    if (s.estado ->> 'respondente') is null and (s.estado ->> 'janela_ate') is null then
      update cr_salas set estado = estado || jsonb_build_object('janela_ate', v_agora + 400), updated_at = now()
      where code = p_code;
    end if;
    return jsonb_build_object('ok', true);
  end if;

  if (s.estado ->> 'respondente') is distinct from v_me::text then
    return jsonb_build_object('ok', false, 'motivo', 'nao_e_a_tua_vez');
  end if;
  select certa into v_certa from cr_segredos where sala = p_code;
  if p_opcao = v_certa then
    update cr_jogadores set pontos = pontos + 200 where sala = p_code and id = v_me;
    update cr_salas set fase = 'resultado',
      estado = estado || jsonb_build_object('certa', v_certa, 'vencedor', v_me, 'escolha', p_opcao, 'respondente', null),
      updated_at = now()
    where code = p_code;
    return jsonb_build_object('ok', true, 'certo', true);
  end if;
  perform cr_errar(p_code, v_me, p_opcao);
  return jsonb_build_object('ok', true, 'certo', false);
end $$;

-- Ecrã principal: passada a janela de 400 ms, escolhe quem carregou primeiro (pelo carimbo, não pela chegada)
create or replace function public.cr_decidir(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_prox uuid; v_ordem jsonb; v_agora double precision := cr_agora();
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.host <> auth.uid() or s.fase <> 'pergunta' then return; end if;
  if (s.estado ->> 'respondente') is not null then return; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', t.jogador, 'nome', j.nome, 'ms', round((t.t_toque - s.abre_em)::numeric)) order by t.t_toque), '[]'::jsonb)
    into v_ordem
    from cr_toques t join cr_jogadores j on j.sala = t.sala and j.id = t.jogador
    where t.sala = p_code and t.seq = s.seq;
  select t.jogador into v_prox from cr_toques t
    where t.sala = p_code and t.seq = s.seq
      and not (coalesce(s.estado -> 'bloqueados', '[]'::jsonb) ? t.jogador::text)
    order by t.t_toque limit 1;
  update cr_salas set
    estado = (estado - 'janela_ate') || jsonb_build_object('ordem', v_ordem, 'respondente', v_prox,
      'resposta_ate', case when v_prox is null then null else v_agora + 8000 end),
    fecha_em = case when v_prox is null then fecha_em else greatest(fecha_em, v_agora + 8500) end,
    updated_at = now()
  where code = p_code;
end $$;

-- Ecrã principal: o respondente ficou sem tempo
create or replace function public.cr_tempo_resposta(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_resp uuid;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.host <> auth.uid() or s.fase <> 'pergunta' then return; end if;
  v_resp := (s.estado ->> 'respondente')::uuid;
  if v_resp is null or cr_agora() < (s.estado ->> 'resposta_ate')::double precision - 200 then return; end if;
  perform cr_errar(p_code, v_resp, null);
end $$;

-- Ecrã principal: fecha a pergunta e mostra a resposta
create or replace function public.cr_fechar(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_certa int; v_acert jsonb := '[]'::jsonb;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.host <> auth.uid() or s.fase <> 'pergunta' then return; end if;
  if (s.estado ->> 'respondente') is not null then return; end if;
  select certa into v_certa from cr_segredos where sala = p_code;
  if s.estado ->> 'tipo' = 'aquecimento' then
    update cr_jogadores j set pontos = j.pontos + 100
      from cr_toques t
      where t.sala = p_code and t.seq = s.seq and t.opcao = v_certa and j.sala = p_code and j.id = t.jogador;
    select coalesce(jsonb_agg(t.jogador::text), '[]'::jsonb) into v_acert
      from cr_toques t where t.sala = p_code and t.seq = s.seq and t.opcao = v_certa;
  end if;
  update cr_salas set fase = 'resultado',
    estado = estado || jsonb_build_object('certa', v_certa, 'acertaram', v_acert),
    updated_at = now()
  where code = p_code;
end $$;

-- Ecrã principal: jogar outra vez com os mesmos jogadores
create or replace function public.cr_reiniciar(p_code text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from cr_salas where code = p_code and host = auth.uid()) then return; end if;
  update cr_jogadores set pontos = 0 where sala = p_code;
  update cr_salas set fase = 'espera', ronda = -1, pergunta_n = 0, pergunta = null, estado = '{}',
    iniciada = null, updated_at = now()
  where code = p_code;
end $$;

revoke execute on function public.cr_errar(text, uuid, int) from public, anon, authenticated;
revoke execute on function public.cr_agora(), public.cr_criar_sala(text), public.cr_config(text, text),
  public.cr_entrar(text, text, text), public.cr_proxima(text), public.cr_tocar(text, double precision, int),
  public.cr_decidir(text), public.cr_tempo_resposta(text), public.cr_fechar(text), public.cr_reiniciar(text)
  from public, anon;
grant execute on function public.cr_agora(), public.cr_criar_sala(text), public.cr_config(text, text),
  public.cr_entrar(text, text, text), public.cr_proxima(text), public.cr_tocar(text, double precision, int),
  public.cr_decidir(text), public.cr_tempo_resposta(text), public.cr_fechar(text), public.cr_reiniciar(text)
  to authenticated;
