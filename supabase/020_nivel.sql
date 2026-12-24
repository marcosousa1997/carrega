-- Dificuldade das perguntas, escolhida no lobby: facil, normal (como até aqui) ou dificil. Só muda as perguntas que saem.

alter table public.cr_salas add column if not exists nivel text not null default 'normal';

create or replace function public.cr_config_nivel(p_code text, p_nivel text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if p_nivel is null or p_nivel not in ('facil', 'normal', 'dificil') then return; end if;
  update cr_salas set nivel = p_nivel, updated_at = now() where code = p_code and cr_manda(p_code) and fase = 'espera';
end $$;
revoke execute on function public.cr_config_nivel(text, text) from public, anon;
grant execute on function public.cr_config_nivel(text, text) to authenticated;

-- Nível pretendido (1 fácil, 2 média, 3 difícil) conforme a escolha do lobby, a ronda e a altura da partida
create or replace function public.cr_nivel(p_tipo text, p_ronda int, p_rondas int, p_n int, p_de int, p_modo text) returns int
language plpgsql volatile set search_path = public as $$
declare a double precision := random(); meio boolean := p_ronda * 2 >= p_rondas;
begin
  if p_modo = 'facil' then
    if p_tipo = 'pau_de_sebo' then return case when p_n * 3 > p_de and a < 0.5 then 2 else 1 end; end if;
    return case when meio and a < 0.2 then 2 else 1 end;
  elsif p_modo = 'dificil' then
    if p_tipo in ('aquecimento', 'sardinha') then return 2; end if;
    if p_tipo = 'pau_de_sebo' then return 3; end if;
    return case when a < (case when meio then 0.6 else 0.3 end) then 3 else 2 end;
  end if;
  return cr_nivel(p_tipo, p_ronda, p_rondas, p_n, p_de);
end $$;
revoke execute on function public.cr_nivel(text, int, int, int, int, text) from public, anon, authenticated;

do $do$
declare d text; n text;
begin
  select pg_get_functiondef('public.cr_proxima(text)'::regprocedure) into d;
  if d like '%s.nivel%' then return; end if;
  n := replace(d, '(s.plano -> v_r ->> ''n'')::int);
  v_quem', '(s.plano -> v_r ->> ''n'')::int, s.nivel);
  v_quem');
  if n = d then raise exception 'nível da pergunta não encontrado'; end if; d := n;
  -- no Fácil as difíceis, e no Difícil as fáceis, só saem se não houver mais nada (as músicas e os desenhos são quase todos fáceis, ficam de fora desta regra)
  n := replace(d, 'case when v_casa then p.sala is null else p.sala is not null end, v.dia is not null,',
    'case when v_casa then p.sala is null else p.sala is not null end,
        p.sala is null and p.formato in (''opcoes'', ''numero'', ''ordem'') and case s.nivel when ''facil'' then p.dificuldade > 2 when ''dificil'' then p.dificuldade < 2 else false end,
        v.dia is not null,');
  if n = d then raise exception 'ordem das perguntas não encontrada'; end if;
  execute n;
end $do$;
