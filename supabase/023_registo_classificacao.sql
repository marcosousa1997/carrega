-- Carrega! · 023 · o registo das partidas guarda o lugar e os pontos de cada jogador.
-- Já aplicada no projeto (migração "registo_partidas_classificacao_carrega").
-- A tabela registo_partidas é partilhada com os outros jogos; o gatilho só atua nas linhas do Carrega!.
alter table public.registo_partidas add column if not exists classificacao jsonb;

create or replace function public.cr_registo_classificacao()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  -- mesma ordem que cr_proxima e cr_terminar usam para o vencedor; um erro aqui nunca trava o fim da partida
  begin
    select jsonb_agg(jsonb_build_object('lugar', x.lugar, 'nome', x.nome, 'pontos', x.pontos) order by x.lugar)
      into new.classificacao
    from (select nome, pontos, row_number() over (order by altura desc nulls last, pontos desc, entrou_em) as lugar
          from public.cr_jogadores where sala = new.sala) x;
  exception when others then
    raise warning 'cr_registo_classificacao: %', sqlerrm;
  end;
  return new;
end $function$;

revoke all on function public.cr_registo_classificacao() from public, anon, authenticated;

drop trigger if exists cr_registo_classificacao on public.registo_partidas;
create trigger cr_registo_classificacao before insert on public.registo_partidas
for each row when (new.jogo = 'Carrega!') execute function public.cr_registo_classificacao();
