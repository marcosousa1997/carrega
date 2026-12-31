-- As três rondas clássicas (Dedo Rápido, Carteirista, Rifa) entram no mesmo saco das sete doidas, para saírem mais doidas
create or replace function public.cr_plano(p_duracao text) returns jsonb
language plpgsql set search_path to 'public' as $$
declare d text[];
begin
  select array_agg(x order by random()) into d
    from unnest(array['diz_que_diz','desfolhada','falta_de_luz','a_olho','procissao','partida','risca','dedo_rapido','carteirista','rifa']) x;
  if p_duracao = 'curta' then -- metade das vezes sai o Jornal, na outra metade uma ronda do saco
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',4), jsonb_build_object('tipo','campainha','n',4),
      jsonb_build_object('tipo','baile','n',4), jsonb_build_object('tipo',case when random() < 0.5 then 'jornal' else d[1] end,'n',4),
      jsonb_build_object('tipo','pau_de_sebo','n',6));
  elsif p_duracao = 'longa' then
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',6), jsonb_build_object('tipo','campainha','n',6),
      jsonb_build_object('tipo',d[1],'n',5), jsonb_build_object('tipo','sardinha','n',20),
      jsonb_build_object('tipo','baile','n',6), jsonb_build_object('tipo',d[2],'n',5),
      jsonb_build_object('tipo',d[3],'n',5), jsonb_build_object('tipo','jornal','n',5),
      jsonb_build_object('tipo',d[4],'n',5), jsonb_build_object('tipo',d[5],'n',5),
      jsonb_build_object('tipo','pau_de_sebo','n',10));
  end if;
  return jsonb_build_array(
    jsonb_build_object('tipo','aquecimento','n',5), jsonb_build_object('tipo','campainha','n',5),
    jsonb_build_object('tipo',d[1],'n',4), jsonb_build_object('tipo','sardinha','n',20),
    jsonb_build_object('tipo','baile','n',5), jsonb_build_object('tipo','jornal','n',4),
    jsonb_build_object('tipo',d[2],'n',4), jsonb_build_object('tipo','pau_de_sebo','n',8));
end $$;
