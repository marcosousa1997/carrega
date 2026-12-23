-- Carrega! · prémios sorteados por lugar, consolação do 4.º para baixo e títulos especiais tirados do que aconteceu na partida

-- O que cada pessoa fez nesta partida (só o servidor lê)
create table if not exists public.cr_feitos (
  sala text not null references public.cr_salas(code) on delete cascade,
  id uuid not null,
  ms int,                           -- resposta certa mais rápida
  perdido int not null default 0,   -- pontos perdidos por erros, roubos e sardinhas
  mj int not null default 0,        -- pontos ganhos em minijogos
  queimou int not null default 0,   -- vezes que a sardinha rebentou nas mãos
  roubos int not null default 0,    -- vezes que roubou no Carteirista
  pior int not null default 1,      -- pior lugar em que esteve
  primary key (sala, id)
);
alter table public.cr_feitos enable row level security;
revoke all on public.cr_feitos from anon, authenticated;

-- Últimos prémios dados por cada TV, para não se repetirem na partida seguinte
create table if not exists public.cr_premios_tv (
  host uuid primary key,
  premios text[] not null,
  em timestamptz not null default now()
);
alter table public.cr_premios_tv enable row level security;
revoke all on public.cr_premios_tv from anon, authenticated;

-- Sorteia tudo quando a partida acaba; o resultado vai no estado da sala, igual para a TV e para os telemóveis
create or replace function public.cr_premiar(p_code text, p_host uuid) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare
  v_niveis jsonb := '[["faqueiro","presunto","televisao","bicicleta"],["galo","garrafao","ventoinha","panela"],["porco","peixinho","manjerico","chinelos"]]';
  v_ord uuid[]; v_n int; v_ult text[]; v_pr text[] := '{}'; v_p text; i int; v_cons jsonb; v_t1 jsonb; v_t2 jsonb; v_tits jsonb := '[]'; v_cand jsonb;
begin
  select array_agg(id order by altura desc nulls last, pontos desc, entrou_em) into v_ord from cr_jogadores where sala = p_code;
  v_n := coalesce(cardinality(v_ord), 0);
  if v_n = 0 then return '{}'; end if;
  select premios into v_ult from cr_premios_tv where host = p_host;
  for i in 1..3 loop
    select x into v_p from jsonb_array_elements_text(v_niveis -> (i - 1)) x where x is distinct from v_ult[i] order by random() limit 1;
    v_pr := v_pr || v_p;
  end loop;
  insert into cr_premios_tv (host, premios) values (p_host, v_pr) on conflict (host) do update set premios = excluded.premios, em = now();

  select coalesce(jsonb_object_agg(v_ord[3 + k], x), '{}') into v_cons
    from (select x, row_number() over (order by random())::int k from unnest(array['rifa-branca','guardanapo','sardinha-queimada','balao-furado','copo-vazio']) x) c
    where 3 + k <= v_n;

  if v_n >= 2 then
    with f as (select f.*, array_position(v_ord, f.id) pos from cr_feitos f where f.sala = p_code and f.id = any (v_ord)),
    cand (t, id, pos, v) as (
    (select 'rapido', id, pos, replace(to_char(greatest(ms, 100) / 1000.0, 'FM990.0'), '.', ',') from f where ms is not null order by ms limit 1)
    union all (select 'azarado', id, pos, perdido::text from f where perdido >= 200 order by perdido desc, pos desc limit 1)
    union all (select 'minijogos', id, pos, mj::text from f where mj > 0 order by mj desc, pos desc limit 1)
    union all (select 'queimado', id, pos, queimou::text from f where queimou > 0 order by queimou desc, random() limit 1)
    union all (select 'ladrao', id, pos, roubos::text from f where roubos > 0 order by roubos desc, random() limit 1)
    union all (select 'reviravolta', id, pos, pior || '|' || pos from f where pior - pos >= 2 order by pior - pos desc, pos limit 1))
    select jsonb_agg(to_jsonb(cand)) into v_cand from cand;
    -- de preferência para quem ficou fora do pódio e só em último caso para quem ganhou
    select jsonb_build_object('t', t, 'id', id, 'v', v) into v_t1
      from jsonb_to_recordset(coalesce(v_cand, '[]')) as c(t text, id uuid, pos int, v text) order by pos > 3 desc, pos = 1, random() limit 1;
    if v_t1 is not null then
      v_tits := jsonb_build_array(v_t1);
      if v_n >= 3 then
        select jsonb_build_object('t', t, 'id', id, 'v', v) into v_t2
          from jsonb_to_recordset(coalesce(v_cand, '[]')) as c(t text, id uuid, pos int, v text)
          where id <> (v_t1 ->> 'id')::uuid and t <> v_t1 ->> 't' order by pos > 3 desc, pos = 1, random() limit 1;
        if v_t2 is not null then v_tits := v_tits || v_t2; end if;
      end if;
    end if;
  end if;
  return jsonb_build_object('premios', to_jsonb(v_pr), 'consolo', v_cons, 'titulos', v_tits);
end $$;

-- Vai tomando nota do que acontece; se algo falhar aqui, a partida continua na mesma
create or replace function public.cr_ao_mudar() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare v_tipo text := new.estado ->> 'tipo';
begin
  if new.fase = 'fim' and old.fase = 'fim' then new.estado := old.estado; return new; end if;
  begin
    if new.fase = 'fim' then
      new.estado := coalesce(new.estado, '{}') || cr_premiar(new.code, new.host);
    elsif new.fase = 'espera' and old.fase <> 'espera' then
      update cr_feitos set ms = null, perdido = 0, mj = 0, queimou = 0, roubos = 0, pior = 1 where sala = new.code;
    elsif new.fase = 'resultado' and old.fase in ('pergunta', 'minijogo') then
      insert into cr_feitos as f (sala, id, ms, perdido, mj, queimou, pior)
      select new.code, j.id,
        case when j.g > 0 and v_tipo in ('aquecimento', 'campainha', 'dedo_rapido', 'carteirista', 'desfolhada', 'partida', 'baile', 'risca')
          then (select round(t.t_toque - new.abre_em)::int from cr_toques t where t.sala = new.code and t.seq = new.seq and t.jogador = j.id limit 1) end,
        greatest(0, -j.g) + 100 * (select count(*)::int from jsonb_array_elements_text(coalesce(new.estado -> 'bloqueados', '[]')) b where b = j.id::text)
          + case when new.estado ->> 'queimou' = j.id::text then 300 else 0 end,
        case when old.fase = 'minijogo' then greatest(0, j.g) else 0 end,
        case when new.estado ->> 'queimou' = j.id::text then 1 else 0 end,
        j.lugar
      from (select id, coalesce((new.estado -> 'ganhos' ->> id::text)::numeric, 0)::int g, case when v_tipo = 'pau_de_sebo' then 1 else (rank() over (order by pontos desc))::int end lugar
            from cr_jogadores where sala = new.code) j
      on conflict (sala, id) do update set ms = least(f.ms, excluded.ms), perdido = f.perdido + excluded.perdido, mj = f.mj + excluded.mj,
        queimou = f.queimou + excluded.queimou, pior = greatest(f.pior, excluded.pior);
    elsif new.estado ? 'roubo' and not coalesce(old.estado, '{}') ? 'roubo' then
      update cr_feitos set roubos = roubos + 1 where sala = new.code and id::text = new.estado -> 'roubo' ->> 'para';
      update cr_feitos set perdido = perdido + 200 where sala = new.code and id::text = new.estado -> 'roubo' ->> 'de';
    end if;
  exception when others then
    raise warning 'cr_ao_mudar: %', sqlerrm;
  end;
  return new;
end $$;

create or replace trigger cr_salas_ao_mudar before update on public.cr_salas for each row execute function public.cr_ao_mudar();

revoke execute on function public.cr_premiar(text, uuid), public.cr_ao_mudar() from public, anon, authenticated;
