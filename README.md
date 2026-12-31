# Carrega!

Concurso de festa para jogar em casa: a TV mostra as perguntas e cada telemóvel é uma campainha. Passa-se numa noite de arraial, com um apresentador de chapéu de palha e microfone e oito personagens da festa.

## Como jogar

1. Abre o jogo no ecrã grande e carrega em **Criar sala neste ecrã**.
2. Cada jogador lê o QR (ou escreve o código) no telemóvel, põe o nome, escolhe a personagem e o som da campainha.
3. Quem entra primeiro fica com o **comando do jogo** no telemóvel: escolhe a duração, se quer minijogos, começa, avança e faz pausa. Pode passar o comando a outra pessoa. A TV tem os mesmos botões, para quem tiver rato.

Se alguém sair, ao fim de 20 segundos sem sinal do telemóvel aparece como «foi à bifana»: o jogo deixa de esperar por essa pessoa, a sardinha não lhe calha e o comando passa a outra. Ao voltar a abrir a página, no mesmo telemóvel e navegador, retoma tudo. Quem tem o comando pode tirar alguém da sala em **Jogadores**. Na TV a sala abre sozinha ao fim de 5 segundos.

## Rondas

- No palco: **Aquecimento**, **Campainha**, **Dedo Rápido**, **Carteirista**, **Sardinha a Escaldar**, **Rifa**, o **Baile** (excertos de 30 s do Deezer, pedidos pela função `carrega-musica`) e a **Final do Pau de Sebo**.
- **Jornal do Ano**: o que aconteceu em 2026, em Portugal e no mundo (perguntas com `formato = 'atual'`, em `supabase/026_jornal_do_ano.sql`). Sai sempre na partida normal e na longa, e metade das vezes na curta. Certo vale 200; o primeiro a acertar leva 300.
- Fixas em todas as partidas: Aquecimento, Baile, Jornal (na curta só metade das vezes) e Final. As outras 12 (Campainha, Sardinha, Dedo Rápido, Carteirista, Rifa e as sete doidas) saem do mesmo sorteio, sem repetir: 4 na partida normal, 7 na longa e 1 ou 2 na curta. Com os minijogos desligados, entra mais uma sorteada, de 3 perguntas, no lugar de cada um (11, 16 e 7 rondas).
- Rondas doidas sorteadas por partida: **Partida**, **A Olho**, **Procissão**, **Risca e Rabisca**, **Diz que Diz**, **Desfolhada** e **Falta de Luz** (só se lê o que a luz da vela apanha).
- Nas barracas, um minijogo a cada duas rondas (2 na partida curta, 3 na normal e 5 na longa): **Carrinhos de Choque**, **Estrado a Cair**, **Cinco na Grelha** e **Corta ao Meio**. (Foguete na Mão, Salto à Fogueira e Malha saíram do sorteio; o código continua em `mj/`.) O primeiro ganha 500 pontos e o último zero.

## Extras

- **Perguntas da casa**: no lobby, o anfitrião escreve perguntas sobre o grupo (até 40); saem nas rondas de quatro opções.
- **Piadas** (`piadas.js`): o apresentador conta uma piada no fim das rondas ímpares, no lobby e na pausa, e mete-se com quem vai à frente, atrás, falha depressa demais ou acerta três seguidas. Cada piada só volta depois de todas terem sido contadas. Sem gravação em `voz/`, aparecem só no balão. Desligam-se no lobby.
- **Jogar à distância**: os telemóveis mostram também a pergunta, para quem joga por videochamada.
- **Voz do apresentador** e **música do arraial** no ecrã principal (desligam-se no lobby).
- **Campainha física** com ESP32: ver `extras/esp32-campainha`.

## Justiça

Quem carregou primeiro é decidido pelo instante do toque em cada telemóvel, com os relógios acertados com o servidor, e não pela ordem de chegada. As respostas certas ficam só no servidor. Nos minijogos, a TV recua até ao instante em que cada um tocou, para a rede não decidir quem ganha.

## Terminar e sair

- O ✕ no fundo do telemóvel abre as saídas: qualquer pessoa pode sair da sala; quem tem o comando pode também acabar já com pódio ou voltar ao início. Na TV, as mesmas opções aparecem na pausa.
- Se a TV se desligar a meio, o telemóvel avisa em vez de ficar preso no «Tempo esgotado».

## Ritmo das rondas

- Cada ronda e cada barraca começa com a explicação em três passos (ou com o exemplo do minijogo) e espera que quem tem o comando carregue em **Começar**, na TV ou no telemóvel. Se ninguém carregar, começa sozinha ao fim de 30 segundos. Qualquer pessoa pode pedir **Repetir**.
- No fim de cada ronda o resultado também espera por **Próxima ronda**, no máximo 30 segundos. Dentro da ronda, as perguntas seguem sozinhas.
- No Pau de Sebo quem acerta sobe sempre: 10 metros o mais rápido, 5 metros os outros. Quem erra ou não responde cai 25 metros.

## Dificuldade das perguntas

No lobby escolhe-se Fáceis, Normais ou Difíceis (`cr_salas.nivel`). Só muda as perguntas que saem: `cr_nivel` diz o nível pretendido e `cr_proxima` escolhe a mais próxima que ninguém na sala viu. As músicas e os desenhos são quase todos fáceis e pouco mudam.

## Voz do apresentador

- São 250 falas gravadas (os prémios sem gravação levam só as palmas) (`voz/*.mp3`, com as durações em `voz/lista.json`), feitas em elevenlabs.io com a voz Carlos - Radio Narrator. Só a TV fala. `voz.js` põe-nas em fila e encadeia-as; `vozTick()` e `vozFim()` em `app.js` escolhem o que dizer.
- Quem tem o nome gravado é chamado pelo nome; os outros, e quem soa igual a outra pessoa na sala, pela personagem.

## Prémios

- A entrega é na TV, num palco com cortina: as consolações vêm primeiro, à frente da cortina fechada, do último ao 4.º lugar. A cortina abre para o 3.º e o 2.º, volta a fechar com rufo e foco, e abre com quem ganhou. Cada prémio do pódio aparece primeiro em grande e depois voa para junto de quem o ganhou. Cada telemóvel só mostra o prémio quando a TV o anuncia.
- Há três escalões, um por cada lugar do pódio, cada um com seis prémios normais e alguns raros (`cr_premiar`, em `supabase/022_premios_raros.sql`). Os raros saem em 1 de cada 5 vezes (`c_raro`):
  - 1.º: faqueiro, presunto, televisão, bicicleta, cabaz de enchidos, leitão; raros: viagem à Madeira, viagem aos Açores, 500 € no comércio local, trator.
  - 2.º: galo de louça, garrafão, ventoinha, panela, rádio, manta alentejana; raros: jantar de marisco para dois, fim de semana nas termas.
  - 3.º: porco de peluche, peixinho, manjerico, chinelos, chapéu de palha, pão de ló de Ovar; raros: peluche gigante, bifanas para um ano inteiro.
- Um prémio raro tem entrega própria: selo "Grande prémio!", raios a rodar e fogo de artifício (`RAROS` em `app.js`).
- Cada TV guarda os prémios das últimas quatro partidas e dá primeiro os que não saem há mais tempo.
- Do 4.º lugar para baixo há um prémio de consolação, diferente para cada pessoa (dez possíveis).
- O apresentador entrega até dois títulos especiais, tirados do que aconteceu mesmo na partida: dedo mais rápido, maior azar, minijogos, mãos queimadas, mão mais leve e maior reviravolta. Vão de preferência para quem ficou fora do pódio.

## Conteúdo

- 1047 perguntas: 772 de quatro opções em 11 temas, 68 de números (A Olho), 52 de ordenar (Procissão), 121 músicas e 34 desenhos. Cada uma tem um nível: 1 fácil, 2 média, 3 difícil.
- A dificuldade sobe do aquecimento até ao Pau de Sebo. O jogo guarda o que a TV e cada telemóvel já viram e só repete quando esgotar as perguntas novas; perguntas com o mesmo facto não saem na mesma partida.
- As músicas só tocam se o título e o artista do excerto baterem certo; as que falham ficam de fora 60 dias.

## Ilustrações

Todas as imagens estão em `img/` (WebP): o apresentador (`ap-*`) e 8 personagens (`cab-{cor}`, com cara e corpo inteiro), cada um em cinco expressões (normal, feliz, triste, surpresa e vitória), 15 emblemas das rondas, 5 cenários, petiscos e objetos das barracas, prémios da quermesse, logótipo e ícones.

A cara muda com o que acontece: quem acerta festeja, quem erra desanima, quem é roubado ou fica com a sardinha espanta-se (`humorDe` em `app.js`).

## Minijogos em 3D

- A TV corre o jogo (`mj/regras.js`) e desenha-o em 3D com three.js (`mj/cena3d.js`). O desenho usa os pontos reais do ecrã (numa TV Android a página diz ter 960×540, mas o ecrã tem 1920×1080). Se o ecrã for lento, baixa a nitidez aos poucos (900, 720 e 600 linhas) e só depois passa sozinho à versão simples (`mj/cena2d.js`); a nitidez que a TV aguentou fica guardada nela. No lobby há um botão para ligar ou desligar o 3D.
- `?3d` no endereço obriga a ficar em 3D.
- No telemóvel cada minijogo tem o seu comando (`mj/comando.js`): pedal, manípulo, botão, faca, foguete, fisga. As peças foram modeladas em 3D e estão em `img/` já como imagens, uma por cor. Durante a explicação dá para experimentar sem contar.
- Os adereços são imagens modeladas em 3D (`mj/ad/`: chamas em 8 momentos, lenha, petiscos do Corta ao Meio na forma exata do corte, pino e fogo de artifício) e pinturas feitas no momento (`mj/pinturas.js`: madeira, terra, calçada, panos, brasas, pratos, discos com a cara de cada jogador). A cena 3D, a versão simples e os telemóveis usam os mesmos.
- As personagens são os mesmos desenhos da TV com volume: `mj/pers/{cor}.webp` junta as cinco expressões, três figuras de costas e duas de perfil, e `mj/pers/relevo.bin` diz quanto cada ponto sai do papel. `mj/personagens.js` vira-as para onde vão (o lado esquerdo é o direito ao espelho) e dobra-as para andar, saltar, festejar e cair (cerca de 1500 triângulos cada).
- Cada telemóvel fala com a TV por um canal de mensagens em direto (Supabase Realtime Broadcast). Se esse canal falhar, os toques seguem pela base de dados.

## Técnica

- Página estática (HTML, CSS e JavaScript) no GitHub Pages.
- Supabase (projeto das outras apps), tabelas `cr_*`; o SQL está em `supabase/`, pela ordem dos números.
- Login anónimo, com sessão guardada numa chave própria para não interferir com as outras apps no mesmo endereço.
