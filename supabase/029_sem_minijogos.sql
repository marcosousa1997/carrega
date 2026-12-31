-- Com os minijogos desligados, entra uma ronda sorteada (de 3 perguntas) no lugar de cada um
drop function if exists public.cr_plano(text);
create or replace function public.cr_plano(p_duracao text, p_mj boolean default true) returns jsonb
language plpgsql set search_path to 'public' as $$
declare d text[]; v_n int := case p_duracao when 'longa' then 5 else 4 end; r jsonb[]; j jsonb; b jsonb[]; v jsonb := '[]'::jsonb; k int; v_fixas int;
begin
  select array_agg(x order by random()) into d
    from unnest(array['diz_que_diz','desfolhada','falta_de_luz','a_olho','procissao','partida','risca','dedo_rapido','carteirista','rifa','campainha','sardinha']) x;
  if d[1] = 'rifa' then d[1] := d[2]; d[2] := 'rifa'; end if; -- na segunda ronda ainda ninguém tem pontos para apostar
  -- a sardinha não tem número de perguntas: dura até queimar
  select array_agg(jsonb_build_object('tipo', x, 'n', case x when 'sardinha' then 20 else v_n end) order by i) into r from unnest(d) with ordinality t(x, i);
  j := jsonb_build_object('tipo','jornal','n',v_n);
  if p_duracao = 'curta' then -- na quarta ronda, metade das vezes sai o Jornal e na outra metade uma sorteada
    b := array[jsonb_build_object('tipo','aquecimento','n',4), r[1], jsonb_build_object('tipo','baile','n',4),
      case when random() < 0.5 then j else r[2] end, jsonb_build_object('tipo','pau_de_sebo','n',6)]; v_fixas := 2;
  elsif p_duracao = 'longa' then
    b := array[jsonb_build_object('tipo','aquecimento','n',6), r[1], r[2], r[3], jsonb_build_object('tipo','baile','n',6),
      r[4], r[5], j, r[6], r[7], jsonb_build_object('tipo','pau_de_sebo','n',10)]; v_fixas := 7;
  else
    b := array[jsonb_build_object('tipo','aquecimento','n',5), r[1], r[2], r[3], jsonb_build_object('tipo','baile','n',5),
      j, r[4], jsonb_build_object('tipo','pau_de_sebo','n',8)]; v_fixas := 4;
  end if;
  if coalesce(p_mj, true) then return to_jsonb(b); end if;
  for k in 1..array_length(b, 1) loop
    v := v || jsonb_build_array(b[k]);
    if k % 2 = 0 and k < array_length(b, 1) then -- o mesmo sítio onde entraria o minijogo
      v_fixas := v_fixas + 1;
      v := v || jsonb_build_array(case when d[v_fixas] = 'sardinha' then r[v_fixas] else r[v_fixas] || '{"n":3}' end);
    end if;
  end loop;
  return v;
end $$;
revoke execute on function public.cr_plano(text, boolean) from public, anon, authenticated;

create or replace function public.cr_config(p_code text, p_duracao text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  update cr_salas set duracao = p_duracao, plano = cr_plano(p_duracao, minijogos), updated_at = now()
  where code = p_code and cr_manda(p_code) and fase = 'espera';
end $$;

create or replace function public.cr_config_mj(p_code text, p_ligado boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  update cr_salas set minijogos = p_ligado, plano = cr_plano(duracao, p_ligado), updated_at = now()
  where code = p_code and cr_manda(p_code) and fase = 'espera';
end $$;

create or replace function public.cr_reiniciar(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not cr_manda(p_code) then return; end if;
  update cr_jogadores set pontos = 0, altura = null where sala = p_code;
  update cr_salas set fase = 'espera', ronda = -1, pergunta_n = 0, pergunta = null, estado = '{}',
    plano = cr_plano(duracao, minijogos), iniciada = null, pausa = false, pausada_em = null, updated_at = now()
  where code = p_code;
end $$;
