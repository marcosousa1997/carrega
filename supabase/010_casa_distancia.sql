-- Carrega! · fase E: perguntas da casa e modo à distância
alter table public.cr_perguntas add column if not exists sala text references public.cr_salas(code) on delete cascade;
create index if not exists cr_perguntas_sala on public.cr_perguntas (sala) where sala is not null;
alter table public.cr_salas add column if not exists distancia boolean not null default false;

create or replace function public.cr_casa_lista(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from cr_salas where code = p_code and host = auth.uid()) then return null; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'texto', texto, 'opcoes', opcoes) order by id)
    from cr_perguntas where sala = p_code), '[]'::jsonb);
end $$;

create or replace function public.cr_casa_juntar(p_code text, p_texto text, p_opcoes text[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ops text[];
begin
  if not exists (select 1 from cr_salas where code = p_code and host = auth.uid() and fase = 'espera') then
    return jsonb_build_object('ok', false, 'motivo', 'Só antes de começar.'); end if;
  v_ops := array(select left(trim(o), 60) from unnest(p_opcoes) o);
  if length(trim(coalesce(p_texto, ''))) < 5 then return jsonb_build_object('ok', false, 'motivo', 'Escreve a pergunta.'); end if;
  if array_length(v_ops, 1) <> 4 or exists (select 1 from unnest(v_ops) o where o = '') then
    return jsonb_build_object('ok', false, 'motivo', 'Preenche as quatro respostas.'); end if;
  if (select count(distinct lower(o)) from unnest(v_ops) o) < 4 then
    return jsonb_build_object('ok', false, 'motivo', 'As respostas têm de ser diferentes.'); end if;
  if (select count(*) from cr_perguntas where sala = p_code) >= 40 then
    return jsonb_build_object('ok', false, 'motivo', 'Já tens 40 perguntas da casa.'); end if;
  insert into cr_perguntas (tema, texto, opcoes, dificuldade, sala) values ('Da casa', left(trim(p_texto), 160), v_ops, 1, p_code);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.cr_casa_apagar(p_code text, p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from cr_perguntas where id = p_id and sala = p_code
    and exists (select 1 from cr_salas where code = p_code and host = auth.uid() and fase = 'espera');
end $$;

create or replace function public.cr_config_distancia(p_code text, p_ligado boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  update cr_salas set distancia = p_ligado, updated_at = now() where code = p_code and host = auth.uid();
end $$;

-- cr_proxima: as perguntas da casa só aparecem na sua sala, e saem com mais frequência
do $$
declare d text; n text;
begin
  d := pg_get_functiondef('public.cr_proxima(text)'::regprocedure);
  n := replace(d, 'v_fim boolean := false;', 'v_fim boolean := false; v_casa boolean := random() < 0.6;');
  n := replace(n, 'select * into q from cr_perguntas where formato = v_formato and id <> all (v_usadas) order by random() limit 1;',
    'select * into q from cr_perguntas where formato = v_formato and id <> all (v_usadas) and (sala is null or sala = p_code)
    order by case when v_casa then sala is null else sala is not null end, random() limit 1;');
  n := replace(n, 'select * into q from cr_perguntas where formato = v_formato order by random() limit 1;',
    'select * into q from cr_perguntas where formato = v_formato and (sala is null or sala = p_code) order by random() limit 1;');
  n := replace(n, 'where p2.formato = v_formato and p2.id <> q.id', 'where p2.formato = v_formato and p2.sala is null and p2.id <> q.id');
  if n = d or n not like '%v_casa then sala%' or n not like '%(sala is null or sala = p_code) order by random()%' or n not like '%p2.sala is null%' then
    raise exception 'cr_proxima: troca falhou'; end if;
  execute n;
end $$;

revoke execute on function public.cr_casa_lista(text), public.cr_casa_juntar(text, text, text[]), public.cr_casa_apagar(text, bigint),
  public.cr_config_distancia(text, boolean) from public, anon;
grant execute on function public.cr_casa_lista(text), public.cr_casa_juntar(text, text, text[]), public.cr_casa_apagar(text, bigint),
  public.cr_config_distancia(text, boolean) to authenticated;
