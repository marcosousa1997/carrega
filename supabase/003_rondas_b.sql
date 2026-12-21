-- Carrega! · fase B (1.ª parte): Dedo Rápido, Diz que Diz, Desfolhada, Falta de Luz, Carteirista e final do Pau de Sebo.

alter table public.cr_jogadores add column if not exists altura numeric;

-- Plano da partida: as rondas doidas são sorteadas ao criar a sala (e ao mudar a duração).
create or replace function public.cr_plano(p_duracao text) returns jsonb
language plpgsql volatile set search_path = public as $$
declare d text[];
begin
  select array_agg(x order by random()) into d from unnest(array['diz_que_diz','desfolhada','falta_de_luz']) x;
  if p_duracao = 'curta' then
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',4), jsonb_build_object('tipo','campainha','n',5),
      jsonb_build_object('tipo',d[1],'n',5), jsonb_build_object('tipo','pau_de_sebo','n',6));
  elsif p_duracao = 'longa' then
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',6), jsonb_build_object('tipo','campainha','n',7),
      jsonb_build_object('tipo',d[1],'n',6), jsonb_build_object('tipo','dedo_rapido','n',6),
      jsonb_build_object('tipo',d[2],'n',6), jsonb_build_object('tipo','carteirista','n',5),
      jsonb_build_object('tipo','campainha','n',7), jsonb_build_object('tipo','pau_de_sebo','n',10));
  end if;
  return jsonb_build_array(
    jsonb_build_object('tipo','aquecimento','n',6), jsonb_build_object('tipo','campainha','n',7),
    jsonb_build_object('tipo',d[1],'n',6), jsonb_build_object('tipo','dedo_rapido','n',6),
    jsonb_build_object('tipo','carteirista','n',5), jsonb_build_object('tipo','pau_de_sebo','n',10));
end $$;

create or replace function public.cr_proxima(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare
  s cr_salas; q cr_perguntas; v_r int; v_n int; v_tipo text; v_ord int[]; v_ops text[]; v_certa int;
  v_agora double precision := cr_agora(); v_intro boolean; v_dur int; v_abre double precision;
  v_nomes text[]; v_usadas int[]; v_eleg int; v_min int; v_max int; v_fim boolean := false;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found then raise exception 'sala não existe'; end if;
  if s.host <> auth.uid() then raise exception 'só o anfitrião'; end if;
  if s.fase = 'pergunta' then return; end if;
  if s.fase = 'resultado' and s.estado ->> 'tipo' = 'carteirista' and s.estado ->> 'ladrao' is not null
     and s.estado -> 'roubo' is null and v_agora < (s.estado ->> 'roubo_ate')::double precision then
    return;  -- o carteirista ainda está a escolher a vítima
  end if;

  v_r := s.ronda; v_n := s.pergunta_n;
  if v_r >= 0 and s.plano -> v_r ->> 'tipo' = 'pau_de_sebo'
     and (select count(*) from cr_jogadores where sala = p_code) > 1
     and (select count(*) from cr_jogadores where sala = p_code and altura > 0) <= 1 then
    v_fim := true;
  end if;
  if v_r < 0 then v_r := 0; v_n := 1;
  elsif v_n < (s.plano -> v_r ->> 'n')::int then v_n := v_n + 1;
  else v_r := v_r + 1; v_n := 1;
  end if;

  if v_fim or v_r >= jsonb_array_length(s.plano) then
    if s.fase <> 'fim' then
      select array_agg(nome order by altura desc nulls last, pontos desc, entrou_em) into v_nomes
        from cr_jogadores where sala = p_code;
      insert into registo_partidas (jogo, sala, comecou, acabou, jogadores, vencedor)
      values ('Carrega!', p_code, coalesce(s.iniciada, s.created_at), now(), coalesce(v_nomes, '{}'), v_nomes[1]);
    end if;
    update cr_salas set fase = 'fim', estado = '{}', updated_at = now() where code = p_code;
    return;
  end if;

  v_tipo := s.plano -> v_r ->> 'tipo';

  -- Início do Pau de Sebo: os pontos viram altura entre 40 e 100
  if v_tipo = 'pau_de_sebo' and v_n = 1 then
    select min(pontos), max(pontos) into v_min, v_max from cr_jogadores where sala = p_code;
    update cr_jogadores set altura = case when v_max = v_min then 70
      else round(40 + 60.0 * (pontos - v_min) / (v_max - v_min)) end
    where sala = p_code;
  end if;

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
  v_dur := case v_tipo
    when 'campainha' then 20000 when 'dedo_rapido' then 12000 when 'diz_que_diz' then 15000
    when 'desfolhada' then 14000 when 'falta_de_luz' then 24000 when 'pau_de_sebo' then 12000
    else 15000 end;
  v_abre := v_agora + case when v_intro then 7000 else 2500 end;
  if v_tipo = 'pau_de_sebo' then
    select count(*) into v_eleg from cr_jogadores where sala = p_code and altura > 0;
  else
    select count(*) into v_eleg from cr_jogadores where sala = p_code;
  end if;

  update cr_salas set
    fase = 'pergunta', ronda = v_r, pergunta_n = v_n, seq = s.seq + 1,
    pergunta = jsonb_build_object('id', q.id, 'tema', q.tema, 'texto', q.texto, 'opcoes', to_jsonb(v_ops)),
    abre_em = v_abre, fecha_em = v_abre + v_dur,
    estado = jsonb_build_object('tipo', v_tipo, 'intro', v_intro, 'bloqueados', '[]'::jsonb,
      'respondidos', 0, 'elegiveis', v_eleg, 'removidas', '[]'::jsonb),
    usadas = v_usadas || q.id,
    iniciada = coalesce(s.iniciada, now()),
    updated_at = now()
  where code = p_code;

  insert into cr_segredos (sala, certa) values (p_code, v_certa)
  on conflict (sala) do update set certa = excluded.certa;
end $$;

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

  if v_tipo <> 'campainha' then
    if v_agora > s.fecha_em + 1500 then return jsonb_build_object('ok', false, 'motivo', 'tarde'); end if;
    if p_opcao is null or p_opcao not between 0 and 3 then return jsonb_build_object('ok', false); end if;
    if coalesce(s.estado -> 'removidas', '[]'::jsonb) @> jsonb_build_array(p_opcao) then
      return jsonb_build_object('ok', false, 'motivo', 'removida');
    end if;
    if v_tipo = 'pau_de_sebo' and coalesce((select altura from cr_jogadores where sala = p_code and id = v_me), 0) <= 0 then
      return jsonb_build_object('ok', false, 'motivo', 'caiu');
    end if;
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
      estado = estado || jsonb_build_object('certa', v_certa, 'vencedor', v_me, 'escolha', p_opcao, 'respondente', null,
        'ganhos', jsonb_build_object(v_me::text, 200)),
      updated_at = now()
    where code = p_code;
    return jsonb_build_object('ok', true, 'certo', true);
  end if;
  perform cr_errar(p_code, v_me, p_opcao);
  return jsonb_build_object('ok', true, 'certo', false);
end $$;

-- Desfolhada: o ecrã principal pede para cair uma opção errada aos 4 e aos 8 segundos
create or replace function public.cr_desfolhar(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_certa int; v_rem jsonb; v_nova int;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.host <> auth.uid() or s.fase <> 'pergunta' or s.estado ->> 'tipo' <> 'desfolhada' then return; end if;
  v_rem := coalesce(s.estado -> 'removidas', '[]'::jsonb);
  if jsonb_array_length(v_rem) >= 2 or cr_agora() < s.abre_em + 4000 * (jsonb_array_length(v_rem) + 1) - 100 then return; end if;
  select certa into v_certa from cr_segredos where sala = p_code;
  select i into v_nova from generate_series(0, 3) i
    where i <> v_certa and not (v_rem @> jsonb_build_array(i)) order by random() limit 1;
  update cr_salas set estado = jsonb_set(estado, '{removidas}', v_rem || jsonb_build_array(v_nova)), updated_at = now()
  where code = p_code;
end $$;

-- Fecha a pergunta e dá os pontos conforme a ronda
create or replace function public.cr_fechar(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare
  s cr_salas; v_certa int; v_tipo text; r record; v_ganhos jsonb := '{}'::jsonb; v_acert jsonb := '[]'::jsonb;
  v_k int := 0; v_pts int; v_w int; v_pal int; v_el double precision; v_ladrao uuid; v_alt jsonb := '{}'::jsonb;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.host <> auth.uid() or s.fase <> 'pergunta' then return; end if;
  if (s.estado ->> 'respondente') is not null then return; end if;
  select certa into v_certa from cr_segredos where sala = p_code;
  v_tipo := s.estado ->> 'tipo';

  if v_tipo = 'pau_de_sebo' then
    -- todos escorregam 5; quem erra ou não responde escorrega 25; os dois mais rápidos a acertar recuperam 10 e 5
    for r in
      select j.id, t.opcao, t.t_toque from cr_jogadores j
      left join cr_toques t on t.sala = j.sala and t.seq = s.seq and t.jogador = j.id
      where j.sala = p_code and j.altura > 0
      order by (t.opcao = v_certa) desc nulls last, t.t_toque
    loop
      if r.opcao = v_certa then
        v_k := v_k + 1;
        v_pts := -5 + case v_k when 1 then 10 when 2 then 5 else 0 end;
        v_acert := v_acert || to_jsonb(r.id::text);
      else
        v_pts := -25;
      end if;
      update cr_jogadores set altura = greatest(0, altura + v_pts) where sala = p_code and id = r.id;
      v_alt := v_alt || jsonb_build_object(r.id::text, v_pts);
    end loop;
  elsif v_tipo <> 'campainha' then
    v_w := greatest(1, coalesce(array_length(regexp_split_to_array(trim(s.pergunta ->> 'texto'), '\s+'), 1), 1));
    for r in
      select t.jogador, t.opcao, t.t_toque from cr_toques t
      where t.sala = p_code and t.seq = s.seq
      order by (t.opcao = v_certa) desc, t.t_toque
    loop
      v_el := r.t_toque - s.abre_em;
      if r.opcao = v_certa then
        v_k := v_k + 1;
        v_acert := v_acert || to_jsonb(r.jogador::text);
        v_pts := case v_tipo
          when 'dedo_rapido' then greatest(100, 600 - 100 * v_k)
          when 'diz_que_diz' then (round((500 - 400.0 * (least(v_w, floor(v_el / 600)::int + 1) - 1) / greatest(v_w - 1, 1)) / 10) * 10)::int
          when 'desfolhada' then case when v_el < 4000 then 400 when v_el < 8000 then 250 else 100 end
          when 'falta_de_luz' then 200
          else 100 end;
        if v_tipo = 'carteirista' and v_k = 1 then v_ladrao := r.jogador; end if;
      else
        v_pts := case when v_tipo in ('diz_que_diz', 'desfolhada') then -100 else 0 end;
      end if;
      if v_pts <> 0 then
        update cr_jogadores set pontos = pontos + v_pts where sala = p_code and id = r.jogador;
        v_ganhos := v_ganhos || jsonb_build_object(r.jogador::text, v_pts);
      end if;
    end loop;
  end if;

  update cr_salas set fase = 'resultado',
    estado = estado || jsonb_build_object('certa', v_certa, 'acertaram', v_acert, 'ganhos', v_ganhos, 'alturas', v_alt,
      'ladrao', v_ladrao, 'roubo_ate', case when v_ladrao is null then null else cr_agora() + 12000 end),
    updated_at = now()
  where code = p_code;
end $$;

-- Carteirista: quem acertou mais depressa rouba 200 a alguém. Sem escolha a tempo, o ecrã principal rouba ao primeiro classificado.
create or replace function public.cr_roubar(p_code text, p_vitima uuid default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_ladrao uuid; v_vit uuid := p_vitima;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.fase <> 'resultado' or s.estado ->> 'tipo' <> 'carteirista' or s.estado -> 'roubo' is not null then
    return jsonb_build_object('ok', false);
  end if;
  v_ladrao := (s.estado ->> 'ladrao')::uuid;
  if v_ladrao is null then return jsonb_build_object('ok', false); end if;
  if auth.uid() = v_ladrao then
    if v_vit is null or v_vit = v_ladrao or not exists (select 1 from cr_jogadores where sala = p_code and id = v_vit) then
      return jsonb_build_object('ok', false);
    end if;
  elsif auth.uid() = s.host and cr_agora() >= (s.estado ->> 'roubo_ate')::double precision - 200 then
    select id into v_vit from cr_jogadores where sala = p_code and id <> v_ladrao order by pontos desc, entrou_em limit 1;
    if v_vit is null then return jsonb_build_object('ok', false); end if;
  else
    return jsonb_build_object('ok', false);
  end if;
  update cr_jogadores set pontos = pontos - 200 where sala = p_code and id = v_vit;
  update cr_jogadores set pontos = pontos + 200 where sala = p_code and id = v_ladrao;
  update cr_salas set estado = estado || jsonb_build_object('roubo', jsonb_build_object('de', v_vit, 'para', v_ladrao)),
    updated_at = now()
  where code = p_code;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.cr_reiniciar(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare v_dur text;
begin
  select duracao into v_dur from cr_salas where code = p_code and host = auth.uid();
  if not found then return; end if;
  update cr_jogadores set pontos = 0, altura = null where sala = p_code;
  update cr_salas set fase = 'espera', ronda = -1, pergunta_n = 0, pergunta = null, estado = '{}',
    plano = cr_plano(v_dur), iniciada = null, updated_at = now()
  where code = p_code;
end $$;

revoke execute on function public.cr_desfolhar(text), public.cr_roubar(text, uuid) from public, anon;
grant execute on function public.cr_desfolhar(text), public.cr_roubar(text, uuid) to authenticated;
