-- Carrega! · prémios em três escalões (1.º, 2.º e 3.º lugar), cada um com prémios normais e raros, e mais consolações

-- Sorteia tudo quando a partida acaba; o resultado vai no estado da sala, igual para a TV e para os telemóveis
create or replace function public.cr_premiar(p_code text, p_host uuid) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare
  c_raro constant numeric := 0.2; -- em cada lugar, 1 prémio em 5 é dos raros
  v_normais jsonb := '[["faqueiro","presunto","televisao","bicicleta","cabaz","leitao"],["galo","garrafao","ventoinha","panela","radio","manta"],["porco","peixinho","manjerico","chinelos","chapeu","pao-de-lo"]]';
  v_raros jsonb := '[["madeira","acores","quinhentos","trator"],["marisco","termas"],["peluche","bifanas"]]';
  v_ord uuid[]; v_n int; v_ult text[]; v_pr text[] := '{}'; v_p text; i int; v_cons jsonb; v_t1 jsonb; v_t2 jsonb; v_tits jsonb := '[]'; v_cand jsonb;
begin
  select array_agg(id order by altura desc nulls last, pontos desc, entrou_em) into v_ord from cr_jogadores where sala = p_code;
  v_n := coalesce(cardinality(v_ord), 0);
  if v_n = 0 then return '{}'; end if;
  -- fica o que não sai há mais tempo nesta TV; os que não saíram nas últimas quatro partidas têm todos a mesma hipótese
  select premios into v_ult from cr_premios_tv where host = p_host;
  v_ult := coalesce(v_ult, '{}');
  for i in 1..3 loop
    select x into v_p from jsonb_array_elements_text((case when random() < c_raro then v_raros else v_normais end) -> (i - 1)) x order by coalesce(array_position(v_ult, x), 99) desc, random() limit 1;
    v_pr := v_pr || v_p;
  end loop;
  insert into cr_premios_tv (host, premios) values (p_host, v_pr) on conflict (host) do update set premios = (excluded.premios || cr_premios_tv.premios)[1:12], em = now();

  select coalesce(jsonb_object_agg(v_ord[3 + k], x), '{}') into v_cons
    from (select x, row_number() over (order by random())::int k from unnest(array['rifa-branca','guardanapo','sardinha-queimada','balao-furado','copo-vazio','meia','pilha','guarda-chuva','caroco','vale']) x) c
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

revoke execute on function public.cr_premiar(text, uuid) from public, anon, authenticated;
