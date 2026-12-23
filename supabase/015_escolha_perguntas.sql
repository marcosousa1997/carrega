-- Carrega! · escolha das perguntas: a dificuldade sobe ao longo da partida, o jogo lembra-se do que cada pessoa já viu
-- noutras noites, o mesmo facto não sai duas vezes e as músicas sem excerto certo ficam de fora durante um tempo.

create table if not exists public.cr_vistas (
  quem uuid not null,          -- a TV e cada jogador presente
  pergunta int not null references public.cr_perguntas(id) on delete cascade,
  visto_em timestamptz not null default now(),
  primary key (quem, pergunta)
);
create index if not exists cr_vistas_pergunta on public.cr_vistas (pergunta);
alter table public.cr_vistas enable row level security;
revoke all on public.cr_vistas from anon, authenticated;

-- Nível pretendido (1 fácil, 2 média, 3 difícil) conforme a ronda e a altura da partida
create or replace function public.cr_nivel(p_tipo text, p_ronda int, p_rondas int, p_n int, p_de int) returns int
language plpgsql volatile set search_path = public as $$
declare a double precision := random(); meio boolean := p_ronda * 2 >= p_rondas;
begin
  if p_tipo = 'aquecimento' then return 1; end if;
  if p_tipo = 'sardinha' then return case when a < 0.75 then 1 else 2 end; end if;
  if p_tipo = 'pau_de_sebo' then
    if p_n * 3 <= p_de then return 2; end if;
    return case when a < 0.65 then 3 else 2 end;
  end if;
  if meio then return case when a < 0.15 then 1 when a < 0.78 then 2 else 3 end; end if;
  return case when a < 0.55 then 1 else 2 end;
end $$;
revoke execute on function public.cr_nivel(text, int, int, int, int) from public, anon, authenticated;

do $do$
declare d text; n text;
begin
  select pg_get_functiondef('public.cr_proxima(text)'::regprocedure) into d;
  if d like '%cr_vistas%' then return; end if;

  n := replace(d, 'v_queima double precision;
begin', 'v_queima double precision;
  v_alvo int; v_quem uuid[]; v_irmas int[]; v_vez int;
begin');
  if n = d then raise exception 'declaração não encontrada'; end if; d := n;

  n := replace(d, 'select * into q from cr_perguntas where formato = v_formato and id <> all (v_usadas) and (sala is null or sala = p_code)
    order by case when v_casa then sala is null else sala is not null end, random() limit 1;
  if not found then
    v_usadas := array(select u from unnest(s.usadas) u where u not in (select id from cr_perguntas where formato = v_formato));
    select * into q from cr_perguntas where formato = v_formato and (sala is null or sala = p_code) order by random() limit 1;
  end if;
', 'v_alvo := cr_nivel(v_tipo, v_r, jsonb_array_length(s.plano), v_n, (s.plano -> v_r ->> ''n'')::int);
  v_quem := array[s.host] || array(select id from cr_jogadores where sala = p_code);
  for v_vez in 1..2 loop
    -- primeiro o que ninguém aqui viu, no nível pretendido; depois o que foi visto há mais tempo
    select p.* into q from cr_perguntas p
      left join lateral (select max(w.visto_em)::date as dia from cr_vistas w where w.pergunta = p.id and w.quem = any (v_quem)) v on true
      where p.formato = v_formato and p.id <> all (v_usadas) and (p.sala is null or p.sala = p_code)
        and (p.falhou_em is null or p.falhou_em < now() - interval ''60 days'')
      order by case when v_casa then p.sala is null else p.sala is not null end, v.dia is not null,
        case when v.dia is null then abs(p.dificuldade - v_alvo) end, v.dia, abs(p.dificuldade - v_alvo), random() limit 1;
    exit when found;
    v_usadas := array(select u from unnest(v_usadas) u where u not in (select id from cr_perguntas where formato = v_formato));
  end loop;
  if q.id is null then raise exception ''sem perguntas''; end if;
  v_irmas := array(select id from cr_perguntas where id = q.id or (q.facto is not null and facto = q.facto));
  if q.sala is null then
    insert into cr_vistas (quem, pergunta) select u, i from unnest(v_quem) u cross join unnest(v_irmas) i
      on conflict (quem, pergunta) do update set visto_em = now();
  end if;
');
  if n = d then raise exception 'escolha da pergunta não encontrada'; end if; d := n;

  n := replace(d, 'p2.opcoes[1] <> q.opcoes[1] order by random() limit 3', 'p2.opcoes[1] <> q.opcoes[1]
      order by p2.extra ->> ''grupo'' is distinct from q.extra ->> ''grupo'', random() limit 3');
  if n = d then raise exception 'opções das músicas não encontradas'; end if; d := n;

  n := replace(d, 'usadas = v_usadas || q.id,', 'usadas = v_usadas || v_irmas,');
  if n = d then raise exception 'lista de usadas não encontrada'; end if;
  execute n;

  select pg_get_functiondef('public.cr_criar_sala(text)'::regprocedure) into d;
  n := replace(d, 'delete from cr_salas where updated_at < now() - interval ''24 hours'';', 'delete from cr_salas where updated_at < now() - interval ''24 hours'';
  delete from cr_vistas where visto_em < now() - interval ''18 months'';');
  if n = d then raise exception 'limpeza das salas não encontrada'; end if;
  execute n;
end $do$;

-- Só a função que vai buscar os excertos pode marcar uma música como falhada
create or replace function public.cr_musica_falhou(p_code text) returns void
language sql security definer set search_path = public as $$
  update cr_perguntas p set falhou_em = now() from cr_salas s
    where s.code = p_code and p.id = (s.pergunta ->> 'id')::int and p.formato = 'musica' and p.sala is null;
$$;
revoke execute on function public.cr_musica_falhou(text) from public, anon, authenticated;
grant execute on function public.cr_musica_falhou(text) to service_role;
