-- Procissão: duas perguntas tinham mais do que uma ordem possível (o mesmo país ou cidade organizou mais do que uma vez); a das moedas fica mais clara
update public.cr_perguntas set texto = 'Mundiais de futebol deste século, do mais antigo para o mais recente', opcoes = array['Coreia do Sul e Japão','Alemanha','Brasil','Catar']
  where formato = 'ordem' and texto = 'Países do Mundial, do mais antigo para o mais recente';
update public.cr_perguntas set texto = 'Jogos Olímpicos deste século, dos mais antigos para os mais recentes'
  where formato = 'ordem' and texto = 'Jogos Olímpicos, dos mais antigos para os mais recentes';
update public.cr_perguntas set texto = 'Da moeda mais pequena para a maior, em diâmetro'
  where formato = 'ordem' and texto = 'Da moeda mais pequena para a maior, em tamanho';
