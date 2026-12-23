-- O apresentador passou a ser uma pessoa: o texto dos desenhos deixa de falar do Galo
update cr_perguntas set texto = 'O que é que o apresentador está a desenhar?' where texto = 'O que é que o Galo está a desenhar?';
