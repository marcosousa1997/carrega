-- Carrega! · terminar a partida a meio (com pódio ou voltando ao início) e sair da sala

-- 'podio' acaba já, com os pontos que houver; 'inicio' anula a partida e volta ao lobby com toda a gente
create or replace function public.cr_terminar(p_code text, p_modo text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare s cr_salas; v_nomes text[]; v_ult int;
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or not cr_manda(p_code) or s.fase in ('espera', 'fim') then return; end if;
  if p_modo = 'inicio' then perform cr_reiniciar(p_code); return; end if;
  if p_modo is distinct from 'podio' then return; end if;
  select array_agg(nome order by altura desc nulls last, pontos desc, entrou_em) into v_nomes from cr_jogadores where sala = p_code;
  insert into registo_partidas (jogo, sala, comecou, acabou, jogadores, vencedor)
  values ('Carrega!', p_code, coalesce(s.iniciada, s.created_at), now(), coalesce(v_nomes, '{}'), v_nomes[1]);
  -- a partida fica na última pergunta do plano, para um avanço atrasado da TV não a reabrir
  v_ult := jsonb_array_length(s.plano) - 1;
  update cr_salas set fase = 'fim', estado = '{}', ronda = v_ult, pergunta_n = (s.plano -> v_ult ->> 'n')::int,
    pausa = false, pausada_em = null, updated_at = now() where code = p_code;
end $$;

-- Quem sai fica logo como ausente e, se tinha o comando, passa-o a outra pessoa; se voltar a abrir a página, continua com os seus pontos
create or replace function public.cr_sair(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  update cr_jogadores set ausente = true where sala = p_code and id = auth.uid();
  if not found then return; end if;
  insert into cr_presenca (sala, id, visto_em) values (p_code, auth.uid(), now() - interval '1 hour')
  on conflict (sala, id) do update set visto_em = excluded.visto_em;
  perform cr_arrumar(p_code);
end $$;

-- O avanço automático da TV só conta quando há um resultado à vista (não pode começar uma partida que acabou de voltar ao início)
create or replace function public.cr_auto(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not exists (select 1 from cr_salas where code = p_code and not pausa and fase = 'resultado') then return; end if;
  perform cr_proxima(p_code);
end $$;

revoke execute on function public.cr_terminar(text, text), public.cr_sair(text), public.cr_auto(text) from public, anon;
grant execute on function public.cr_terminar(text, text), public.cr_sair(text), public.cr_auto(text) to authenticated;
