-- Carrega! · Baile (excertos do Deezer) e Risca e Rabisca (desenhos traço a traço). Ambas funcionam como a Campainha.

alter table public.cr_perguntas add column if not exists extra jsonb;   -- musica: {artista, titulo}; desenho: {desenho}
alter table public.cr_segredos add column if not exists extra jsonb;

-- Ajustes às funções existentes (troca de texto verificada)
do $$
declare d text; n text;
begin
  d := pg_get_functiondef('public.cr_tocar(text, double precision, integer)'::regprocedure);
  n := replace(d, 'if v_tipo <> ''campainha'' then', 'if v_tipo not in (''campainha'', ''baile'', ''risca'') then');
  if n = d then raise exception 'cr_tocar: troca falhou'; end if;
  execute n;

  d := pg_get_functiondef('public.cr_fechar(text)'::regprocedure);
  n := replace(d, 'elsif v_tipo <> ''campainha'' then', 'elsif v_tipo not in (''campainha'', ''baile'', ''risca'') then');
  if n = d then raise exception 'cr_fechar: troca falhou'; end if;
  execute n;

  d := pg_get_functiondef('public.cr_proxima(text)'::regprocedure);
  n := replace(d, 'when ''procissao'' then ''ordem'' else ''opcoes'' end;',
                  'when ''procissao'' then ''ordem'' when ''baile'' then ''musica'' when ''risca'' then ''desenho'' else ''opcoes'' end;');
  n := replace(n, '  v_ops := null; v_certa := null; v_seq := null;',
    '  if v_formato in (''musica'', ''desenho'') then
    q.opcoes := array[q.opcoes[1]] || array(select p2.opcoes[1] from cr_perguntas p2
      where p2.formato = v_formato and p2.id <> q.id and p2.opcoes[1] <> q.opcoes[1] order by random() limit 3);
  end if;
  v_ops := null; v_certa := null; v_seq := null;');
  n := replace(n, 'when ''sardinha'' then 12000', 'when ''sardinha'' then 12000 when ''baile'' then 25000 when ''risca'' then 25000');
  n := replace(n, 'queima_em = coalesce(excluded.queima_em, cr_segredos.queima_em);',
    'queima_em = coalesce(excluded.queima_em, cr_segredos.queima_em);
  update cr_segredos set extra = q.extra where sala = p_code;');
  if n = d or position('''musica''' in n) = 0 or position('extra = q.extra' in n) = 0 or position('when ''baile'' then 25000' in n) = 0 then
    raise exception 'cr_proxima: troca falhou';
  end if;
  execute n;
end $$;

-- Só o ecrã principal fica a saber que música tocar ou que desenho mostrar
create or replace function public.cr_extra(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  if not exists (select 1 from cr_salas where code = p_code and host = auth.uid()) then return null; end if;
  select extra into v from cr_segredos where sala = p_code;
  return v;
end $$;
revoke execute on function public.cr_extra(text) from public, anon;
grant execute on function public.cr_extra(text) to authenticated;

create or replace function public.cr_plano(p_duracao text) returns jsonb
language plpgsql volatile set search_path = public as $$
declare d text[]; e text[];
begin
  select array_agg(x order by random()) into d
    from unnest(array['diz_que_diz','desfolhada','falta_de_luz','a_olho','procissao','partida','risca']) x;
  select array_agg(x order by random()) into e from unnest(array['dedo_rapido','carteirista','rifa']) x;
  if p_duracao = 'curta' then
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',4), jsonb_build_object('tipo','campainha','n',4),
      jsonb_build_object('tipo','baile','n',4), jsonb_build_object('tipo',d[1],'n',4),
      jsonb_build_object('tipo','pau_de_sebo','n',6));
  elsif p_duracao = 'longa' then
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',6), jsonb_build_object('tipo','campainha','n',6),
      jsonb_build_object('tipo',d[1],'n',5), jsonb_build_object('tipo','sardinha','n',20),
      jsonb_build_object('tipo','baile','n',6), jsonb_build_object('tipo',e[1],'n',5),
      jsonb_build_object('tipo',d[2],'n',5), jsonb_build_object('tipo','campainha','n',5),
      jsonb_build_object('tipo',e[2],'n',5), jsonb_build_object('tipo',d[3],'n',5),
      jsonb_build_object('tipo','pau_de_sebo','n',10));
  end if;
  return jsonb_build_array(
    jsonb_build_object('tipo','aquecimento','n',5), jsonb_build_object('tipo','campainha','n',5),
    jsonb_build_object('tipo',d[1],'n',4), jsonb_build_object('tipo','sardinha','n',20),
    jsonb_build_object('tipo','baile','n',5), jsonb_build_object('tipo',d[2],'n',4),
    jsonb_build_object('tipo',e[1],'n',4), jsonb_build_object('tipo','pau_de_sebo','n',8));
end $$;

-- Músicas do Baile: a opção certa é "Título – Artista"; as erradas são sorteadas de outras músicas
insert into public.cr_perguntas (tema, texto, formato, opcoes, extra, dificuldade)
select 'Música', 'Que música é esta?', 'musica', array[t || ' – ' || a], jsonb_build_object('titulo', t, 'artista', a), 1
from (values
  ('Chico Fininho','Rui Veloso'), ('Porto Sentido','Rui Veloso'), ('Não Há Estrelas no Céu','Rui Veloso'),
  ('O Corpo É Que Paga','António Variações'), ('Canção de Engate','António Variações'), ('Estou Além','António Variações'),
  ('Ai Se Ele Cai','Xutos & Pontapés'), ('A Minha Casinha','Xutos & Pontapés'), ('Homem do Leme','Xutos & Pontapés'), ('Contentores','Xutos & Pontapés'),
  ('Amanhã É Sempre Longe Demais','Rádio Macau'), ('O Anzol','Rádio Macau'), ('Cavalos de Corrida','UHF'), ('Postal dos Correios','Rio Grande'),
  ('Deixa-me Rir','Jorge Palma'), ('Frágil','Jorge Palma'), ('Bairro do Amor','Jorge Palma'),
  ('Amor de Água Fresca','Dina'), ('Chamar a Música','Sara Tavares'), ('Canção do Mar','Dulce Pontes'),
  ('Ó Gente da Minha Terra','Mariza'), ('Chuva','Mariza'), ('Tudo o Que Eu Te Dou','Pedro Abrunhosa'), ('Momento','Pedro Abrunhosa'),
  ('Anda Comigo Ver os Aviões','Os Azeitonas'), ('Cada Lugar Teu','Mafalda Veiga'), ('Restolho','Mafalda Veiga'),
  ('Amar Pelos Dois','Salvador Sobral'), ('Telemóveis','Conan Osíris'), ('A Nossa Música','Calema'),
  ('Billie Jean','Michael Jackson'), ('Thriller','Michael Jackson'), ('Take On Me','a-ha'), ('Sweet Child O'' Mine','Guns N'' Roses'),
  ('Livin'' on a Prayer','Bon Jovi'), ('Like a Prayer','Madonna'), ('Don''t Stop Believin''','Journey'), ('Every Breath You Take','The Police'),
  ('Girls Just Want to Have Fun','Cyndi Lauper'), ('Africa','Toto'), ('Wake Me Up Before You Go-Go','Wham!'), ('Eye of the Tiger','Survivor'),
  ('Smells Like Teen Spirit','Nirvana'), ('Wonderwall','Oasis'), ('Macarena','Los del Río'), ('Wannabe','Spice Girls'),
  ('...Baby One More Time','Britney Spears'), ('Bitter Sweet Symphony','The Verve'), ('No Scrubs','TLC'), ('Zombie','The Cranberries'),
  ('Losing My Religion','R.E.M.'), ('My Heart Will Go On','Céline Dion'), ('Barbie Girl','Aqua'), ('Blue (Da Ba Dee)','Eiffel 65'),
  ('Crazy in Love','Beyoncé'), ('Hey Ya!','OutKast'), ('Mr. Brightside','The Killers'), ('Umbrella','Rihanna'),
  ('Seven Nation Army','The White Stripes'), ('Hips Don''t Lie','Shakira'), ('Toxic','Britney Spears'), ('Bad Romance','Lady Gaga'),
  ('I Gotta Feeling','The Black Eyed Peas'), ('Clocks','Coldplay'), ('In da Club','50 Cent'), ('Waka Waka','Shakira'),
  ('Shape of You','Ed Sheeran'), ('Uptown Funk','Mark Ronson'), ('Blinding Lights','The Weeknd'), ('Despacito','Luis Fonsi'),
  ('Rolling in the Deep','Adele'), ('Someone Like You','Adele'), ('Bad Guy','Billie Eilish'), ('Happy','Pharrell Williams'),
  ('Flowers','Miley Cyrus'), ('As It Was','Harry Styles'), ('Levitating','Dua Lipa'), ('Get Lucky','Daft Punk')
) as m(t, a);

-- Desenhos da Risca e Rabisca (os traços estão no jogo, em desenhos.js)
insert into public.cr_perguntas (tema, texto, formato, opcoes, extra, dificuldade)
select 'Desenhos', 'O que é que o Galo está a desenhar?', 'desenho', array[nome], jsonb_build_object('desenho', chave), 1
from (values
  ('casa','Casa'), ('sol','Sol'), ('peixe','Peixe'), ('guarda_chuva','Guarda-chuva'), ('arvore','Árvore'), ('carro','Carro'),
  ('bicicleta','Bicicleta'), ('gato','Gato'), ('oculos','Óculos'), ('chavena','Chávena'), ('barco','Barco'), ('estrela','Estrela'),
  ('coracao','Coração'), ('lua','Lua'), ('nuvem','Nuvem com chuva'), ('flor','Flor'), ('chapeu','Chapéu'), ('bola','Bola de futebol'),
  ('guitarra','Guitarra'), ('garrafa','Garrafa'), ('aviao','Avião'), ('foguete','Foguete'), ('maca','Maçã'), ('cenoura','Cenoura'),
  ('chave','Chave'), ('relogio','Relógio'), ('lampada','Lâmpada'), ('castelo','Castelo'), ('farol','Farol'), ('caracol','Caracol'),
  ('cogumelo','Cogumelo'), ('balao','Balão'), ('tesoura','Tesoura'), ('comboio','Comboio')
) as d(chave, nome);
