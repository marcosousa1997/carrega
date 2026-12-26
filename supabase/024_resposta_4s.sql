-- Carrega! · quem ganha o toque (Campainha, Baile e Risca) tem 4 segundos para responder, em vez de 8
create or replace function public.cr_decidir(p_code text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare s cr_salas; v_prox uuid; v_ordem jsonb; v_agora double precision := cr_agora();
begin
  select * into s from cr_salas where code = p_code for update;
  if not found or s.host <> auth.uid() or s.fase <> 'pergunta' then return; end if;
  if (s.estado ->> 'respondente') is not null then return; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', t.jogador, 'nome', j.nome, 'ms', round((t.t_toque - s.abre_em)::numeric)) order by t.t_toque), '[]'::jsonb)
    into v_ordem
    from cr_toques t join cr_jogadores j on j.sala = t.sala and j.id = t.jogador
    where t.sala = p_code and t.seq = s.seq;
  select t.jogador into v_prox from cr_toques t
    where t.sala = p_code and t.seq = s.seq
      and not (coalesce(s.estado -> 'bloqueados', '[]'::jsonb) ? t.jogador::text)
    order by t.t_toque limit 1;
  update cr_salas set
    estado = (estado - 'janela_ate') || jsonb_build_object('ordem', v_ordem, 'respondente', v_prox,
      'resposta_ate', case when v_prox is null then null else v_agora + 4000 end),
    fecha_em = case when v_prox is null then fecha_em else greatest(fecha_em, v_agora + 4500) end,
    updated_at = now()
  where code = p_code;
end $$;
