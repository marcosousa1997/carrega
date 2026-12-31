-- A Campainha e a Sardinha também passam a sorteadas: 12 rondas no saco. Fixas ficam o Aquecimento, o Baile, o Jornal e a Final
create or replace function public.cr_plano(p_duracao text) returns jsonb
language plpgsql set search_path to 'public' as $$
declare d text[]; v_n int := case p_duracao when 'longa' then 5 else 4 end; r jsonb[]; j jsonb;
begin
  select array_agg(x order by random()) into d
    from unnest(array['diz_que_diz','desfolhada','falta_de_luz','a_olho','procissao','partida','risca','dedo_rapido','carteirista','rifa','campainha','sardinha']) x;
  if d[1] = 'rifa' then d[1] := d[2]; d[2] := 'rifa'; end if; -- na segunda ronda ainda ninguém tem pontos para apostar
  -- a sardinha não tem número de perguntas: dura até queimar
  select array_agg(jsonb_build_object('tipo', x, 'n', case x when 'sardinha' then 20 else v_n end) order by i) into r from unnest(d) with ordinality t(x, i);
  j := jsonb_build_object('tipo','jornal','n',v_n);
  if p_duracao = 'curta' then -- na quarta ronda, metade das vezes sai o Jornal e na outra metade uma sorteada
    return jsonb_build_array(jsonb_build_object('tipo','aquecimento','n',4), r[1], jsonb_build_object('tipo','baile','n',4),
      case when random() < 0.5 then j else r[2] end, jsonb_build_object('tipo','pau_de_sebo','n',6));
  elsif p_duracao = 'longa' then
    return jsonb_build_array(jsonb_build_object('tipo','aquecimento','n',6), r[1], r[2], r[3], jsonb_build_object('tipo','baile','n',6),
      r[4], r[5], j, r[6], r[7], jsonb_build_object('tipo','pau_de_sebo','n',10));
  end if;
  return jsonb_build_array(jsonb_build_object('tipo','aquecimento','n',5), r[1], r[2], r[3], jsonb_build_object('tipo','baile','n',5),
    j, r[4], jsonb_build_object('tipo','pau_de_sebo','n',8));
end $$;
