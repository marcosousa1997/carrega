-- Carrega! · saem Malha, Salto à Fogueira e Foguete na Mão; ficam quatro minijogos
create or replace function public.cr_mj_iniciar(p_code text, p_para integer) returns void
language plpgsql security definer set search_path to 'public' as $$
declare
  s cr_salas; v_mj text; v_agora double precision := cr_agora(); v_abre double precision; v_n int; v_usados text[];
  todos text[] := array['carrinhos','estrado','grelha','corte'];
begin
  select * into s from cr_salas where code = p_code for update;
  -- nunca repete os 2 últimos e prefere o que não saiu nos últimos 4: em cada partida curta ou normal são todos diferentes
  v_usados := s.mj_usados[greatest(1, coalesce(array_length(s.mj_usados, 1), 0) - 3):];
  select x into v_mj from unnest(todos) x
    where x <> all (coalesce(v_usados[greatest(1, coalesce(array_length(v_usados, 1), 0) - 1):], '{}'))
    order by (x = any (coalesce(v_usados, '{}'))), random() limit 1;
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
