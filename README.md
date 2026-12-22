# Carrega!

Concurso de festa para jogar em casa: a TV mostra as perguntas e cada telemóvel é uma campainha. Passa-se numa noite de arraial, com o Galo de Barcelos como apresentador.

## Como jogar

1. Abre o jogo no ecrã grande e carrega em **Criar sala neste ecrã**.
2. Cada jogador lê o QR (ou escreve o código) no telemóvel, põe o nome, escolhe a cor e o som da campainha.
3. Quem entra primeiro fica com o **comando do jogo** no telemóvel: escolhe a duração, se quer minijogos, começa, avança e faz pausa. Pode passar o comando a outra pessoa. A TV tem os mesmos botões, para quem tiver rato.

Se alguém sair, ao fim de 20 segundos sem sinal do telemóvel aparece como «foi à bifana»: o jogo deixa de esperar por essa pessoa, a sardinha não lhe calha e o comando passa a outra. Ao voltar a abrir a página, no mesmo telemóvel e navegador, retoma tudo. Quem tem o comando pode tirar alguém da sala em **Jogadores**. Na TV a sala abre sozinha ao fim de 5 segundos.

## Rondas

- No palco: **Aquecimento**, **Campainha**, **Dedo Rápido**, **Carteirista**, **Sardinha a Escaldar**, **Rifa**, o **Baile** (excertos de 30 s do Deezer, pedidos pela função `carrega-musica`) e a **Final do Pau de Sebo**.
- Rondas doidas sorteadas por partida: **Partida**, **A Olho**, **Procissão**, **Risca e Rabisca**, **Diz que Diz**, **Desfolhada** e **Falta de Luz** (o Galo lê a pergunta em voz alta).
- Nas barracas, entre rondas: **Foguete**, **Corrida de Sacos**, **Não Acordes a Vizinha**, **Tiro ao Alvo**, **Conta as Sardinhas**, **Tocata** e **Roda da Sorte**.

## Extras

- **Perguntas da casa**: no lobby, o anfitrião escreve perguntas sobre o grupo (até 40); saem nas rondas de quatro opções.
- **Jogar à distância**: os telemóveis mostram também a pergunta, para quem joga por videochamada.
- **Voz do Galo** e **música do arraial** no ecrã principal (desligam-se no lobby).
- **Campainha física** com ESP32: ver `extras/esp32-campainha`.

## Justiça

Quem carregou primeiro é decidido pelo instante do toque em cada telemóvel, com os relógios acertados com o servidor, e não pela ordem de chegada. As respostas certas e os momentos secretos dos minijogos ficam só no servidor.

## Conteúdo

- 427 perguntas de quatro opções em 11 temas, 36 de números (A Olho), 20 de ordenar (Procissão), 78 músicas e 34 desenhos.

## Ilustrações

Todas as imagens estão em `img/` (WebP): 11 poses do Galo, 8 cabeçudos (cara e corpo inteiro), 15 emblemas das rondas, 5 cenários, objetos dos minijogos e da tocata, prémios da quermesse, logótipo e ícones.

## Técnica

- Página estática (HTML, CSS e JavaScript) no GitHub Pages.
- Supabase (projeto das outras apps), tabelas `cr_*`; o SQL está em `supabase/`, pela ordem dos números.
- Login anónimo, com sessão guardada numa chave própria para não interferir com as outras apps no mesmo endereço.
