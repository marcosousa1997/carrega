-- Carrega! · fase B (2.ª parte): Sardinha a Escaldar, Rifa, Partida, A Olho e Procissão.

alter table public.cr_perguntas add column if not exists formato text not null default 'opcoes';  -- opcoes | numero | ordem
alter table public.cr_perguntas add column if not exists valor numeric;
alter table public.cr_perguntas add column if not exists unidade text;
alter table public.cr_perguntas alter column opcoes drop not null;
alter table public.cr_toques add column if not exists valor numeric;
alter table public.cr_toques add column if not exists ordem int[];
alter table public.cr_segredos add column if not exists ordem int[];
alter table public.cr_segredos add column if not exists valor numeric;
alter table public.cr_segredos add column if not exists queima_em double precision;

create or replace function public.cr_plano(p_duracao text) returns jsonb
language plpgsql volatile set search_path = public as $$
declare d text[]; e text[];
begin
  select array_agg(x order by random()) into d
    from unnest(array['diz_que_diz','desfolhada','falta_de_luz','a_olho','procissao','partida']) x;
  select array_agg(x order by random()) into e from unnest(array['dedo_rapido','carteirista','rifa']) x;
  if p_duracao = 'curta' then
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',4), jsonb_build_object('tipo','campainha','n',5),
      jsonb_build_object('tipo',d[1],'n',4), jsonb_build_object('tipo','pau_de_sebo','n',6));
  elsif p_duracao = 'longa' then
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',6), jsonb_build_object('tipo','campainha','n',7),
      jsonb_build_object('tipo',d[1],'n',5), jsonb_build_object('tipo','sardinha','n',20),
      jsonb_build_object('tipo',e[1],'n',5), jsonb_build_object('tipo',d[2],'n',5),
      jsonb_build_object('tipo','campainha','n',6), jsonb_build_object('tipo',e[2],'n',5),
      jsonb_build_object('tipo',d[3],'n',5), jsonb_build_object('tipo','pau_de_sebo','n',10));
  end if;
  return jsonb_build_array(
    jsonb_build_object('tipo','aquecimento','n',5), jsonb_build_object('tipo','campainha','n',6),
    jsonb_build_object('tipo',d[1],'n',5), jsonb_build_object('tipo','sardinha','n',20),
    jsonb_build_object('tipo',d[2],'n',5), jsonb_build_object('tipo',e[1],'n',4),
    jsonb_build_object('tipo','pau_de_sebo','n',8));
end $$;

-- Interno: a sardinha queima na mão de quem a tem
create or replace function public.cr_queimar(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_dono uuid; v_certa int;
begin
  select * into s from cr_salas where code = p_code for update;
  if s.estado ->> 'queimou' is not null then return; end if;
  v_dono := coalesce((s.estado ->> 'passado_a')::uuid, (s.estado ->> 'portador')::uuid);
  select certa into v_certa from cr_segredos where sala = p_code;
  update cr_jogadores set pontos = pontos - 300 where sala = p_code and id = v_dono;
  update cr_salas set fase = 'resultado',
    estado = estado || jsonb_build_object('queimou', v_dono, 'certa', coalesce((estado ->> 'certa')::int, v_certa)),
    updated_at = now()
  where code = p_code;
end $$;
revoke execute on function public.cr_queimar(text) from public, anon, authenticated;

create or replace function public.cr_proxima(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare
  s cr_salas; q cr_perguntas; v_r int; v_n int; v_tipo text; v_ord int[]; v_ops text[]; v_certa int;
  v_agora double precision := cr_agora(); v_intro boolean; v_dur int; v_abre double precision;
  v_nomes text[]; v_usadas int[]; v_eleg int; v_min int; v_max int; v_fim boolean := false;
  v_formato text; v_estado jsonb; v_seq int[]; v_port uuid; v_ant text; v_pregou jsonb; v_queima double precision;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found then raise exception 'sala não existe'; end if;
  if s.host <> auth.uid() then raise exception 'só o anfitrião'; end if;
  if s.fase = 'pergunta' then return; end if;
  v_ant := s.estado ->> 'tipo';

  -- Esperas: alguém ainda está a escolher
  if s.fase = 'resultado' then
    if v_ant = 'carteirista' and s.estado ->> 'ladrao' is not null and s.estado -> 'roubo' is null
       and v_agora < (s.estado ->> 'roubo_ate')::double precision then return; end if;
    if v_ant = 'partida' and s.estado ->> 'pregador' is not null and s.estado -> 'pregou' is null
       and v_agora < (s.estado ->> 'pregar_ate')::double precision then return; end if;
    if v_ant = 'sardinha' and (s.estado ->> 'acertou')::boolean and s.estado ->> 'passado_a' is null
       and s.estado ->> 'queimou' is null and v_agora < (s.estado ->> 'passar_ate')::double precision then return; end if;
  end if;

  v_r := s.ronda; v_n := s.pergunta_n;
  if v_r >= 0 and s.plano -> v_r ->> 'tipo' = 'pau_de_sebo'
     and (select count(*) from cr_jogadores where sala = p_code) > 1
     and (select count(*) from cr_jogadores where sala = p_code and altura > 0) <= 1 then
    v_fim := true;
  end if;
  if v_r < 0 then v_r := 0; v_n := 1;
  elsif v_ant = 'sardinha' and s.estado ->> 'queimou' is null and v_n < (s.plano -> v_r ->> 'n')::int then v_n := v_n + 1;
  elsif v_ant = 'sardinha' then
    if s.estado ->> 'queimou' is null then
      update cr_jogadores set pontos = pontos - 300 where sala = p_code
        and id = coalesce((s.estado ->> 'passado_a')::uuid, (s.estado ->> 'portador')::uuid);
    end if;
    v_r := v_r + 1; v_n := 1;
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
  v_formato := case v_tipo when 'a_olho' then 'numero' when 'procissao' then 'ordem' else 'opcoes' end;

  if v_tipo = 'pau_de_sebo' and v_n = 1 then
    select min(pontos), max(pontos) into v_min, v_max from cr_jogadores where sala = p_code;
    update cr_jogadores set altura = case when v_max = v_min then 70
      else round(40 + 60.0 * (pontos - v_min) / (v_max - v_min)) end
    where sala = p_code;
  end if;

  v_usadas := s.usadas;
  select * into q from cr_perguntas where formato = v_formato and id <> all (v_usadas) order by random() limit 1;
  if not found then
    v_usadas := array(select u from unnest(s.usadas) u where u not in (select id from cr_perguntas where formato = v_formato));
    select * into q from cr_perguntas where formato = v_formato order by random() limit 1;
  end if;

  v_ops := null; v_certa := null; v_seq := null;
  if v_formato <> 'numero' then
    select array_agg(i order by random()) into v_ord from generate_series(1, 4) i;
    v_ops := array[q.opcoes[v_ord[1]], q.opcoes[v_ord[2]], q.opcoes[v_ord[3]], q.opcoes[v_ord[4]]];
    if v_formato = 'ordem' then
      v_seq := array[array_position(v_ord, 1) - 1, array_position(v_ord, 2) - 1, array_position(v_ord, 3) - 1, array_position(v_ord, 4) - 1];
    else
      v_certa := array_position(v_ord, q.certa + 1) - 1;
    end if;
  end if;

  v_intro := v_n = 1;
  v_dur := case v_tipo
    when 'campainha' then 20000 when 'dedo_rapido' then 12000 when 'diz_que_diz' then 15000
    when 'desfolhada' then 14000 when 'falta_de_luz' then 24000 when 'pau_de_sebo' then 12000
    when 'a_olho' then 20000 when 'procissao' then 20000 when 'rifa' then 23000 when 'sardinha' then 12000
    else 15000 end;
  v_abre := v_agora + case when v_intro then 7000 else 2500 end;

  if v_tipo = 'pau_de_sebo' then
    select count(*) into v_eleg from cr_jogadores where sala = p_code and altura > 0;
  elsif v_tipo = 'sardinha' then
    v_eleg := 1;
  else
    select count(*) into v_eleg from cr_jogadores where sala = p_code;
  end if;

  v_estado := jsonb_build_object('tipo', v_tipo, 'formato', v_formato, 'intro', v_intro, 'bloqueados', '[]'::jsonb,
    'respondidos', 0, 'elegiveis', v_eleg, 'removidas', '[]'::jsonb);
  if v_tipo = 'rifa' then
    v_estado := v_estado || jsonb_build_object('pergunta_em', v_abre + 8000, 'apostas', '{}'::jsonb);
  end if;
  if v_tipo = 'sardinha' then
    if v_n = 1 or v_ant is distinct from 'sardinha' then
      select id into v_port from cr_jogadores where sala = p_code order by random() limit 1;
      v_queima := v_abre + 35000 + random() * 30000;
    else
      v_port := coalesce((s.estado ->> 'passado_a')::uuid, (s.estado ->> 'portador')::uuid);
    end if;
    v_estado := v_estado || jsonb_build_object('portador', v_port);
  end if;
  v_pregou := s.estado -> 'pregou';
  if v_pregou is not null and jsonb_typeof(v_pregou) = 'object' and v_formato = 'opcoes' then
    v_estado := v_estado || jsonb_build_object('partida', v_pregou || jsonb_build_object('tapada', floor(random() * 4)::int));
  end if;

  update cr_salas set
    fase = 'pergunta', ronda = v_r, pergunta_n = v_n, seq = s.seq + 1,
    pergunta = jsonb_build_object('id', q.id, 'tema', q.tema, 'texto', q.texto, 'opcoes', to_jsonb(v_ops), 'unidade', q.unidade),
    abre_em = v_abre, fecha_em = v_abre + v_dur + case when v_tipo = 'rifa' then 0 else 0 end,
    estado = v_estado,
    usadas = v_usadas || q.id,
    iniciada = coalesce(s.iniciada, now()),
    updated_at = now()
  where code = p_code;

  insert into cr_segredos (sala, certa, ordem, valor, queima_em) values (p_code, v_certa, v_seq, q.valor, v_queima)
  on conflict (sala) do update set certa = excluded.certa, ordem = excluded.ordem, valor = excluded.valor,
    queima_em = coalesce(excluded.queima_em, cr_segredos.queima_em);
end $$;

create or replace function public.cr_tocar(p_code text, p_t double precision, p_opcao int default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_agora double precision := cr_agora(); v_tipo text; v_certa int; v_me uuid := auth.uid(); v_n int;
  v_t double precision := p_t; v_queima double precision;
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

  if v_tipo = 'sardinha' then
    if (s.estado ->> 'portador')::uuid is distinct from v_me then return jsonb_build_object('ok', false, 'motivo', 'nao_e_a_tua_vez'); end if;
    if p_opcao is null or p_opcao not between 0 and 3 then return jsonb_build_object('ok', false); end if;
    select certa, queima_em into v_certa, v_queima from cr_segredos where sala = p_code;
    if v_agora >= v_queima then
      perform cr_queimar(p_code);
      return jsonb_build_object('ok', false, 'motivo', 'queimou');
    end if;
    if p_opcao = v_certa then
      update cr_jogadores set pontos = pontos + 100 where sala = p_code and id = v_me;
      update cr_salas set fase = 'resultado', estado = estado || jsonb_build_object('certa', v_certa, 'acertou', true,
        'escolha', p_opcao, 'passar_ate', v_agora + 8000, 'ganhos', jsonb_build_object(v_me::text, 100)), updated_at = now()
      where code = p_code;
    else
      update cr_salas set fase = 'resultado', estado = estado || jsonb_build_object('certa', v_certa, 'acertou', false,
        'escolha', p_opcao), updated_at = now()
      where code = p_code;
    end if;
    return jsonb_build_object('ok', true);
  end if;

  if v_tipo <> 'campainha' then
    if coalesce(s.estado ->> 'formato', 'opcoes') <> 'opcoes' then return jsonb_build_object('ok', false); end if;
    if v_tipo = 'rifa' and v_t < (s.estado ->> 'pergunta_em')::double precision - 100 then
      return jsonb_build_object('ok', false, 'motivo', 'cedo');
    end if;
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

-- Respostas de números (A Olho) e de ordem (Procissão)
create or replace function public.cr_responder(p_code text, p_t double precision, p_valor numeric default null, p_ordem int[] default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_agora double precision := cr_agora(); v_me uuid := auth.uid(); v_t double precision := p_t; v_n int; v_f text;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.fase <> 'pergunta' then return jsonb_build_object('ok', false, 'motivo', 'fechada'); end if;
  if not exists (select 1 from cr_jogadores where sala = p_code and id = v_me) then return jsonb_build_object('ok', false, 'motivo', 'fora'); end if;
  if v_t is null or v_t > v_agora + 200 then v_t := v_agora; end if;
  if v_t < s.abre_em - 100 then return jsonb_build_object('ok', false, 'motivo', 'cedo'); end if;
  if v_t < s.abre_em then v_t := s.abre_em; end if;
  if v_agora > s.fecha_em + 1500 then return jsonb_build_object('ok', false, 'motivo', 'tarde'); end if;
  v_f := s.estado ->> 'formato';
  if v_f = 'numero' then
    if p_valor is null then return jsonb_build_object('ok', false); end if;
  elsif v_f = 'ordem' then
    if p_ordem is null or array_length(p_ordem, 1) <> 4
       or (select count(distinct x) from unnest(p_ordem) x where x between 0 and 3) <> 4 then
      return jsonb_build_object('ok', false);
    end if;
  else
    return jsonb_build_object('ok', false);
  end if;
  insert into cr_toques (sala, seq, jogador, t_toque, opcao, valor, ordem, recebido)
  values (p_code, s.seq, v_me, v_t, null, case when v_f = 'numero' then p_valor end, case when v_f = 'ordem' then p_ordem end, v_agora)
  on conflict do nothing;
  select count(*) into v_n from cr_toques where sala = p_code and seq = s.seq;
  update cr_salas set estado = jsonb_set(estado, '{respondidos}', to_jsonb(v_n)), updated_at = now() where code = p_code;
  return jsonb_build_object('ok', true);
end $$;

-- Rifa: aposta antes de ver a pergunta
create or replace function public.cr_apostar(p_code text, p_valor int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_me uuid := auth.uid(); v_pts int;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.fase <> 'pergunta' or s.estado ->> 'tipo' <> 'rifa' then return jsonb_build_object('ok', false); end if;
  if cr_agora() > (s.estado ->> 'pergunta_em')::double precision + 300 then return jsonb_build_object('ok', false, 'motivo', 'tarde'); end if;
  select pontos into v_pts from cr_jogadores where sala = p_code and id = v_me;
  if not found then return jsonb_build_object('ok', false); end if;
  if p_valor not in (0, 100, 200, 300, 500) or p_valor > greatest(v_pts, 100) then return jsonb_build_object('ok', false); end if;
  update cr_salas set estado = jsonb_set(estado, array['apostas', v_me::text], to_jsonb(p_valor)), updated_at = now()
  where code = p_code;
  return jsonb_build_object('ok', true);
end $$;

-- Sardinha: quem acertou passa-a a alguém; sem escolha a tempo, o ecrã principal sorteia
create or replace function public.cr_passar(p_code text, p_alvo uuid default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_port uuid; v_alvo uuid := p_alvo;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.fase <> 'resultado' or s.estado ->> 'tipo' <> 'sardinha' or not coalesce((s.estado ->> 'acertou')::boolean, false)
     or s.estado ->> 'passado_a' is not null or s.estado ->> 'queimou' is not null then
    return jsonb_build_object('ok', false);
  end if;
  v_port := (s.estado ->> 'portador')::uuid;
  if auth.uid() = v_port then
    if v_alvo is null or v_alvo = v_port or not exists (select 1 from cr_jogadores where sala = p_code and id = v_alvo) then
      return jsonb_build_object('ok', false);
    end if;
  elsif auth.uid() = s.host and cr_agora() >= (s.estado ->> 'passar_ate')::double precision - 200 then
    select id into v_alvo from cr_jogadores where sala = p_code and id <> v_port order by random() limit 1;
    if v_alvo is null then v_alvo := v_port; end if;
  else
    return jsonb_build_object('ok', false);
  end if;
  update cr_salas set estado = estado || jsonb_build_object('passado_a', v_alvo), updated_at = now() where code = p_code;
  return jsonb_build_object('ok', true);
end $$;

-- Sardinha: o ecrã principal pergunta, de vez em quando, se já queimou
create or replace function public.cr_sardinha_ver(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_q double precision;
begin
  select * into s from cr_salas where code = p_code;
  if not found or s.host <> auth.uid() or s.estado ->> 'tipo' <> 'sardinha' or s.estado ->> 'queimou' is not null
     or s.fase not in ('pergunta', 'resultado') then return; end if;
  select queima_em into v_q from cr_segredos where sala = p_code;
  if cr_agora() >= v_q then perform cr_queimar(p_code); end if;
end $$;

-- Partida: quem acertou mais depressa escolhe vítima e partida para a pergunta seguinte
create or replace function public.cr_pregar(p_code text, p_vitima uuid default null, p_modo text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s cr_salas; v_de uuid; v_vit uuid := p_vitima; v_modo text := p_modo;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.fase <> 'resultado' or s.estado ->> 'tipo' <> 'partida' or s.estado -> 'pregou' is not null then
    return jsonb_build_object('ok', false);
  end if;
  v_de := (s.estado ->> 'pregador')::uuid;
  if v_de is null then return jsonb_build_object('ok', false); end if;
  if auth.uid() = v_de then
    if v_vit is null or v_vit = v_de or v_modo not in ('trocar', 'tapar')
       or not exists (select 1 from cr_jogadores where sala = p_code and id = v_vit) then
      return jsonb_build_object('ok', false);
    end if;
  elsif auth.uid() = s.host and cr_agora() >= (s.estado ->> 'pregar_ate')::double precision - 200 then
    select id into v_vit from cr_jogadores where sala = p_code and id <> v_de order by random() limit 1;
    v_modo := (array['trocar', 'tapar'])[1 + floor(random() * 2)::int];
    if v_vit is null then return jsonb_build_object('ok', false); end if;
  else
    return jsonb_build_object('ok', false);
  end if;
  update cr_salas set estado = estado || jsonb_build_object('pregou', jsonb_build_object('de', v_de, 'vitima', v_vit, 'modo', v_modo)),
    updated_at = now()
  where code = p_code;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.cr_fechar(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare
  s cr_salas; v_certa int; v_tipo text; r record; v_ganhos jsonb := '{}'::jsonb; v_acert jsonb := '[]'::jsonb;
  v_k int := 0; v_pts int; v_w int; v_el double precision; v_ladrao uuid; v_preg uuid; v_alt jsonb := '{}'::jsonb;
  v_ordem int[]; v_valor numeric; v_palp jsonb := '[]'::jsonb; v_op int; v_extra jsonb := '{}'::jsonb;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.host <> auth.uid() or s.fase <> 'pergunta' then return; end if;
  if (s.estado ->> 'respondente') is not null then return; end if;
  select certa, ordem, valor into v_certa, v_ordem, v_valor from cr_segredos where sala = p_code;
  v_tipo := s.estado ->> 'tipo';

  if v_tipo = 'sardinha' then
    update cr_salas set fase = 'resultado', estado = estado || jsonb_build_object('certa', v_certa, 'acertou', false),
      updated_at = now() where code = p_code;
    return;
  end if;

  if v_tipo = 'pau_de_sebo' then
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

  elsif v_tipo = 'a_olho' then
    for r in
      select t.jogador, t.valor from cr_toques t
      where t.sala = p_code and t.seq = s.seq and t.valor is not null
      order by abs(t.valor - v_valor), t.t_toque
    loop
      v_k := v_k + 1;
      v_pts := case when abs(r.valor - v_valor) < 0.0001 then 500 when v_k = 1 then 300 when v_k = 2 then 200 when v_k = 3 then 100 else 0 end;
      v_palp := v_palp || jsonb_build_object('id', r.jogador, 'valor', r.valor, 'pts', v_pts);
      if v_pts > 0 then
        update cr_jogadores set pontos = pontos + v_pts where sala = p_code and id = r.jogador;
        v_ganhos := v_ganhos || jsonb_build_object(r.jogador::text, v_pts);
      end if;
    end loop;
    v_extra := jsonb_build_object('valor_certo', v_valor, 'palpites', v_palp);

  elsif v_tipo = 'procissao' then
    for r in
      select t.jogador from cr_toques t
      where t.sala = p_code and t.seq = s.seq and t.ordem = v_ordem
      order by t.t_toque
    loop
      v_k := v_k + 1;
      v_pts := greatest(100, 600 - 100 * v_k);
      v_acert := v_acert || to_jsonb(r.jogador::text);
      update cr_jogadores set pontos = pontos + v_pts where sala = p_code and id = r.jogador;
      v_ganhos := v_ganhos || jsonb_build_object(r.jogador::text, v_pts);
    end loop;
    v_extra := jsonb_build_object('ordem_certa', to_jsonb(v_ordem));

  elsif v_tipo = 'rifa' then
    for r in select key::uuid as id, value::int as v from jsonb_each_text(coalesce(s.estado -> 'apostas', '{}'::jsonb)) loop
      select opcao into v_op from cr_toques where sala = p_code and seq = s.seq and jogador = r.id;
      if v_op = v_certa then v_acert := v_acert || to_jsonb(r.id::text); end if;
      if r.v > 0 then
        v_pts := case when v_op = v_certa then r.v else -r.v end;
        update cr_jogadores set pontos = pontos + v_pts where sala = p_code and id = r.id;
        v_ganhos := v_ganhos || jsonb_build_object(r.id::text, v_pts);
      end if;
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
          when 'partida' then 200
          else 100 end;
        if v_tipo = 'carteirista' and v_k = 1 then v_ladrao := r.jogador; end if;
        if v_tipo = 'partida' and v_k = 1 then v_preg := r.jogador; end if;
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
    estado = estado || v_extra || jsonb_build_object('certa', v_certa, 'acertaram', v_acert, 'ganhos', v_ganhos, 'alturas', v_alt,
      'ladrao', v_ladrao, 'roubo_ate', case when v_ladrao is null then null else cr_agora() + 12000 end,
      'pregador', v_preg, 'pregar_ate', case when v_preg is null then null else cr_agora() + 12000 end),
    updated_at = now()
  where code = p_code;
end $$;

revoke execute on function public.cr_responder(text, double precision, numeric, int[]), public.cr_apostar(text, int),
  public.cr_passar(text, uuid), public.cr_sardinha_ver(text), public.cr_pregar(text, uuid, text) from public, anon;
grant execute on function public.cr_responder(text, double precision, numeric, int[]), public.cr_apostar(text, int),
  public.cr_passar(text, uuid), public.cr_sardinha_ver(text), public.cr_pregar(text, uuid, text) to authenticated;
