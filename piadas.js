// Piadas do apresentador. Cada piada tem a deixa e o remate; no ecrã o remate só aparece na altura certa.
// A chave é também o nome da gravação em voz/. Sem gravação, a piada aparece só no balão.
export const PIADAS = [
  ['j-rifa', 'A minha avó diz que a sorte protege os audazes.', 'Joga na rifa há quarenta anos e só ganhou naperons.'],
  ['j-farturas', 'O médico mandou-me cortar nas farturas.', 'Agora corto-as ao meio e como as duas metades.'],
  ['j-dieta', 'Comecei uma dieta aqui no arraial.', 'Numa hora já perdi vinte euros.'],
  ['j-manjerico', 'O meu primo fala com o manjerico todos os dias.', 'Ontem perdeu a discussão.'],
  ['j-bifana', 'Perguntei se a bifana era fresca.', 'Disseram-me que sim, que tinha passado a noite ao relento.'],
  ['j-concertina', 'O meu vizinho toca concertina às três da manhã.', 'A minha sorte é que a essa hora ainda estou a tocar bombo.'],
  ['j-sacos', 'O meu tio entrou na corrida de sacos e ficou em segundo.', 'Em primeiro ficou o saco.'],
  ['j-fila', 'Estive uma hora na fila das farturas.', 'Quando cheguei à frente, era a casa de banho.'],
  ['j-galo', 'Convidei o galo de Barcelos para vir jogar.', 'Disse que não podia, que amanhã se levanta cedo.'],
  ['j-sardinha', 'Disse a sardinha ao pão: gosto tanto de ti!', 'E o pão: pudera, passas a vida em cima de mim.'],
  ['j-telemovel', 'Ofereci um telemóvel à minha avó.', 'Já me ligou três vezes a dizer que não sabe ligar.'],
  ['j-rancho', 'O rancho da minha terra é muito antigo.', 'A última vez que acertaram o passo, ainda havia rei.'],
  ['j-plastico', 'Tenho um manjerico há dois anos, sempre verdinho.', 'Ontem li a etiqueta. É de plástico.'],
  ['j-procissao', 'A procissão da minha terra é muito pequena.', 'O santo também leva uma vela.'],
  ['j-tombola', 'Saiu-me uma viagem na tômbola!', 'Da barraca até casa, a pé.'],
  ['j-exercicio', 'Este ano decidi fazer dez levantamentos por dia.', 'Todos de bifana.'],
];
// Segundo em que começa o remate, nas piadas já gravadas (sem isto, é calculado pelo tamanho do texto)
export const REMATE = {};
// Bocas para o que acabou de acontecer. As que têm nome levam antes o de quem se fala.
export const BOCAS = {
  'q-ning1': 'Nem uma certa! Vão mas é comer uma bifana.', 'q-ning2': 'Zero certas. Vou fingir que não vi.', 'q-ning3': 'Ninguém? Nem o manjerico acredita.',
  'q-todos1': 'Todos certos? Alguém andou a espreitar.', 'q-todos2': 'Toda a gente acertou. Até parecem inteligentes!',
  'q-grilos': 'Que silêncio. Até se ouvem os grilos.', 'q-dedo1': 'Dedo rápido, cabeça devagar!', 'q-dedo2': 'Carregou primeiro e pensou depois.',
  'q-queimou': 'Cheira a esturro, e não é da grelha!', 'q-tres': 'Três seguidas! Alguém lhe veja o telemóvel.',
  'q-ultimo1': 'O último lugar também é um lugar!', 'q-ultimo2': 'Está a guardar os pontos para o ano que vem.', 'q-ultimo3': 'Daí de baixo vê-se bem o arraial?',
  'q-frente1': 'Vai tão à frente que já nem cumprimenta a família.', 'q-frente2': 'Já anda a escolher o prémio.', 'q-empate': 'Empate lá em cima! Isto aquece mais do que a grelha.',
  'q-mj': 'Para a próxima, experimenta com os olhos abertos.',
};
