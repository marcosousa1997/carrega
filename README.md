# Carrega!

Concurso de festa para jogar em casa: a TV mostra as perguntas e cada telemóvel é uma campainha. Passa-se numa noite de arraial, com o Galo de Barcelos como apresentador.

## Como jogar

1. Abre o jogo no ecrã grande e carrega em **Criar sala neste ecrã**.
2. Cada jogador lê o QR (ou escreve o código) no telemóvel, põe o nome e escolhe a cor.
3. O anfitrião escolhe a duração e carrega em **Começar**.

## Fase A (esta versão)

- Rondas **Aquecimento** (todos respondem) e **Campainha** (quem carregar primeiro responde).
- Quem carregou primeiro é decidido pelo instante do toque em cada telemóvel, com os relógios acertados com o servidor, e não pela ordem de chegada.
- 157 perguntas em 11 temas.

## Técnica

- Página estática (HTML, CSS e JavaScript) no GitHub Pages.
- Supabase (projeto das outras apps), tabelas `cr_*`; o SQL está em `supabase/`.
- Login anónimo, com sessão guardada numa chave própria para não interferir com as outras apps no mesmo endereço.
