-- Carrega! · fase C: minijogos das barracas, entre rondas.
alter table public.cr_salas add column if not exists minijogos boolean not null default true;
alter table public.cr_salas add column if not exists mj_usados text[] not null default '{}';
alter table public.cr_toques add column if not exists dados jsonb;

create or replace function public.cr_config_mj(p_code text, p_ligado boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  update cr_salas set minijogos = p_ligado, updated_at = now() where code = p_code and host = auth.uid() and fase = 'espera';
end $$;

-- O ecrã principal recebe também o valor secreto do minijogo (hora do foguete, da vizinha acordar, etc.)
create or replace function public.cr_extra(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  if not exists (select 1 from cr_salas where code = p_code and host = auth.uid()) then return null; end if;
  select coalesce(extra, '{}'::jsonb) || jsonb_build_object('valor', valor) into v from cr_segredos where sala = p_code;
  return v;
end $$;

create or replace function public.cr_mj_iniciar(p_code text, p_para int) returns void
language plpgsql security definer set search_path = public as $$
declare
  s cr_salas; v_mj text; v_agora double precision := cr_agora(); v_abre double precision; v_fecha double precision;
  v_val numeric; v_extra jsonb := '{}'::jsonb; v_ver double precision; v_n int; v_itens text[]; v_seq int[]; v_usados text[];
  todos text[] := array['foguete','sacos','vizinha','tiro','sardinhas','tocata','roda'];
begin
  select * into s from cr_salas where code = p_code for update;
  v_usados := s.mj_usados;
  select x into v_mj from unnest(todos) x where x <> all (v_usados) order by random() limit 1;
  if v_mj is null then
    v_usados := '{}';
    select x into v_mj from unnest(todos) x order by random() limit 1;
  end if;
  v_abre := v_agora + 7000;
  case v_mj
    when 'foguete' then v_val := v_abre + 2000 + random() * 4000; v_fecha := v_abre + 8500;
    when 'sacos' then v_fecha := v_abre + 10000;
    when 'vizinha' then v_val := v_abre + 6000 + random() * 8000; v_fecha := v_abre + 16000;
    when 'tiro' then v_val := v_abre + 2500 + random() * 2000; v_fecha := v_val + 2500;
    when 'sardinhas' then
      select array_agg((array['sardinha','sardinha','bifana','fartura'])[1 + floor(random() * 4)::int]) into v_itens from generate_series(1, 14);
      v_val := (select count(*) from unnest(v_itens) x where x = 'sardinha');
      v_extra := jsonb_build_object('itens', to_jsonb(v_itens));
      v_ver := v_abre + 9000; v_fecha := v_ver + 10000;
    when 'tocata' then
      select array_agg(floor(random() * 4)::int) into v_seq from generate_series(1, 6);
      v_extra := jsonb_build_object('seq', to_jsonb(v_seq));
      v_ver := v_abre + 6 * 700 + 600; v_fecha := v_ver + 10000;
    when 'roda' then v_val := floor(random() * 4); v_fecha := v_abre + 8000;
  end case;
  select count(*) into v_n from cr_jogadores where sala = p_code;
  update cr_salas set fase = 'minijogo', seq = s.seq + 1, pergunta = null, abre_em = v_abre, fecha_em = v_fecha,
    estado = jsonb_build_object('tipo', 'minijogo', 'mj', v_mj, 'mj_para', p_para, 'intro', true, 'respondidos', 0,
      'elegiveis', v_n, 'ver_ate', v_ver, 'comprimento', 6),
    mj_usados = v_usados || v_mj, updated_at = now()
  where code = p_code;
  insert into cr_segredos (sala, certa, ordem, valor, extra) values (p_code, null, null, v_val, v_extra)
  on conflict (sala) do update set certa = null, ordem = null, valor = excluded.valor, extra = excluded.extra;
end $$;
revoke execute on function public.cr_mj_iniciar(text, int) from public, anon, authenticated;

-- Jogada de um jogador no minijogo
create or replace function public.cr_mj(p_code text, p_t double precision, p_valor numeric default null, p_dados jsonb default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_agora double precision := cr_agora(); v_me uuid := auth.uid(); v_t double precision := p_t; v_mj text;
  v_tq cr_toques; v_n int; v_guardar boolean := coalesce((p_dados ->> 'guardar')::boolean, false);
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.fase <> 'minijogo' then return jsonb_build_object('ok', false, 'motivo', 'fechado'); end if;
  if not exists (select 1 from cr_jogadores where sala = p_code and id = v_me) then return jsonb_build_object('ok', false); end if;
  if v_t is null or v_t > v_agora + 200 then v_t := v_agora; end if;
  if v_t < s.abre_em - 100 then return jsonb_build_object('ok', false, 'motivo', 'cedo'); end if;
  if v_agora > s.fecha_em + 1500 then return jsonb_build_object('ok', false, 'motivo', 'tarde'); end if;
  v_mj := s.estado ->> 'mj';
  select * into v_tq from cr_toques where sala = p_code and seq = s.seq and jogador = v_me;

  if v_mj in ('foguete', 'tiro') then
    if found then return jsonb_build_object('ok', false, 'motivo', 'ja'); end if;
    insert into cr_toques (sala, seq, jogador, t_toque, recebido) values (p_code, s.seq, v_me, v_t, v_agora);
  elsif v_mj = 'sacos' then
    insert into cr_toques (sala, seq, jogador, t_toque, valor, recebido) values (p_code, s.seq, v_me, v_t, least(200, greatest(0, coalesce(p_valor, 0))), v_agora)
    on conflict (sala, seq, jogador) do update set valor = greatest(cr_toques.valor, excluded.valor), t_toque = excluded.t_toque;
  elsif v_mj = 'vizinha' then
    if found and coalesce((v_tq.dados ->> 'guardou')::boolean, false) then return jsonb_build_object('ok', false, 'motivo', 'ja'); end if;
    insert into cr_toques (sala, seq, jogador, t_toque, valor, dados, recebido)
    values (p_code, s.seq, v_me, v_t, least(200, greatest(0, coalesce(p_valor, 0))), case when v_guardar then '{"guardou":true}'::jsonb end, v_agora)
    on conflict (sala, seq, jogador) do update set valor = excluded.valor, dados = coalesce(excluded.dados, cr_toques.dados), t_toque = excluded.t_toque;
  elsif v_mj in ('sardinhas', 'tocata') then
    if v_t < (s.estado ->> 'ver_ate')::double precision - 100 then return jsonb_build_object('ok', false, 'motivo', 'cedo'); end if;
    if found then return jsonb_build_object('ok', false, 'motivo', 'ja'); end if;
    insert into cr_toques (sala, seq, jogador, t_toque, valor, dados, recebido) values (p_code, s.seq, v_me, v_t, p_valor, p_dados, v_agora);
  elsif v_mj = 'roda' then
    if v_agora > s.fecha_em or p_valor not between 0 and 3 then return jsonb_build_object('ok', false, 'motivo', 'tarde'); end if;
    insert into cr_toques (sala, seq, jogador, t_toque, valor, recebido) values (p_code, s.seq, v_me, v_t, p_valor, v_agora)
    on conflict (sala, seq, jogador) do update set valor = excluded.valor, t_toque = excluded.t_toque;
  end if;
  select count(*) into v_n from cr_toques where sala = p_code and seq = s.seq;
  update cr_salas set estado = jsonb_set(estado, '{respondidos}', to_jsonb(v_n)), updated_at = now() where code = p_code;
  return jsonb_build_object('ok', true);
end $$;

-- Ecrã principal: ver ao vivo as corridas e os montes de manjericos
create or replace function public.cr_mj_estado(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v jsonb;
begin
  select * into s from cr_salas where code = p_code;
  if not found or s.host <> auth.uid() then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', jogador, 'valor', valor, 'dados', dados)), '[]'::jsonb) into v
    from cr_toques where sala = p_code and seq = s.seq;
  return v;
end $$;

-- Ecrã principal: fecha o minijogo e dá os pontos
create or replace function public.cr_mj_fechar(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_mj text; v_val numeric; v_extra jsonb; r record; v_k int := 0; v_pts int; v_res jsonb := '[]'::jsonb;
  v_ganhos jsonb := '{}'::jsonb; v_l int; i int; v_ver double precision;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.host <> auth.uid() or s.fase <> 'minijogo' then return; end if;
  select valor, extra into v_val, v_extra from cr_segredos where sala = p_code;
  v_mj := s.estado ->> 'mj';

  for r in
    select t.jogador, t.t_toque, t.valor, t.dados,
      case v_mj
        when 'foguete' then case when t.t_toque >= v_val then t.t_toque - v_val else 1e9 end
        when 'sacos' then -coalesce(t.valor, 0)
        when 'vizinha' then case when coalesce((t.dados ->> 'guardou')::boolean, false) and t.t_toque <= v_val then -t.valor else 1e9 end
        when 'tiro' then abs(t.t_toque - v_val)
        when 'sardinhas' then abs(coalesce(t.valor, -99) - v_val)
        when 'roda' then case when t.valor = v_val then 0 else 1 end
        else 0 end as ordem
    from cr_toques t where t.sala = p_code and t.seq = s.seq
    order by 5, t.t_toque
  loop
    v_k := v_k + 1;
    v_pts := 0;
    if v_mj = 'foguete' then
      if r.ordem < 1e9 then v_pts := case v_k when 1 then 300 when 2 then 200 when 3 then 100 else 0 end; end if;
    elsif v_mj = 'sacos' then
      v_pts := case v_k when 1 then 300 when 2 then 200 when 3 then 100 else 0 end;
    elsif v_mj = 'vizinha' then
      if r.ordem < 1e9 then v_pts := least(400, (r.valor * 10)::int); end if;
    elsif v_mj = 'tiro' then
      if r.ordem <= 600 then v_pts := case v_k when 1 then 300 when 2 then 200 when 3 then 100 else 0 end; end if;
    elsif v_mj = 'sardinhas' then
      v_pts := case r.ordem when 0 then 300 when 1 then 150 when 2 then 50 else 0 end;
    elsif v_mj = 'tocata' then
      v_l := 0;
      for i in 0..5 loop
        exit when (r.dados -> 'seq' ->> i) is null or (r.dados -> 'seq' ->> i)::int is distinct from (v_extra -> 'seq' ->> i)::int;
        v_l := v_l + 1;
      end loop;
      v_pts := v_l * 50;
    elsif v_mj = 'roda' then
      if r.valor = v_val then v_pts := 300; end if;
    end if;
    v_res := v_res || jsonb_build_object('id', r.jogador, 'valor', r.valor, 'ms', round((r.t_toque - coalesce(v_val, s.abre_em))::numeric),
      'pts', v_pts, 'fora', (v_mj in ('foguete', 'vizinha') and r.ordem >= 1e9) or (v_mj = 'tiro' and r.ordem > 600));
    if v_pts > 0 then
      update cr_jogadores set pontos = pontos + v_pts where sala = p_code and id = r.jogador;
      v_ganhos := v_ganhos || jsonb_build_object(r.jogador::text, v_pts);
    end if;
  end loop;
  -- na Tocata, os mais certos primeiro
  if v_mj = 'tocata' then
    select coalesce(jsonb_agg(x order by (x ->> 'pts')::int desc), '[]'::jsonb) into v_res from jsonb_array_elements(v_res) x;
  end if;

  update cr_salas set fase = 'resultado',
    estado = estado || jsonb_build_object('mj_res', v_res, 'ganhos', v_ganhos, 'mj_valor', v_val, 'mj_extra', v_extra),
    updated_at = now()
  where code = p_code;
end $$;

-- cr_proxima: antes de cada ronda nova (menos a primeira) há um minijogo, se a sala os tiver ligados
do $$
declare d text; n text;
begin
  d := pg_get_functiondef('public.cr_proxima(text)'::regprocedure);
  n := replace(d, '  if v_fim or v_r >= jsonb_array_length(s.plano) then',
'  if v_ant = ''minijogo'' then
    v_r := (s.estado ->> ''mj_para'')::int; v_n := 1;
  elsif v_r >= 1 and v_n = 1 and not v_fim and v_r < jsonb_array_length(s.plano) and s.minijogos then
    perform cr_mj_iniciar(p_code, v_r);
    return;
  end if;

  if v_fim or v_r >= jsonb_array_length(s.plano) then');
  if n = d then raise exception 'cr_proxima: troca falhou'; end if;
  execute n;
end $$;

revoke execute on function public.cr_config_mj(text, boolean), public.cr_mj(text, double precision, numeric, jsonb),
  public.cr_mj_estado(text), public.cr_mj_fechar(text) from public, anon;
grant execute on function public.cr_config_mj(text, boolean), public.cr_mj(text, double precision, numeric, jsonb),
  public.cr_mj_estado(text), public.cr_mj_fechar(text) to authenticated;
