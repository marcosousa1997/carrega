-- Ritmo das rondas: instruções com calma e contas do mastro

CREATE OR REPLACE FUNCTION public.cr_proxima(p_code text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  s cr_salas; q cr_perguntas; v_r int; v_n int; v_tipo text; v_ord int[]; v_ops text[]; v_certa int;
  v_agora double precision := cr_agora(); v_intro boolean; v_dur int; v_abre double precision;
  v_nomes text[]; v_usadas int[]; v_eleg int; v_min int; v_max int; v_fim boolean := false; v_casa boolean := random() < 0.6;
  v_formato text; v_estado jsonb; v_seq int[]; v_port uuid; v_ant text; v_pregou jsonb; v_queima double precision;
  v_alvo int; v_quem uuid[]; v_irmas int[]; v_vez int;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found then raise exception 'sala não existe'; end if;
  if not cr_manda(p_code) then raise exception 'só o anfitrião'; end if;
  perform cr_retomar(p_code);
  if s.fase in ('pergunta', 'minijogo') then return; end if;
  v_ant := s.estado ->> 'tipo';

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

  if v_ant = 'minijogo' then
    v_r := (s.estado ->> 'mj_para')::int; v_n := 1;
  elsif v_r >= 2 and v_r % 2 = 0 and v_n = 1 and not v_fim and v_r < jsonb_array_length(s.plano) and s.minijogos
    and (select count(*) from cr_jogadores where sala = p_code and not ausente) >= 2 then
    perform cr_mj_iniciar(p_code, v_r);
    -- a explicação espera por quem tem o comando, no máximo 30 s
    update cr_salas set abre_em = v_agora + 33000, fecha_em = v_agora + 153000, estado = estado || '{"espera":true}' where code = p_code;
    return;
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
  v_formato := case v_tipo when 'a_olho' then 'numero' when 'procissao' then 'ordem' when 'baile' then 'musica' when 'risca' then 'desenho' else 'opcoes' end;

  if v_tipo = 'pau_de_sebo' and v_n = 1 then
    select min(pontos), max(pontos) into v_min, v_max from cr_jogadores where sala = p_code;
    update cr_jogadores set altura = case when v_max = v_min then 70
      else round(40 + 60.0 * (pontos - v_min) / (v_max - v_min)) end
    where sala = p_code;
  end if;

  v_usadas := s.usadas;
  v_alvo := cr_nivel(v_tipo, v_r, jsonb_array_length(s.plano), v_n, (s.plano -> v_r ->> 'n')::int);
  v_quem := array[s.host] || array(select id from cr_jogadores where sala = p_code);
  for v_vez in 1..2 loop
    -- primeiro o que ninguém aqui viu, no nível pretendido; depois o que foi visto há mais tempo
    select p.* into q from cr_perguntas p
      left join lateral (select max(w.visto_em)::date as dia from cr_vistas w where w.pergunta = p.id and w.quem = any (v_quem)) v on true
      where p.formato = v_formato and p.id <> all (v_usadas) and (p.sala is null or p.sala = p_code)
        and (p.falhou_em is null or p.falhou_em < now() - interval '60 days')
      order by case when v_casa then p.sala is null else p.sala is not null end, v.dia is not null,
        case when v.dia is null then abs(p.dificuldade - v_alvo) end, v.dia, abs(p.dificuldade - v_alvo), random() limit 1;
    exit when found;
    v_usadas := array(select u from unnest(v_usadas) u where u not in (select id from cr_perguntas where formato = v_formato));
  end loop;
  if q.id is null then raise exception 'sem perguntas'; end if;
  v_irmas := array(select id from cr_perguntas where id = q.id or (q.facto is not null and facto = q.facto));
  if q.sala is null then
    insert into cr_vistas (quem, pergunta) select u, i from unnest(v_quem) u cross join unnest(v_irmas) i
      on conflict (quem, pergunta) do update set visto_em = now();
  end if;

  if v_formato in ('musica', 'desenho') then
    q.opcoes := array[q.opcoes[1]] || array(select p2.opcoes[1] from cr_perguntas p2
      where p2.formato = v_formato and p2.sala is null and p2.id <> q.id and p2.opcoes[1] <> q.opcoes[1]
      order by p2.extra ->> 'grupo' is distinct from q.extra ->> 'grupo', random() limit 3);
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
    when 'a_olho' then 20000 when 'procissao' then 20000 when 'rifa' then 23000 when 'sardinha' then 12000 when 'baile' then 25000 when 'risca' then 25000
    else 15000 end;
  -- no início da ronda as instruções esperam por quem tem o comando (cr_pronto), no máximo 30 s; a música precisa de tempo para chegar à TV
  v_abre := v_agora + case when v_intro then 33000 when v_formato = 'musica' then 5000 else 2500 end;

  if v_tipo = 'pau_de_sebo' then
    select count(*) into v_eleg from cr_jogadores where sala = p_code and altura > 0 and not ausente;
  elsif v_tipo = 'sardinha' then
    v_eleg := 1;
  else
    select count(*) into v_eleg from cr_jogadores where sala = p_code and not ausente;
  end if;

  v_estado := jsonb_build_object('tipo', v_tipo, 'formato', v_formato, 'intro', v_intro, 'bloqueados', '[]'::jsonb,
    'respondidos', 0, 'elegiveis', v_eleg, 'removidas', '[]'::jsonb);
  if v_intro then v_estado := v_estado || '{"espera":true}'; end if;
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
    if not exists (select 1 from cr_jogadores where sala = p_code and id = v_port and not ausente) then
      select id into v_port from cr_jogadores where sala = p_code order by ausente, random() limit 1;
    end if;
    v_estado := v_estado || jsonb_build_object('portador', v_port);
  end if;
  v_pregou := s.estado -> 'pregou';
  if v_pregou is not null and jsonb_typeof(v_pregou) = 'object' and v_formato = 'opcoes' and v_tipo <> 'sardinha' then
    v_estado := v_estado || jsonb_build_object('partida', v_pregou || jsonb_build_object('tapada', floor(random() * 4)::int));
  elsif v_pregou is not null and jsonb_typeof(v_pregou) = 'object' then
    v_estado := v_estado || jsonb_build_object('pregou', v_pregou);
  end if;

  update cr_salas set
    fase = 'pergunta', ronda = v_r, pergunta_n = v_n, seq = s.seq + 1,
    pergunta = jsonb_build_object('id', q.id, 'tema', q.tema, 'texto', q.texto, 'opcoes', to_jsonb(v_ops), 'unidade', q.unidade),
    abre_em = v_abre, fecha_em = v_abre + v_dur,
    estado = v_estado,
    usadas = v_usadas || v_irmas,
    iniciada = coalesce(s.iniciada, now()),
    updated_at = now()
  where code = p_code;

  insert into cr_segredos (sala, certa, ordem, valor, queima_em) values (p_code, v_certa, v_seq, q.valor, v_queima)
  on conflict (sala) do update set certa = excluded.certa, ordem = excluded.ordem, valor = excluded.valor,
    queima_em = coalesce(excluded.queima_em, cr_segredos.queima_em);
  update cr_segredos set extra = q.extra where sala = p_code;
end $function$;

CREATE OR REPLACE FUNCTION public.cr_fechar(p_code text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
        v_pts := case v_k when 1 then 10 else 5 end; -- quem acerta sobe sempre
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

  elsif v_tipo not in ('campainha', 'baile', 'risca') then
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
end $function$;

-- Quem tem o comando (ou a TV) dá a explicação por terminada: a contagem 3, 2, 1 começa já
create or replace function public.cr_pronto(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare s cr_salas; v_menos double precision;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or not cr_manda(p_code) or s.fase not in ('pergunta', 'minijogo') or not coalesce((s.estado ->> 'espera')::boolean, false) then return; end if;
  v_menos := s.abre_em - (cr_agora() + 3300);
  if v_menos > 0 then perform cr_adiar(p_code, -v_menos); end if;
  update cr_salas set estado = estado - 'espera', updated_at = now() where code = p_code;
end $$;

-- Quem está a jogar pode pedir as instruções outra vez: voltam os 30 s, até cinco vezes por ronda
create or replace function public.cr_repetir(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare s cr_salas; v_mais double precision;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or not coalesce((s.estado ->> 'espera')::boolean, false) or s.fase not in ('pergunta', 'minijogo') or cr_agora() > s.abre_em - 3300 then return; end if;
  if s.host <> auth.uid() and not exists (select 1 from cr_jogadores where sala = p_code and id = auth.uid()) then return; end if;
  if coalesce((s.estado ->> 'repete')::int, 0) >= 5 then return; end if;
  v_mais := cr_agora() + 33000 - s.abre_em;
  if v_mais > 0 then perform cr_adiar(p_code, v_mais); end if;
  update cr_salas set estado = estado || jsonb_build_object('repete', coalesce((estado ->> 'repete')::int, 0) + 1), updated_at = now() where code = p_code;
end $$;

-- Empurra todas as horas da ronda que ainda não abriu
create or replace function public.cr_adiar(p_code text, p_ms double precision) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  update cr_salas set abre_em = abre_em + p_ms, fecha_em = fecha_em + p_ms,
    estado = case when estado ? 'pergunta_em' then estado || jsonb_build_object('pergunta_em', (estado ->> 'pergunta_em')::double precision + p_ms) else estado end
  where code = p_code;
  update cr_segredos set queima_em = queima_em + p_ms where sala = p_code and queima_em is not null;
end $$;

revoke execute on function public.cr_adiar(text, double precision) from public, anon, authenticated;
revoke execute on function public.cr_pronto(text), public.cr_repetir(text) from public, anon;
grant execute on function public.cr_pronto(text), public.cr_repetir(text) to authenticated;
