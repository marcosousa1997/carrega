-- Ronda nova: Jornal do Ano. 76 perguntas sobre o que aconteceu em 2026, em Portugal e no mundo.
-- Têm formato próprio ('atual') para só saírem nesta ronda. A primeira opção é sempre a certa.
insert into public.cr_perguntas (tema, texto, opcoes, dificuldade, facto, formato)
select v.tema, v.texto, v.opcoes, v.dif, v.facto, 'atual' from (values
('Portugal', 'Quem foi eleito Presidente da República em 2026?', array['António José Seguro','André Ventura','Henrique Gouveia e Melo','Luís Marques Mendes'], 1, null::text),
('Portugal', 'Em que mês de 2026 tomou posse o novo Presidente da República?', array['Março','Janeiro','Maio','Junho'], 2, null),
('Portugal', 'Qual foi a Palavra do Ano de 2026, escolhida pelos portugueses?', array['Habitação','Combustíveis','Eclipse','Farmar'], 1, null),
('Portugal', 'Que cidade foi a Capital Portuguesa da Cultura em 2026?', array['Ponta Delgada','Funchal','Viseu','Évora'], 2, null),
('Portugal', 'Quantos anos fez a Constituição Portuguesa em 2026?', array['50','40','60','75'], 1, null),
('Portugal', 'A adesão de Portugal à CEE festejou-se em janeiro de 2026. Há quantos anos foi?', array['40','30','25','50'], 2, null),
('Portugal', 'Que companhia escolheu o Governo, em outubro de 2026, para comprar parte da TAP?', array['Lufthansa','Ryanair','Emirates','Turkish Airlines'], 2, null),
('Portugal', 'Que salário mínimo aprovou o Governo para 2027?', array['970 €','920 €','950 €','1000 €'], 2, null),
('Portugal', 'Em que concelho português se viu total o eclipse do Sol de 2026?', array['Bragança','Faro','Viana do Castelo','Guarda'], 2, 'eclipse26'),
('Portugal', 'Que teatro de Lisboa reabriu em setembro de 2026, depois de três anos de obras?', array['D. Maria II','São Luiz','Trindade','Politeama'], 3, null),
('Portugal', 'Que arquiteto português recebeu em 2026 a Medalha de Ouro da União Internacional dos Arquitetos?', array['Eduardo Souto de Moura','Álvaro Siza Vieira','João Luís Carrilho da Graça','Manuel Aires Mateus'], 3, null),
('Portugal', 'Que artista liderou as pesquisas de música dos portugueses no Google em 2026?', array['Rod Stewart','Shakira','U2','Taylor Swift'], 3, null),
('Portugal', 'Que número sem sentido esteve na moda e entrou nas maiores pesquisas dos portugueses em 2026?', array['67','42','99','123'], 1, null),
('Música', 'Que artista foi o mais ouvido no Spotify em Portugal em 2026?', array['Plutonio','Slow J','Taylor Swift','Tony Carreira'], 2, null),
('Música', 'Quem representou Portugal na Eurovisão de 2026?', array['Bandidos do Cante','NAPA','Os Quatro e Meia','Calema'], 2, null),
('Música', 'Que país ganhou a Eurovisão de 2026?', array['Bulgária','Finlândia','Grécia','Itália'], 1, 'eurovisao26'),
('Música', 'Em que cidade se realizou a Eurovisão de 2026?', array['Viena','Basileia','Malmö','Turim'], 2, 'eurovisao26'),
('Música', 'Que português ganhou um Grammy Latino em 2026, com um disco feito com Criolo e Amaro Freitas?', array['Dino D''Santiago','Salvador Sobral','António Zambujo','Pedro Abrunhosa'], 2, null),
('Música', 'Quem atuou no intervalo do Super Bowl de 2026?', array['Bad Bunny','Rihanna','Justin Bieber','Bruno Mars'], 1, 'badbunny26'),
('Música', 'Quem ganhou o Grammy de Álbum do Ano em 2026?', array['Bad Bunny','Lady Gaga','Kendrick Lamar','Sabrina Carpenter'], 2, 'badbunny26'),
('Cinema e TV', 'O filme português «Playback», de 2026, conta a vida de que cantor?', array['Carlos Paião','António Variações','José Cid','Zeca Afonso'], 1, 'playback26'),
('Cinema e TV', 'Qual foi o filme português mais visto nos cinemas em 2026?', array['Santo António, o Casamenteiro de Lisboa','Playback','Projeto Global','Entroncamento'], 2, 'playback26'),
('Cinema e TV', 'Que filme ganhou o Óscar de Melhor Filme em 2026?', array['Batalha Atrás de Batalha','Pecadores','Hamnet','Marty Supreme'], 2, null),
('Cinema e TV', 'Que filme ganhou o Óscar de Melhor Animação em 2026?', array['KPop Demon Hunters','Zootrópolis 2','Elio','Arco'], 2, null),
('Cinema e TV', 'Que ator foi escolhido em 2026 para ser o novo James Bond?', array['Robert Pattinson','Tom Holland','Henry Cavill','Idris Elba'], 1, null),
('Cinema e TV', 'Que filme foi o primeiro de 2026 a passar os mil milhões de dólares de bilheteira?', array['Super Mario Galaxy: O Filme','Toy Story 5','O Diabo Veste Prada 2','A Odisseia'], 3, null),
('Cinema e TV', 'Que apresentador de documentários sobre a natureza fez 100 anos em maio de 2026?', array['David Attenborough','Bear Grylls','Jeremy Wade','Félix Rodríguez de la Fuente'], 1, null),
('Cultura geral', 'Que urso famoso dos livros infantis fez 100 anos em 2026?', array['Winnie-the-Pooh','Paddington','Balu','Zé Colmeia'], 2, null),
('Desporto', 'Que clube foi campeão nacional de futebol na época 2025/26?', array['FC Porto','Benfica','Sporting','SC Braga'], 1, 'porto26'),
('Desporto', 'Quem treinava o FC Porto quando foi campeão em 2026?', array['Francesco Farioli','Sérgio Conceição','Vítor Bruno','Martín Anselmi'], 2, 'porto26'),
('Desporto', 'Que clube da II Liga surpreendeu e ganhou a Taça de Portugal de 2026?', array['Torreense','Académica','Feirense','Penafiel'], 1, 'taca26'),
('Desporto', 'Quem perdeu a final da Taça de Portugal de 2026 com uma equipa da II Liga?', array['Sporting','Benfica','FC Porto','Vitória SC'], 2, 'taca26'),
('Desporto', 'Que clube ganhou a Taça da Liga em 2026?', array['Vitória SC','SC Braga','Benfica','Moreirense'], 2, null),
('Desporto', 'Que guarda-redes marcou de cabeça ao Real Madrid, no último lance do jogo, em 2026?', array['Anatoliy Trubin','Diogo Costa','Rui Silva','Jan Oblak'], 1, null),
('Desporto', 'Que clube foi José Mourinho treinar em 2026, quando saiu do Benfica?', array['Real Madrid','Chelsea','Roma','Inter de Milão'], 1, null),
('Desporto', 'Que seleção eliminou Portugal no Mundial de 2026?', array['Espanha','França','Argentina','Alemanha'], 1, 'mundial26'),
('Desporto', 'Que seleção ganhou o Mundial de futebol de 2026?', array['Espanha','Argentina','França','Inglaterra'], 1, 'mundial26'),
('Desporto', 'Quem marcou o golo da final do Mundial de 2026?', array['Ferran Torres','Lamine Yamal','Lionel Messi','Pedri'], 2, 'mundial26'),
('Desporto', 'Quantas seleções jogaram o Mundial de 2026?', array['48','32','40','64'], 1, null),
('Desporto', 'Qual destes países NÃO organizou o Mundial de 2026?', array['Brasil','México','Canadá','Estados Unidos'], 1, null),
('Desporto', 'Com que seleção europeia empatou Cabo Verde 0-0 no Mundial de 2026?', array['Espanha','Alemanha','Itália','França'], 2, 'caboverde26'),
('Desporto', 'Que nome usa o guarda-redes de Cabo Verde que brilhou no Mundial de 2026?', array['Vozinha','Beto','Moreira','Nani'], 2, 'caboverde26'),
('Desporto', 'Quem substituiu Roberto Martínez como selecionador de Portugal em 2026?', array['Jorge Jesus','Rui Jorge','Abel Ferreira','Fernando Santos'], 1, null),
('Desporto', 'Em que mês de 2026 anunciou Cristiano Ronaldo que deixava a seleção?', array['Novembro','Julho','Agosto','Setembro'], 2, 'cr26'),
('Desporto', 'Com a edição de 2026, em quantos Mundiais jogou Cristiano Ronaldo?', array['6','4','5','7'], 2, 'cr26'),
('Desporto', 'Que português bateu em 2026 o recorde de assistências numa época da Premier League?', array['Bruno Fernandes','Bernardo Silva','Pedro Neto','Diogo Dalot'], 2, null),
('Desporto', 'Que treinador português ganhou a Taça Libertadores em 2026?', array['Abel Ferreira','Leonardo Jardim','Artur Jorge','Pedro Caixinha'], 2, null),
('Desporto', 'Que clube ganhou a Liga dos Campeões de futebol em 2026?', array['Paris Saint-Germain','Arsenal','Bayern Munique','Real Madrid'], 1, 'champions26'),
('Desporto', 'Que clube foi campeão inglês em 2026, 22 anos depois do último título?', array['Arsenal','Tottenham','Newcastle','Manchester United'], 1, 'champions26'),
('Desporto', 'Quem ganhou a Bola de Ouro masculina de 2026?', array['Harry Kane','Kylian Mbappé','Lamine Yamal','Vitinha'], 2, null),
('Desporto', 'Em que modalidade foi Iúri Leitão campeão do mundo em 2026?', array['Ciclismo de pista','Canoagem','Judo','Natação'], 1, null),
('Desporto', 'Em que modalidade foi Vasco Vilaça campeão do mundo em 2026?', array['Triatlo','Surf','Esgrima','Ténis de mesa'], 2, null),
('Desporto', 'Que portuguesa foi campeã do mundo de salto em comprimento em pista curta em 2026?', array['Agate de Sousa','Patrícia Mamona','Auriol Dongmo','Naide Gomes'], 2, null),
('Desporto', 'Quem foi, aos 20 anos, o mais jovem campeão de sempre da Fórmula 1, em 2026?', array['Kimi Antonelli','Oliver Bearman','Oscar Piastri','Lando Norris'], 2, null),
('Desporto', 'Quem ganhou a Volta a França de 2026?', array['Tadej Pogačar','Jonas Vingegaard','Remco Evenepoel','João Almeida'], 1, null),
('Desporto', 'Que equipa foi campeã da NBA em 2026, 53 anos depois do último título?', array['New York Knicks','Boston Celtics','Los Angeles Lakers','Chicago Bulls'], 2, null),
('Desporto', 'Em que país foram os Jogos Olímpicos de Inverno de 2026?', array['Itália','Suíça','França','Noruega'], 1, null),
('Desporto', 'Que modalidade se estreou nos Jogos Olímpicos de Inverno de 2026?', array['Esqui de montanha','Curling','Snowboard','Biatlo'], 3, null),
('Desporto', 'Que equipa ganhou o Super Bowl de 2026?', array['Seattle Seahawks','New England Patriots','Kansas City Chiefs','Dallas Cowboys'], 3, null),
('Desporto', 'Que tenista ganhou em 2026 Roland Garros e o Open dos Estados Unidos?', array['Alexander Zverev','Jannik Sinner','Carlos Alcaraz','Novak Djokovic'], 3, null),
('Desporto', 'Em que cidade se correu em 2026 a primeira maratona oficial em menos de duas horas?', array['Londres','Berlim','Chicago','Tóquio'], 3, null),
('Ciência', 'Que missão da NASA levou astronautas à volta da Lua em abril de 2026?', array['Artemis II','Apollo 18','Voyager 3','Perseverance'], 1, 'artemis26'),
('Ciência', 'Quantos astronautas foram à volta da Lua em 2026?', array['4','2','3','7'], 2, 'artemis26'),
('Ciência', 'Quem foi, em 2026, a primeira mulher a viajar até à Lua?', array['Christina Koch','Samantha Cristoforetti','Sunita Williams','Peggy Whitson'], 3, 'artemis26'),
('Ciência', 'Em que mês de 2026 houve um eclipse total do Sol visível em Portugal?', array['Agosto','Março','Junho','Outubro'], 1, 'eclipse26'),
('Ciência', 'Que animal é a Veronika, que em 2026 espantou os cientistas por usar uma vassoura para se coçar?', array['Uma vaca','Uma cabra','Uma porca','Uma elefanta'], 2, null),
('Animais', 'De que animal era o peluche que consolou o macaquinho Punch, famoso em 2026?', array['Orangotango','Panda','Tubarão','Urso'], 3, null),
('Geografia', 'Que país passou a usar o euro a 1 de janeiro de 2026?', array['Bulgária','Roménia','Polónia','Suécia'], 1, null),
('Geografia', 'Que igreja se tornou a mais alta do mundo em 2026?', array['Sagrada Família','Catedral de Colónia','Basílica de São Pedro','Notre-Dame de Paris'], 1, null),
('História', 'Quantos anos de independência festejaram os Estados Unidos em julho de 2026?', array['250','200','300','150'], 1, null),
('Mundo', 'Quem se tornou primeiro-ministro britânico em julho de 2026?', array['Andy Burnham','Keir Starmer','Nigel Farage','Rishi Sunak'], 2, null),
('Mundo', 'Que país mudou de governo em abril de 2026, depois de 16 anos de Viktor Orbán?', array['Hungria','Eslováquia','Polónia','Áustria'], 2, null),
('Mundo', 'Quem ganhou as eleições presidenciais no Brasil em outubro de 2026?', array['Lula da Silva','Flávio Bolsonaro','Ciro Gomes','Fernando Haddad'], 1, null),
('Tecnologia', 'Que videojogo saiu finalmente em novembro de 2026, depois de dois adiamentos?', array['GTA VI','Half-Life 3','Minecraft 2','FIFA 27'], 1, null),
('Tecnologia', 'Que empresa de Elon Musk entrou na bolsa em junho de 2026?', array['SpaceX','Neuralink','Starlink','The Boring Company'], 2, null),
('Tecnologia', 'Que empresa de tecnologia fez 50 anos em abril de 2026?', array['Apple','Microsoft','Google','IBM'], 2, null)
) v(tema, texto, opcoes, dif, facto)
where not exists (select 1 from public.cr_perguntas p where p.formato = 'atual' and p.texto = v.texto);

create or replace function public.cr_plano(p_duracao text) returns jsonb
language plpgsql set search_path to 'public' as $$
declare d text[]; e text[];
begin
  select array_agg(x order by random()) into d
    from unnest(array['diz_que_diz','desfolhada','falta_de_luz','a_olho','procissao','partida','risca']) x;
  select array_agg(x order by random()) into e from unnest(array['dedo_rapido','carteirista','rifa']) x;
  if p_duracao = 'curta' then -- metade das vezes sai o Jornal, na outra metade uma ronda doida
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',4), jsonb_build_object('tipo','campainha','n',4),
      jsonb_build_object('tipo','baile','n',4), jsonb_build_object('tipo',case when random() < 0.5 then 'jornal' else d[1] end,'n',4),
      jsonb_build_object('tipo','pau_de_sebo','n',6));
  elsif p_duracao = 'longa' then
    return jsonb_build_array(
      jsonb_build_object('tipo','aquecimento','n',6), jsonb_build_object('tipo','campainha','n',6),
      jsonb_build_object('tipo',d[1],'n',5), jsonb_build_object('tipo','sardinha','n',20),
      jsonb_build_object('tipo','baile','n',6), jsonb_build_object('tipo',e[1],'n',5),
      jsonb_build_object('tipo',d[2],'n',5), jsonb_build_object('tipo','jornal','n',5),
      jsonb_build_object('tipo',e[2],'n',5), jsonb_build_object('tipo',d[3],'n',5),
      jsonb_build_object('tipo','pau_de_sebo','n',10));
  end if;
  return jsonb_build_array(
    jsonb_build_object('tipo','aquecimento','n',5), jsonb_build_object('tipo','campainha','n',5),
    jsonb_build_object('tipo',d[1],'n',4), jsonb_build_object('tipo','sardinha','n',20),
    jsonb_build_object('tipo','baile','n',5), jsonb_build_object('tipo','jornal','n',4),
    jsonb_build_object('tipo',e[1],'n',4), jsonb_build_object('tipo','pau_de_sebo','n',8));
end $$;

do $do$
declare d text; n text;
begin
  -- o Jornal tira as perguntas do seu monte e depois joga-se como as outras de quatro opções
  select pg_get_functiondef('public.cr_proxima(text)'::regprocedure) into d;
  if d not like '%''jornal''%' then
    n := replace(d, 'when ''risca'' then ''desenho'' else ''opcoes'' end;', 'when ''risca'' then ''desenho'' when ''jornal'' then ''atual'' else ''opcoes'' end;');
    if n = d then raise exception 'formato não encontrado'; end if; d := n;
    n := replace(d, 'if q.id is null then raise exception ''sem perguntas''; end if;', 'if q.id is null then raise exception ''sem perguntas''; end if;
  if v_formato = ''atual'' then v_formato := ''opcoes''; end if;');
    if n = d then raise exception 'fim da escolha não encontrado'; end if; d := n;
    -- nunca duas notícias seguidas do mesmo tema, para o desporto não tomar conta do Jornal
    n := replace(d, 'v.dia is not null,
        case when v.dia is null', 'v.dia is not null, v_formato = ''atual'' and p.tema = s.pergunta ->> ''tema'',
        case when v.dia is null');
    if n = d then raise exception 'ordem das perguntas não encontrada'; end if;
    execute n;
  end if;
  -- certo vale 200 e quem der a notícia primeiro leva 300
  select pg_get_functiondef('public.cr_fechar(text)'::regprocedure) into d;
  if d not like '%''jornal''%' then
    n := replace(d, 'when ''partida'' then 200', 'when ''partida'' then 200
          when ''jornal'' then case when v_k = 1 then 300 else 200 end');
    if n = d then raise exception 'pontos não encontrados'; end if;
    execute n;
  end if;
  select pg_get_functiondef('public.cr_ao_mudar()'::regprocedure) into d;
  if d not like '%''jornal''%' then
    n := replace(d, '''partida'', ''baile'', ''risca'')', '''partida'', ''baile'', ''risca'', ''jornal'')');
    if n = d then raise exception 'títulos não encontrados'; end if;
    execute n;
  end if;
end $do$;
