-- Carrega! · fase D: cada jogador escolhe o som da sua campainha
alter table public.cr_jogadores add column if not exists som smallint not null default 0;
create or replace function public.cr_som(p_code text, p_som int) returns void
language plpgsql security definer set search_path = public as $$
begin
  update cr_jogadores set som = least(5, greatest(0, p_som)) where sala = p_code and id = auth.uid();
end $$;
revoke execute on function public.cr_som(text, int) from public, anon;
grant execute on function public.cr_som(text, int) to authenticated;
