-- Minijogos novos (Carrinhos de Choque, Estrado a Cair, Cinco na Grelha, Corta ao Meio, Foguete na Mão, Salto à Fogueira, Malha).
-- As regras correm no ecrã principal, com os telemóveis ligados em direto; aqui sorteia-se o jogo e dão-se os pontos.
create or replace function public.cr_mj_iniciar(p_code text, p_para int) returns void
language plpgsql security definer set search_path to 'public' as $$
declare
  s cr_salas; v_mj text; v_agora double precision := cr_agora(); v_abre double precision; v_n int; v_usados text[];
  todos text[] := array['carrinhos','estrado','grelha','corte','foguete','fogueira','malha'];
begin
  select * into s from cr_salas where code = p_code for update;
  -- só os 5 últimos contam como usados, para a segunda partida seguida não repetir logo os mesmos
  v_usados := s.mj_usados[greatest(1, coalesce(array_length(s.mj_usados, 1), 0) - 4):];
  select x into v_mj from unnest(todos) x where x <> all (coalesce(v_usados, '{}')) order by random() limit 1;
  v_abre := v_agora + 9000;
  select count(*) into v_n from cr_jogadores where sala = p_code and not ausente;
  update cr_salas set fase = 'minijogo', seq = s.seq + 1, pergunta = null, abre_em = v_abre, fecha_em = v_abre + 120000,
    estado = jsonb_strip_nulls(jsonb_build_object('tipo', 'minijogo', 'mj', v_mj, 'mj_para', p_para, 'intro', true, 'respondidos', 0,
      'elegiveis', v_n, 'direto', true, 'pregou', case when jsonb_typeof(s.estado -> 'pregou') = 'object' then s.estado -> 'pregou' end)),
    mj_usados = coalesce(v_usados, '{}') || v_mj, updated_at = now()
  where code = p_code;
  delete from cr_toques where sala = p_code and seq = s.seq + 1;
  insert into cr_segredos (sala, certa, ordem, valor, extra) values (p_code, null, null, null, '{}'::jsonb)
  on conflict (sala) do update set certa = null, ordem = null, valor = null, extra = excluded.extra;
end $$;
revoke execute on function public.cr_mj_iniciar(text, int) from public, anon, authenticated;

-- Reserva: se a ligação em direto de um telemóvel falhar, os toques seguem por aqui e o ecrã principal vem buscá-los
create or replace function public.cr_mj_toques(p_code text, p_toques jsonb) returns void
language plpgsql security definer set search_path to 'public' as $$
declare s cr_salas; v_me uuid := auth.uid();
begin
  select * into s from cr_salas where code = p_code;
  if not found or s.fase <> 'minijogo' or jsonb_typeof(p_toques) <> 'array' or pg_column_size(p_toques) > 8000 then return; end if;
  if not exists (select 1 from cr_jogadores where sala = p_code and id = v_me) then return; end if;
  insert into cr_toques (sala, seq, jogador, t_toque, dados, recebido) values (p_code, s.seq, v_me, cr_agora(), jsonb_build_object('toques', p_toques), cr_agora())
  on conflict (sala, seq, jogador) do update set dados = excluded.dados, t_toque = excluded.t_toque, recebido = excluded.recebido;
end $$;

-- Ecrã principal: entrega o resultado. p_res = [{id, v (maior é melhor; sem v não jogou), d (texto), b (bónus até 100)}]
-- 500 para o primeiro e zero para o último; empates repartem.
create or replace function public.cr_mj_resultado(p_code text, p_res jsonb) returns void
language plpgsql security definer set search_path to 'public' as $$
declare s cr_salas; r record; v_n int; v_res jsonb := '[]'::jsonb; v_ganhos jsonb := '{}'::jsonb; v_pts int; tab int[];
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.host <> auth.uid() or s.fase <> 'minijogo' or jsonb_typeof(p_res) <> 'array' then return; end if;
  create temp table if not exists _mj (id uuid, v numeric, d text, b int) on commit drop;
  truncate _mj;
  insert into _mj select distinct on (j.id) j.id, (x ->> 'v')::numeric, left(x ->> 'd', 60), least(100, greatest(0, coalesce((x ->> 'b')::int, 0)))
    from jsonb_array_elements(p_res) x join cr_jogadores j on j.sala = p_code and j.id::text = x ->> 'id';
  select count(*) into v_n from _mj where v is not null;
  tab := case when v_n <= 1 then array[500] when v_n = 2 then array[500, 0] when v_n = 3 then array[500, 250, 0] when v_n = 4 then array[500, 300, 150, 0] else array[500, 300, 200, 100] end;
  for r in
    select o.*, (select avg(coalesce(tab[k], 0)) from generate_series(o.pos, o.pos + o.iguais - 1) k) as media
    from (select m.*, rank() over (order by v desc nulls last) as pos, count(*) over (partition by v) as iguais from _mj m) o order by o.pos, o.id
  loop
    v_pts := case when r.v is null then 0 else round(r.media / 10) * 10 + r.b end;
    v_res := v_res || jsonb_build_object('id', r.id, 'pts', v_pts, 'd', r.d, 'pos', case when r.v is null then null else r.pos end);
    if v_pts > 0 then
      update cr_jogadores set pontos = pontos + v_pts where sala = p_code and id = r.id;
      v_ganhos := v_ganhos || jsonb_build_object(r.id::text, v_pts);
    end if;
  end loop;
  update cr_salas set fase = 'resultado', estado = estado || jsonb_build_object('mj_res', v_res, 'ganhos', v_ganhos), updated_at = now() where code = p_code;
end $$;
revoke execute on function public.cr_mj_toques(text, jsonb), public.cr_mj_resultado(text, jsonb) from public, anon;
grant execute on function public.cr_mj_toques(text, jsonb), public.cr_mj_resultado(text, jsonb) to authenticated;

-- cr_proxima: um minijogo a cada duas rondas (só com 2 ou mais pessoas) e a partida pregada espera pela pergunta seguinte em que se possa usar
do $do$
declare d text; n text; a text[]; i int;
begin
  d := pg_get_functiondef('public.cr_proxima(text)'::regprocedure);
  a := array[
    'elsif v_r >= 1 and v_n = 1 and not v_fim and v_r < jsonb_array_length(s.plano) and s.minijogos then',
    'elsif v_r >= 2 and v_r % 2 = 0 and v_n = 1 and not v_fim and v_r < jsonb_array_length(s.plano) and s.minijogos
    and (select count(*) from cr_jogadores where sala = p_code and not ausente) >= 2 then',
    'if v_pregou is not null and jsonb_typeof(v_pregou) = ''object'' and v_formato = ''opcoes'' then
    v_estado := v_estado || jsonb_build_object(''partida'', v_pregou || jsonb_build_object(''tapada'', floor(random() * 4)::int));
  end if;',
    'if v_pregou is not null and jsonb_typeof(v_pregou) = ''object'' and v_formato = ''opcoes'' and v_tipo <> ''sardinha'' then
    v_estado := v_estado || jsonb_build_object(''partida'', v_pregou || jsonb_build_object(''tapada'', floor(random() * 4)::int));
  elsif v_pregou is not null and jsonb_typeof(v_pregou) = ''object'' then
    v_estado := v_estado || jsonb_build_object(''pregou'', v_pregou);
  end if;'];
  for i in 1..2 loop
    n := replace(d, a[2*i-1], a[2*i]);
    if n = d and position(a[2*i] in d) = 0 then raise exception 'cr_proxima: troca % falhou', i; end if;
    d := n;
  end loop;
  execute d;
end $do$;
