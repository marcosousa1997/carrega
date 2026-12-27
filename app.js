import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { DESENHOS } from './desenhos.js?v=4';
import * as voz from './voz.js?v=42';
import { PIADAS, REMATE, BOCAS } from './piadas.js?v=42';
import { dedo, htmlComando, ligar, cortou, preparar as prepararComando } from './mj/comando.js?v=42';

const VERSAO = 42;
// Unidade de tamanho da TV: 1% da largura num ecrã 16:9, ou menos se a altura não chegar
// (os navegadores das TVs mostram muitas vezes uma barra de endereço). Assim nada fica cortado.
const medirEcra = () => document.documentElement.style.setProperty('--u', `${Math.min(innerWidth / 100, innerHeight / 56.25).toFixed(3)}px`);
medirEcra();
addEventListener('resize', medirEcra);
// TV ou computador? (na TV nem sempre dá para carregar em botões, por isso a sala abre sozinha)
const UA_TV = /\bTV\b|SmartTV|SMART-TV|GoogleTV|Android TV|AppleTV|Tizen|Web0S|webOS|NetCast|BRAVIA|\bAFT[A-Z0-9]|CrKey|VIDAA|Hisense|Viera|HbbTV/i.test(navigator.userAgent);
function pareceTV() {
  const w = innerWidth; const h = innerHeight;
  if (w <= h) return false;
  if (UA_TV || !(navigator.maxTouchPoints > 0)) return true;
  return w >= 900 && Math.abs(w / h - 16 / 9) < 0.03; // navegadores de TV que se fazem passar por tablets
}
const SUPABASE_URL = 'https://vafkqanziaqbytapmzni.supabase.co';
const SUPABASE_KEY = 'sb_publishable_VMVdWNbA3A7_9QAr91B-gA_KS9cRsbk';
// Chave própria: o mesmo endereço do GitHub Pages serve as outras apps, e não queremos pisar a sessão delas.
const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storageKey: 'carrega.auth', persistSession: true, autoRefreshToken: true,
    // Em alguns navegadores de TV o trinco entre separadores nunca abre e tudo fica à espera
    ...(pareceTV() ? { lock: (_nome, _limite, fn) => fn() } : {}),
  },
});

const app = document.getElementById('app');
const CORES = ['#6FA8FF', '#FF9F4A', '#5ED39A', '#FF7EB6', '#B79CFF', '#FFD45A', '#4FD1D9', '#FF6B5E'];
const OPCORES = ['#6FA8FF', '#FF9F4A', '#5ED39A', '#FF7EB6'];
const LETRAS = ['A', 'B', 'C', 'D'];
const TIPOS = {
  aquecimento: { nome: 'Aquecimento', regra: 'Todos respondem com os botões coloridos. Cada resposta certa vale 100 pontos.' },
  campainha: { nome: 'Campainha', regra: 'Quem carregar primeiro responde. Certo vale 200; errado tira 100 e ficas de fora dessa pergunta.' },
  dedo_rapido: { nome: 'Dedo Rápido', regra: 'Todos respondem, mas a pressa conta: os certos ganham 500, 400, 300… pela ordem.' },
  diz_que_diz: { nome: 'Diz que Diz', regra: 'As respostas aparecem primeiro e a pergunta vai saindo palavra a palavra. Quem arrisca cedo leva até 500; errar tira 100.' },
  desfolhada: { nome: 'Desfolhada', regra: 'As opções erradas vão caindo. Com 4 opções vale 400, com 3 vale 250 e com 2 vale 100. Errar tira 100.' },
  falta_de_luz: { nome: 'Falta de Luz', regra: 'Faltou a luz no arraial! A pergunta só se lê à luz da vela. Certo vale 200.' },
  carteirista: { nome: 'Carteirista', regra: 'Todos respondem. Quem acertar mais depressa rouba 200 pontos a quem quiser.' },
  sardinha: { nome: 'Sardinha a Escaldar', curto: 'Sardinha', regra: 'A sardinha anda de mão em mão: quem a tem responde e, se acertar, atira-a a quem quiser. Queima a uma hora secreta e custa 300 pontos a quem a tiver.' },
  rifa: { nome: 'Rifa', regra: 'Primeiro só se vê o tema. Comprem rifas com os vossos pontos e depois respondam: acertar dá o que jogaram, errar tira.' },
  partida: { nome: 'Partida', regra: 'Certo vale 200. Quem acertar mais depressa prega uma partida a alguém na pergunta seguinte: troca-lhe os botões ou tapa-lhe uma opção.' },
  a_olho: { nome: 'A Olho', regra: 'Perguntas de números. Escrevam um palpite: os três mais perto ganham 300, 200 e 100, e quem acertar em cheio leva 500.' },
  procissao: { nome: 'Procissão', regra: 'Ponham as 4 coisas pela ordem certa, tocando-lhes por ordem no telemóvel. Os certos ganham 500, 400, 300… pela rapidez.' },
  baile: { nome: 'Baile', regra: 'A banda do palco toca um bocadinho de uma música. Quem a reconhecer carrega e escolhe qual é. Certo vale 200; errado tira 100.' },
  risca: { nome: 'Risca e Rabisca', curto: 'Rabisca', regra: 'O apresentador vai desenhando traço a traço. Quem adivinhar carrega e escolhe o que é. Certo vale 200; errado tira 100.' },
  pau_de_sebo: { nome: 'Final do Pau de Sebo', curto: 'Pau de Sebo', regra: 'Os pontos viram altura no mastro. Quem acerta sobe, e o mais rápido sobe mais. Quem erra escorrega 25 metros e quem cai sai. Ganha quem ficar mais alto!' },
};
// O que se explica no início de cada ronda, em três passos
const PASSOS = {
  aquecimento: ['Lê a pergunta na TV.', 'Toca na cor da tua resposta no telemóvel.', 'Cada certa vale 100 pontos. Errar não tira nada.'],
  campainha: ['Quem souber carrega primeiro na campainha.', 'Só essa pessoa responde, em 4 segundos.', 'Certo dá 200. Errado tira 100 e ficas de fora dessa pergunta.'],
  dedo_rapido: ['Todos respondem no telemóvel.', 'A pressa conta: o primeiro certo ganha 500, o segundo 400, o terceiro 300…', 'Errar não tira nada.'],
  diz_que_diz: ['Primeiro vês as respostas. A pergunta sai palavra a palavra.', 'Responde assim que perceberes qual é.', 'Quanto mais cedo, mais vale: até 500. Errar tira 100.'],
  desfolhada: ['Lê a pergunta e as quatro opções.', 'As opções erradas vão caindo com o tempo.', 'Com 4 opções vale 400, com 3 vale 250 e com 2 vale 100. Errar tira 100.'],
  falta_de_luz: ['Faltou a luz no arraial!', 'A pergunta só se lê à luz da vela, que anda de um lado para o outro.', 'Responde no telemóvel. Certo vale 200.'],
  carteirista: ['Todos respondem no telemóvel.', 'Cada certa vale 100 pontos.', 'Quem acertar mais depressa rouba 200 pontos a quem quiser.'],
  sardinha: ['Só responde quem tem a sardinha na mão.', 'Se acertar, ganha 100 e atira-a a outra pessoa.', 'A sardinha queima a uma hora secreta. Quem a tiver perde 300.'],
  rifa: ['Primeiro só vês o tema da pergunta.', 'Aposta os pontos que quiseres.', 'Se acertares, ganhas o que apostaste. Se errares, perdes.'],
  partida: ['Todos respondem. Certo vale 200.', 'Quem acertar mais depressa prega uma partida a alguém.', 'Na pergunta seguinte, a vítima fica com os botões trocados ou uma opção tapada.'],
  a_olho: ['A resposta é um número. Escreve o teu palpite.', 'Os três mais perto ganham 300, 200 e 100.', 'Quem acertar em cheio leva 500.'],
  procissao: ['Aparecem quatro coisas fora de ordem.', 'Toca-lhes no telemóvel pela ordem certa.', 'O primeiro a acertar ganha 500, o segundo 400, o terceiro 300…'],
  baile: ['A TV toca um bocadinho de uma música.', 'Quem a reconhecer carrega na campainha e escolhe qual é, em 4 segundos.', 'Certo dá 200. Errado tira 100.'],
  risca: ['O apresentador vai desenhando traço a traço.', 'Quem adivinhar carrega na campainha e escolhe o que é, em 4 segundos.', 'Certo dá 200. Errado tira 100.'],
  pau_de_sebo: ['Os pontos passaram a metros no mastro. Ganha quem ficar mais alto!', 'Quem acerta sobe: 10 metros o mais rápido, 5 metros os outros.', 'Quem erra ou não responde cai 25 metros. No chão, sais.'],
};
const PREMIO = {
  // 1.º lugar
  faqueiro: 'um faqueiro', presunto: 'um presunto', televisao: 'uma televisão das antigas', bicicleta: 'uma bicicleta', cabaz: 'um cabaz de enchidos', leitao: 'um leitão assado',
  madeira: 'uma viagem à Madeira', acores: 'uma viagem aos Açores', quinhentos: '500\u00a0€ no comércio local', trator: 'um trator',
  // 2.º lugar
  galo: 'um galo de louça', garrafao: 'um garrafão de tinto', ventoinha: 'uma ventoinha', panela: 'uma panela de pressão', radio: 'um rádio a pilhas', manta: 'uma manta alentejana',
  marisco: 'um jantar de marisco para dois', termas: 'um fim de semana nas termas',
  // 3.º lugar
  porco: 'um porco de peluche', peixinho: 'um peixinho dourado', manjerico: 'um manjerico com quadra', chinelos: 'uns chinelos de quarto', chapeu: 'um chapéu de palha', 'pao-de-lo': 'um pão de ló de Ovar',
  peluche: 'um peluche gigante', bifanas: 'bifanas para um ano inteiro',
  // do 4.º para baixo
  'rifa-branca': 'uma rifa em branco', guardanapo: 'um guardanapo da bifana', 'sardinha-queimada': 'uma sardinha queimada', 'balao-furado': 'um balão furado', 'copo-vazio': 'um copo vazio',
  meia: 'uma meia sem par', pilha: 'uma pilha gasta', 'guarda-chuva': 'um guarda-chuva partido', caroco: 'um caroço de azeitona', vale: 'um vale fora de prazo',
};
// Os raros saem em 1 de cada 5 vezes (cr_premiar) e têm entrega especial
const RAROS = new Set(['madeira', 'acores', 'quinhentos', 'trator', 'marisco', 'termas', 'peluche', 'bifanas']);
const CONSOLO = {
  'rifa-branca': (n) => `Rifa em branco para ${n}. Foi mesmo quase!`, guardanapo: (n) => `A bifana já lá vai. ${n} fica com o guardanapo!`,
  'sardinha-queimada': (n) => `Sardinha bem passada para ${n}. Bem passada demais!`, 'balao-furado': (n) => `Este balão já não sobe, ${n}. Nem com jeitinho!`,
  'copo-vazio': (n) => `Um copo vazio para ${n}. Alguém bebeu primeiro!`,
  meia: (n) => `Uma meia sem par para ${n}. A outra ficou na máquina!`, pilha: (n) => `Uma pilha gasta para ${n}. Nem para o comando dá!`,
  'guarda-chuva': (n) => `Um guarda-chuva partido para ${n}. Só serve se não chover!`, caroco: (n) => `Um caroço de azeitona para ${n}. A azeitona estava ótima!`,
  vale: (n) => `Um vale de desconto para ${n}. Acabou ontem!`,
};
// Títulos especiais: v é o valor que o servidor guardou; f fala da pessoa (TV), eu fala com ela (telemóvel)
const vezes = (v) => (Number(v) === 1 ? 'uma vez' : `${v} vezes`);
const TITULOS = {
  rapido: { nome: 'Dedo mais rápido', f: (n, v) => `${n} acertou em ${v} segundos. Esse dedo tem motor!`, eu: (v) => `Acertaste em ${v} s` },
  azarado: { nome: 'Maior azar da noite', f: (n, v) => `${n} deixou ${v} pontos pelo caminho. Um abraço, que bem precisa!`, eu: (v) => `Perdeste ${v} pontos pelo caminho` },
  minijogos: { nome: 'Reinado dos minijogos', f: (n, v) => `${n} fez ${v} pontos só nos minijogos. Perguntas para quê?`, eu: (v) => `${v} pontos só em minijogos` },
  queimado: { nome: 'Mãos queimadas', f: (n, v) => `A sardinha rebentou ${vezes(v)} nas mãos de ${n}. Alguém traga gelo!`, eu: (v) => `A sardinha rebentou-te nas mãos ${vezes(v)}` },
  ladrao: { nome: 'Mão mais leve', f: (n, v) => `${n} foi ao bolso dos outros ${vezes(v)}. Guardem as carteiras!`, eu: (v) => `Foste ao bolso dos outros ${vezes(v)}` },
  reviravolta: { nome: 'Maior reviravolta', f: (n, v) => { const [a, b] = String(v).split('|'); return `${n} esteve em ${a}.º e acabou em ${b}.º. Nunca se deita foguetes antes da festa!`; }, eu: (v) => { const [a, b] = String(v).split('|'); return `De ${a}.º para ${b}.º`; } },
};
const premioDe = (i) => { const p = sala?.estado?.premios?.[i]; return PREMIO[p] ? p : ['faqueiro', 'galo', 'porco'][i]; };
const raro = (i) => RAROS.has(premioDe(i));
const consoloDe = (id) => { const c = sala?.estado?.consolo?.[id]; return PREMIO[c] ? c : null; };
const titulosFim = () => (sala?.fase === 'fim' && sala.estado?.titulos || []).filter((x) => TITULOS[x.t] && jogadores.some((j) => j.id === x.id));

const params = new URLSearchParams(location.search);
let modo = params.has('tv') ? 'tv' : params.has('sala') ? 'jogador' : 'inicio';
let code = (params.get('tv') || params.get('sala') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

let eu = null;
let sala = null;
let jogadores = [];
let offset = 0;
let canal = null;
const local = { seq: -1, escolha: null, toquei: false, ordem: [], modoPartida: null, resultadoSeq: -1, resultadoDesde: 0, ocupado: false, erro: '', corEscolhida: null, timer: null };

const agora = () => Date.now() + offset;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const souHost = () => sala && eu && sala.host === eu;
const souChefe = () => !!(sala && eu && sala.chefe && sala.chefe === eu);
const temComando = () => !!sala && 'pausa' in sala; // salas criadas antes do comando no telemóvel não têm estes campos
const nomeDe = (id) => jogadores.find((j) => j.id === id)?.nome || 'Alguém';
const eus = () => jogadores.find((j) => j.id === eu);
// Início de ronda: a explicação fica até quem tem o comando mandar começar, no máximo 30 s (cr_pronto, cr_repetir)
const CONTAGEM_MS = 3300;
const aExplicar = () => !!sala?.estado?.espera && ['pergunta', 'minijogo'].includes(sala.fase) && agora() < sala.abre_em - CONTAGEM_MS + 100;
// Fim de ronda: o resultado fica até quem tem o comando mandar seguir, no máximo 30 s
const FIM_RONDA_MS = 30000;
function fimDeRonda() {
  if (sala?.fase !== 'resultado') return false;
  const e = sala.estado || {}; const n = sala.plano?.[sala.ronda]?.n || 99;
  if (e.tipo === 'minijogo') return true;
  if (e.tipo === 'sardinha') return !!e.queimou || (!porEscolher(e) && sala.pergunta_n >= n);
  if (e.tipo === 'pau_de_sebo' && jogadores.length > 1 && jogadores.filter((j) => j.altura > 0).length <= 1) return true;
  return sala.pergunta_n >= n;
}
const fimDoJogo = () => fimDeRonda() && sala.estado?.tipo === 'pau_de_sebo';
const nomeChefe = () => { const c = jogadores.find((j) => j.id === sala?.chefe); return c && !c.ausente ? c.nome : ''; };
const segundosEspera = () => Math.max(0, Math.ceil((aExplicar() ? sala.abre_em - CONTAGEM_MS - agora() : FIM_RONDA_MS - (local.resultadoSeq === sala?.seq ? Date.now() - local.resultadoDesde : 0)) / 1000));
// O que falta fazer para a ronda começar, na TV e no telemóvel
function esperaTV(solta = false) {
  const quem = nomeChefe();
  return `<div class="espera-cmd ${solta ? 'solta' : ''}">${solta ? '' : '<span class="anel"><b id="espera-seg"></b></span>'}<span class="espera-txt">${quem ? `<b>${esc(quem)}</b> começa a ronda no telemóvel` : 'A ronda começa já a seguir'}</span>
    <span class="espera-bts"><button class="botao-tv" data-acao="pronto">Começar</button><button class="botao-tv discreto" data-acao="repetir-regras">Repetir</button></span></div>`;
}
// Nos minijogos o comando ocupa o ecrã todo: a espera fica numa tira em cima
function esperaMini() {
  const quem = nomeChefe(); const seg = '<b id="espera-seg"></b>';
  return `<div class="mini-cmd">${souChefe() ? '' : `<span>${quem ? `${esc(quem)} começa` : 'Começa já'} · ${seg} s</span>`}<button data-acao="repetir-regras">Repetir</button>${souChefe() ? `<button class="forte" data-acao="pronto">Começar · ${seg}</button>` : ''}</div>`;
}
function esperaTel() {
  if (souChefe()) return `<div class="comando"><button class="botao secundario" data-acao="repetir-regras">Repetir</button><button class="botao" data-acao="pronto">Começar</button></div><p class="espera-nota">Começa sozinha daqui a <b id="espera-seg"></b> s</p>`;
  const quem = nomeChefe();
  return `<p class="espera-nota">${quem ? `A ronda começa quando ${esc(quem)} quiser` : 'A ronda começa já a seguir'}, no máximo daqui a <b id="espera-seg"></b> s</p><button class="ligacao" data-acao="repetir-regras">Repetir instruções na TV</button>`;
}
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

// ---------- Desenhos ----------
function bandeiras() {
  const cores = ['#FF6B5E', '#FFD45A', '#5ED39A', '#6FA8FF'];
  let p = '';
  for (let i = 0; i < 25; i++) {
    const x = 10 + i * 40;
    const y = 22 + Math.round(10 * Math.sin((i / 24) * Math.PI));
    p += `<path class="bf" style="--d:${(i % 7) * -0.4}s" d="M${x} ${y}l20 1-9 18z" fill="${cores[i % 4]}"/>`;
  }
  let l = '';
  for (let i = 0; i < 13; i++) {
    const x = 20 + i * 80;
    l += `<circle class="lz" style="--d:${(i % 5) * -0.6}s" cx="${x}" cy="${8 + Math.round(8 * Math.sin((i / 12) * Math.PI))}" r="5" fill="#FFD45A"/>`;
  }
  return `<svg class="bandeiras" viewBox="0 0 1000 52" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
    <path d="M0 6Q500 26 1000 6" fill="none" stroke="#4A4590" stroke-width="2"/>
    <path d="M0 22Q500 42 1000 22" fill="none" stroke="#4A4590" stroke-width="2"/>${l}${p}</svg>`;
}

// As personagens: cada cor do jogo tem a sua, com cinco expressões
const CABS = { '#6FA8FF': 'azul', '#FF9F4A': 'laranja', '#5ED39A': 'verde', '#FF7EB6': 'rosa', '#B79CFF': 'lilas', '#FFD45A': 'amarelo', '#4FD1D9': 'turquesa', '#FF6B5E': 'vermelho' };
const NOME_CAB = { azul: 'O Sardinheiro', laranja: 'O Concertinista', verde: 'O Miúdo', rosa: 'A Moça do Laço', lilas: 'A Avó', amarelo: 'O Rei da Bifana', turquesa: 'O Avô', vermelho: 'A Minhota' };
const cabDe = (cor) => CABS[String(cor || '').toUpperCase()];
const medida = (v) => (typeof v === 'number' ? v + 'px' : v);
// pose: '' (normal), 'feliz', 'triste', 'surpresa' ou 'vitoria'
function figura(cor, alt = 64, cls = '', pose = '') {
  const n = cabDe(cor);
  return n ? `<img class="cab-corpo ${cls}" src="img/cab-${n}${pose ? '-' + pose : ''}.webp" alt="" draggable="false" style="height:${medida(alt)}">` : avatar(cor, alt);
}
// A cara de cada um conforme o que acabou de lhe acontecer
function humorDe(id) {
  const e = sala?.estado || {};
  if (sala?.fase === 'pergunta') return e.tipo === 'sardinha' && e.portador === id && agora() >= sala.abre_em ? 'surpresa' : (e.bloqueados || []).includes(id) ? 'triste' : '';
  if (sala?.fase !== 'resultado') return '';
  if (e.tipo === 'sardinha') {
    if (e.queimou) return e.queimou === id ? 'triste' : '';
    if (e.passado_a === id) return 'surpresa';
    return e.portador === id ? (e.acertou ? 'feliz' : 'triste') : '';
  }
  if (e.roubo?.de === id || e.pregou?.vitima === id) return 'surpresa';
  const alt = e.alturas?.[id]; if (alt != null) return alt >= 10 ? 'vitoria' : alt > 0 ? 'feliz' : 'triste';
  const ganhos = Object.values(e.ganhos || {}); const g = (e.ganhos || {})[id] || 0;
  if (g > 0) return g === Math.max(...ganhos) && ganhos.filter((v) => v === g).length === 1 ? 'vitoria' : 'feliz';
  if (g === 0 && (e.vencedor === id || (e.acertaram || []).includes(id))) return 'feliz';
  if (e.tipo === 'minijogo') return (e.mj_res || []).some((r) => r.id === id) ? 'triste' : '';
  return g < 0 || (e.bloqueados || []).includes(id) || !e.vencedor ? 'triste' : '';
}
// Emblemas das rondas (os que ainda não existem não aparecem)
const EMBLEMAS = new Set(Object.keys(TIPOS));
const emblema = (tipo, cls = '') => EMBLEMAS.has(tipo) ? `<img class="emblema ${cls}" src="img/ronda-${tipo.replace(/_/g, '-')}.webp" alt="" draggable="false">` : '';
// Troca a expressão de uma figura que já está no ecrã
function mudaPose(im, pose) {
  if (!im) return; const src = im.getAttribute('src').replace(/(cab-[a-z]+)(-[a-z]+)?\.webp/, `$1${pose ? '-' + pose : ''}.webp`);
  if (im.getAttribute('src') !== src) im.setAttribute('src', src);
}
// No lobby cada um festeja quando chega e, de vez em quando, volta a animar-se
function animaLobby() {
  const chegou = (local.chegou ||= {}); const agr = Date.now();
  document.querySelectorAll('.vaga.cheia').forEach((v, i) => {
    const idade = agr - (chegou[v.dataset.jid] ||= agr); const k = (agr / 1000 + i * 2.7) % 13;
    mudaPose(v.querySelector('.cab-corpo'), v.classList.contains('fora') ? '' : idade < 2600 ? 'vitoria' : k < 1.5 ? 'feliz' : k > 6.5 && k < 7.8 ? 'vitoria' : '');
  });
}
// Campainha de concurso: cúpula na cor do jogador, aro escuro e base amarela
function campainha(txt, sub, cor, { tag = 'button', attrs = '', estado = '' } = {}) {
  return `<${tag} class="campainha ${estado}" style="--img:url(img/botao-${cabDe(cor) || 'azul'}.webp);--k:${Math.min(0.155, 0.82 / txt.length).toFixed(3)}" ${attrs}><span class="cp-luz" aria-hidden="true"></span>
    <span class="cp-txt">${txt}</span>${sub ? `<small class="cp-sub">${sub}</small>` : ''}</${tag}>`;
}
function avatar(cor, tam = 48, pose = '') {
  const n = cabDe(cor);
  const m = medida(tam);
  if (n) return `<span class="av av-img" style="width:${m};height:${m};background:${esc(cor)}"><img src="img/cab-${n}-cara${pose ? '-' + (pose === 'vitoria' ? 'feliz' : pose) : ''}.webp" alt="" draggable="false"></span>`;
  return `<span class="av" style="width:${m};height:${m};background:${esc(cor)}">
  <svg width="95%" height="95%" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="28" r="15" fill="#F4D3B0" stroke="#16133A" stroke-width="2"/>
    <path d="M9 26c0-11 7-17 15-17s15 6 15 17c-4-5-9-7-15-7s-11 2-15 7z" fill="#16133A"/>
    <circle cx="18.5" cy="28" r="1.8" fill="#16133A"/><circle cx="29.5" cy="28" r="1.8" fill="#16133A"/>
    <path d="M24 29q3 4-1 6" fill="none" stroke="#16133A" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M18 37q6 4 12 0" fill="none" stroke="#16133A" stroke-width="1.8" stroke-linecap="round"/></svg></span>`;
}

// O apresentador: a expressão acompanha o momento do jogo
['normal', 'feliz', 'triste', 'surpresa', 'vitoria'].forEach((p) => { const im = new Image(); im.src = `img/ap-${p}.webp`; });
// As expressões de quem está em jogo ficam logo prontas, para a cara mudar sem piscar
const jaVeio = new Set();
function prepararGente(lista) {
  for (const j of lista) {
    const n = cabDe(j?.cor); if (!n || jaVeio.has(n)) continue; jaVeio.add(n);
    for (const p of ['', '-feliz', '-triste', '-surpresa', '-vitoria']) for (const f of p === '-vitoria' ? [''] : ['', '-cara']) { const im = new Image(); im.src = `img/cab-${n}${f}${p}.webp`; }
  }
}
// A TV vai buscar a cortina logo no lobby, para estar pronta na entrega dos prémios
function prepararCortina() {
  if (local.cortina) return;
  local.cortina = ['cortina', 'cortina-sanefa', 'cortina-boca', 'foco', 'podio'].map((n) => { const im = new Image(); im.src = `img/${n}.webp`; return im; });
}
function poseApres() {
  if (modo === 'tv' && cena.txt && !sala?.pausa && sala?.fase !== 'fim') return 'feliz';
  if (!sala || sala.fase === 'espera') return 'normal';
  const e = sala.estado || {};
  const t = agora();
  if (sala.fase === 'fim') return 'vitoria';
  if (sala.fase === 'resultado') {
    if (e.tipo === 'minijogo') return (e.mj_res || []).some((r) => r.pts > 0) ? 'vitoria' : 'surpresa';
    if (e.tipo === 'sardinha') return e.queimou ? 'surpresa' : e.acertou ? 'feliz' : 'triste';
    if ((e.acertaram || []).length > 1 && e.acertaram.length === jogadores.length) return 'vitoria';
    const acertou = e.vencedor || Object.values(e.ganhos || {}).some((v) => v > 0) || Object.values(e.alturas || {}).some((v) => v > 0);
    return acertou ? 'feliz' : 'triste';
  }
  if (t < sala.abre_em) return 'normal';
  if (e.tipo === 'falta_de_luz') return 'surpresa';
  if (e.tipo === 'baile' && !e.respondente) return 'feliz';
  if (e.ultimo_erro && !e.respondente) return 'surpresa';
  return 'normal';
}
const apres = (pose = poseApres()) => `<img class="apres-img" src="img/ap-${pose}.webp" data-pose="${pose}" alt="Apresentador" draggable="false">`;

function qrSvg(texto) {
  try {
    const qr = window.qrcode(0, 'M');
    qr.addData(texto);
    qr.make();
    return qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  } catch {
    return '';
  }
}

// ---------- Ligação ----------
async function sessao() {
  let { data: { session } } = await sb.auth.getSession();
  if (!session) {
    const { data, error } = await sb.auth.signInAnonymously();
    if (error) throw error;
    session = data.session;
  }
  eu = session.user.id;
}

async function sincronizar() {
  let melhor = null;
  for (let i = 0; i < 8; i++) {
    const t0 = Date.now();
    const { data, error } = await sb.rpc('cr_agora');
    const t1 = Date.now();
    if (error || data == null) continue;
    const rtt = t1 - t0;
    if (!melhor || rtt < melhor.rtt) melhor = { rtt, off: data - (t0 + t1) / 2 };
  }
  if (melhor) offset = melhor.off;
}

async function recarregar(forcar = false) {
  if (!code) return;
  const [s, j] = await Promise.all([
    sb.from('cr_salas').select('*').eq('code', code).maybeSingle(),
    sb.from('cr_jogadores').select('*').eq('sala', code).order('entrou_em'),
  ]);
  const velha = assinatura();
  if (s.data !== undefined) sala = s.data;
  if (s.data && !s.error) local.fresca = Date.now();
  if (j.data) jogadores = j.data;
  // Sem novidades não se redesenha: assim as animações a meio não recomeçam
  if (forcar || !local.carregado || assinatura() !== velha) { local.carregado = true; render(); }
}

const CAMPOS_SALA = ['fase', 'duracao', 'plano', 'ronda', 'pergunta_n', 'seq', 'pergunta', 'abre_em', 'fecha_em', 'estado', 'minijogos', 'distancia', 'chefe', 'pausa', 'nivel'];
const CAMPOS_JOG = ['id', 'nome', 'cor', 'pontos', 'altura', 'som', 'ausente'];
const assinatura = () => JSON.stringify([sala && CAMPOS_SALA.map((k) => sala[k] ?? null), jogadores.map((j) => CAMPOS_JOG.map((k) => j[k] ?? null))]);

function subscrever() {
  if (canal) sb.removeChannel(canal);
  canal = sb.channel('carrega-' + code)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cr_salas', filter: `code=eq.${code}` }, (p) => {
      if (p.new && p.new.code) { sala = p.new; render(); }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cr_jogadores', filter: `sala=eq.${code}` }, () => recarregarJogadores())
    .subscribe((estado) => { if (estado === 'SUBSCRIBED') recarregar(); });
}

// Sinal de vida: o telemóvel dá sinal enquanto está à vista e a TV vê quem deixou de dar (20 s = "foi buscar uma bifana")
let ultimoSinal = 0;
function darSinal(ja = false) {
  if (document.visibilityState !== 'visible' || !sala || local.aSair) return;
  const cada = modo === 'tv' ? 5000 : 6000;
  if (!ja && Date.now() - ultimoSinal < cada) return;
  if (modo === 'jogador') { const me = eus(); if (!me || !('ausente' in me)) return; ultimoSinal = Date.now(); sb.rpc('cr_presente', { p_code: code }).then(() => {}, () => {}); }
  else if (modo === 'tv' && souHost() && jogadores.some((j) => 'ausente' in j) && sala.fase !== 'fim') { ultimoSinal = Date.now(); sb.rpc('cr_ausencias', { p_code: code }).then(() => {}, () => {}); }
}
const presentes = () => jogadores.filter((j) => !j.ausente);
// Quem se pode escolher como alvo: os que estão cá (ou todos, se não houver mais ninguém)
const alvos = () => { const o = jogadores.filter((j) => j.id !== eu); const p = o.filter((j) => !j.ausente); return p.length ? p : o; };

async function recarregarJogadores() {
  const { data } = await sb.from('cr_jogadores').select('*').eq('sala', code).order('entrou_em');
  if (!data) return;
  const velha = assinatura();
  jogadores = data;
  if (assinatura() !== velha) render();
}

async function chamar(nome, args = {}) {
  if (local.ocupado) return;
  local.ocupado = true;
  try { await sb.rpc(nome, { p_code: code, ...args }); }
  finally { setTimeout(() => { local.ocupado = false; }, 250); }
}

// ---------- Sons e ecrã ----------
let audio = null;
function bip(freq = 660, dur = 0.08) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(); const g = audio.createGain();
    o.frequency.value = freq; g.gain.value = 0.15;
    o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch {}
}
// Estalido de botão a sério: um sopro de ruído muito curto
let ruido = null;
function clac(f = 1500, vol = 0.3) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (!ruido) { ruido = audio.createBuffer(1, Math.round(audio.sampleRate * 0.045), audio.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.16)); }
    const s = audio.createBufferSource(); s.buffer = ruido; const b = audio.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.1; const g = audio.createGain(); g.gain.value = vol * 2.2; s.connect(b); b.connect(g); g.connect(audio.destination); s.start();
  } catch {}
}
let travao = null;
async function manterAceso() { try { travao = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && code) { local.fresca = 0; manterAceso(); darSinal(true); sincronizar(); recarregar(true); }
});

// ---------- Sons das campainhas, voz do apresentador e música do arraial ----------
const SONS = ['Campainha', 'Buzina', 'Apito', 'Sino', 'Bombo', 'Cuco'];
function ctx() {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
  return audio;
}
function nota(freq, ini, dur, { tipo = 'sine', vol = 0.15, ataque = 0.005, destino } = {}) {
  const a = ctx();
  const o = a.createOscillator(); const g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, ini);
  g.gain.setValueAtTime(0, ini);
  g.gain.linearRampToValueAtTime(vol, ini + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, ini + dur);
  o.connect(g); g.connect(destino || a.destination);
  o.start(ini); o.stop(ini + dur + 0.05);
  return o;
}
function tocarSom(i) {
  try {
    const a = ctx(); const t = a.currentTime + 0.01;
    switch (Number(i) || 0) {
      case 0: nota(1320, t, 0.5, { vol: 0.2 }); nota(1980, t, 0.35, { vol: 0.08 }); break; // campainha
      case 1: { const o = nota(220, t, 0.45, { tipo: 'sawtooth', vol: 0.12, ataque: 0.02 }); o.frequency.linearRampToValueAtTime(196, t + 0.45); break; } // buzina
      case 2: { const o = nota(2200, t, 0.4, { vol: 0.12 }); const l = a.createOscillator(); const lg = a.createGain(); l.frequency.value = 28; lg.gain.value = 140; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 0.45); break; } // apito
      case 3: [1, 2.76, 5.4].forEach((m, k) => nota(523 * m, t, 1.2 / (k + 1), { vol: 0.14 / (k + 1) })); break; // sino
      case 4: { const o = nota(140, t, 0.35, { vol: 0.35, ataque: 0.002 }); o.frequency.exponentialRampToValueAtTime(50, t + 0.3); break; } // bombo
      case 5: nota(784, t, 0.22, { vol: 0.16 }); nota(622, t + 0.26, 0.35, { vol: 0.16 }); break; // cuco
    }
  } catch {}
}

// Voz do apresentador (ecrã principal): cada momento é dito uma vez
const opcaoTV = (k, def) => { const v = ler(k); return v == null ? def : v === '1'; };
const comVoz = () => modo === 'tv' && opcaoTV('carrega.voz', true) && audio?.state === 'running' && voz.pronta();
// pelo nome, se foi gravado e mais ninguém na sala soa igual; senão pela personagem
const chamar1 = (id) => { const j = jogadores.find((x) => x.id === id); if (!j) return ''; const n = voz.nomeGravado(j.nome); return n && !jogadores.some((o) => o.id !== id && voz.nomeGravado(o.nome) === n) ? n : `c-${cabDe(j.cor)}`; };
const sorteUlt = {};
const sorte = (...k) => { const g = k[0]; const l = k.filter((x) => x !== sorteUlt[g]); return (sorteUlt[g] = l[Math.floor(Math.random() * l.length)]); }; // nunca a mesma duas vezes seguidas
const regrasDe = (e) => (e.tipo === 'minijogo' ? [0, 1].map((i) => `m-${e.mj}-${i}`) : [0, 1, 2, 3].map((i) => `r-${e.tipo}-${i}`));
const ditas = new Set(); let vozSala = ''; let vozAula = false; let vozPausa = false; let vozGente = 0;
const diz = (chaves, op) => voz.diz(audio, chaves, op);
// o que dizer quando sai a resposta
function vozResultado(e) {
  const certo = sorte('certo1', 'certo2', 'certo3'); const n = (e.acertaram || []).length; let l = [];
  if (e.tipo === 'minijogo') { const m = [...(e.mj_res || [])].filter((r) => r.pts > 0).sort((a, b) => b.pts - a.pts); l = m.length && !(m[1]?.pts === m[0].pts) ? [chamar1(m[0].id), 'certo3'] : []; }
  else if (e.tipo === 'sardinha') l = [e.queimou ? 'queimou' : e.acertou ? certo : sorte('errado1', 'errado2', 'errado3')];
  else if (e.vencedor) l = [certo, chamar1(e.vencedor)];
  else if (!n && TODOS(e.tipo) && !Object.values(e.ganhos || {}).some((v) => v > 0)) l = (e.respondidos || 0) ? [sorte('ninguem', 'errado3')] : ['tempo', 'ninguem'];
  else if (!TODOS(e.tipo)) l = [sorte('ninguem', 'errado3')];
  else if (n > 1 && n === jogadores.length) l = ['todos'];
  else { const g = Object.entries(e.ganhos || {}).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]); const m = n === 1 ? e.acertaram[0] : g.length && g[0][1] > (g[1]?.[1] || 0) ? g[0][0] : ''; l = m ? [chamar1(m), certo] : [certo]; }
  const g = gracaDoResultado(); if (g && voz.ha(g.k)) l = g.k === 'q-tres' ? [certo, chamar1(g.id), g.k] : [g.k];
  if (fimDeRonda() && !fimDoJogo() && !sala.pausa && !vemPiada()) l.push(sala.ronda % 2 ? 'fimronda1' : 'fimronda2');
  return l;
}
function vozTick() {
  document.body.classList.toggle('apres-fala', voz.fala());
  if (!sala || !comVoz()) return;
  const e = sala.estado || {}; const t = agora(); const uma = (k, f) => { if (!ditas.has(k)) { ditas.add(k); f(); } };
  if (vozSala !== code) { vozSala = code; ditas.clear(); vozAula = false; vozPausa = !!sala.pausa; vozGente = Date.now(); if (sala.fase !== 'espera' || jogadores.length) jogadores.forEach((j) => ditas.add(`entra:${j.id}`)); voz.prepara(audio, ['certo1', 'certo2', 'certo3', 'errado1', 'errado2', 'errado3', 'fala1', 'fala2', 'fala3', 'prontos', 'ninguem', 'todos']); }
  voz.prepara(audio, jogadores.map((j) => chamar1(j.id)));
  const aula = aExplicar();
  if (vozAula && !aula) { voz.cala(); uma(`vai:${sala.seq}`, () => diz([e.tipo === 'baile' ? 'musica' : 'prontos'])); }
  vozAula = aula;
  if (sala.fase === 'espera') {
    uma('ola', () => diz(['ola', 'lobby1', 'lobby2'], { espera: 500, prazo: 9000 }));
    for (const j of jogadores) uma(`entra:${j.id}`, () => { vozGente = Date.now(); diz([chamar1(j.id), sorte('chegou1', 'chegou2')], { prazo: 9000 }); });
    if (jogadores.length && jogadores.length < 8 && Date.now() - vozGente > 14000) uma(`falta:${jogadores.length > 2 ? 3 : 1}`, () => diz(['seguinte']));
  } else if (aula) {
    uma(`aula:${sala.seq}:${e.repete || 0}`, () => { const antes = e.repete ? [] : [sala.ronda || e.tipo === 'minijogo' ? '' : 'comeca', e.tipo === 'minijogo' ? 'barraca' : e.tipo === 'pau_de_sebo' ? 'final' : '']; diz([...antes, ...regrasDe(e)], { ja: true, espera: e.repete ? 0 : 500, prazo: 9000 }); });
  } else if (sala.fase === 'pergunta' && t >= sala.abre_em) {
    if (e.tipo === 'risca') uma(`des:${sala.seq}`, () => diz(['desenho']));
    if (e.tipo === 'sardinha') uma(`sard:${sala.seq}`, () => diz([chamar1(e.portador), 'fala2']));
    if (e.ultimo_erro) uma(`erro:${sala.seq}:${e.ultimo_erro.jogador}`, () => { const q = dedoRapido(e); diz([voz.ha(q) ? q : sorte('errado1', 'errado2', 'errado3')], { ja: true }); });
    if (e.respondente) uma(`resp:${sala.seq}:${e.respondente}`, () => diz([chamar1(e.respondente), sorte('fala1', 'fala2', 'fala3')], { ja: !e.ultimo_erro, espera: e.ultimo_erro ? 0 : 450 }));
  } else if (sala.fase === 'resultado') {
    uma(`res:${sala.seq}`, () => diz(vozResultado(e), { ja: true, espera: 350, prazo: 5000 }));
    if (e.tipo === 'carteirista' && e.roubo) uma(`roubo:${sala.seq}`, () => diz(['carteira']));
    if (e.pregou) uma(`prega:${sala.seq}`, () => diz(['partida']));
    if (sala.pausa && !vozPausa && !porEscolher(e)) uma(`pausa:${sala.seq}`, () => { vozPausa = true; diz(['pausa'], { prazo: 8000 }); });
  }
  if (vozPausa && !sala.pausa) { vozPausa = false; if (sala.fase !== 'fim') diz(['volta'], { ja: true }); }
}
// ---------- Piadas do apresentador (só no ecrã principal) ----------
const comGraca = () => modo === 'tv' && opcaoTV('carrega.graca', true);
const graca = { sala: '', seq: -1, k: '', id: '', seguidas: {}, visados: new Set() };
// a boca certa para o que acabou de acontecer, ou nada (a maior parte das vezes)
function gracaDoResultado() {
  if (!comGraca() || sala?.fase !== 'resultado') return null;
  if (graca.sala !== code) Object.assign(graca, { sala: code, seq: -1, seguidas: {}, visados: new Set() });
  const e = sala.estado || {};
  if (graca.seq !== sala.seq) {
    graca.seq = sala.seq; graca.k = ''; graca.id = '';
    const certos = jogadores.filter((j) => e.vencedor === j.id || (e.acertaram || []).includes(j.id) || (e.ganhos || {})[j.id] > 0);
    if (e.tipo === 'sardinha') { if (e.queimou) graca.k = Math.random() < 0.5 ? 'q-queimou' : ''; } else if (e.tipo !== 'minijogo' && e.tipo !== 'pau_de_sebo') {
      for (const j of jogadores) graca.seguidas[j.id] = certos.includes(j) ? (graca.seguidas[j.id] || 0) + 1 : 0;
      const tres = certos.filter((j) => graca.seguidas[j.id] === 3);
      if (tres.length === 1 && jogadores.length > 1) { graca.k = 'q-tres'; graca.id = tres[0].id; } else if (sala.seq % 2 && !fimDeRonda()) {
        if (!certos.length && TODOS(e.tipo) && e.respondidos) graca.k = sorte('q-ning1', 'q-ning2', 'q-ning3');
        else if (!certos.length && CAMP(e.tipo) && !(e.bloqueados || []).length && local.semMusica !== sala.seq) graca.k = 'q-grilos';
        else if (certos.length > 1 && certos.length === jogadores.length) graca.k = sorte('q-todos1', 'q-todos2');
      }
    }
  }
  return graca.k ? graca : null;
}
// quem carrega na campainha quase antes de ler e depois falha
let dedo1 = '';
const dedoRapido = (e) => { const o = (e.ordem || []).find((x) => x.id === e.ultimo_erro?.jogador); if (!comGraca() || !o || o.ms > 1800) return ''; if (!dedo1.startsWith(`${sala.seq}:${o.id}:`)) dedo1 = `${sala.seq}:${o.id}:${sorte('q-dedo1', 'q-dedo2')}`; return dedo1.split(':')[2]; };
// no fim das rondas ímpares conta uma piada; nas outras mete-se com quem vai à frente ou atrás
const vemPiada = () => comGraca() && sala.estado?.tipo !== 'minijogo' && sala.ronda % 2 === 0;
function bocaDoFim() {
  const e = sala.estado || {}; const ok = (j) => j && !j.ausente && !graca.visados.has(j.id);
  if (e.tipo === 'minijogo') { const m = (e.mj_res || []).filter((r) => !r.pts).map((r) => jogadores.find((j) => j.id === r.id)).filter(ok); return m.length && Math.random() < 0.6 ? ['q-mj', m[Math.floor(Math.random() * m.length)].id] : null; }
  const o = ordenar(jogadores).filter((j) => !j.ausente); const n = o.length; if (n < 3) return null; const l = [];
  if (o[0].pontos > 0 && o[0].pontos === o[1].pontos) l.push(['q-empate', '']);
  if (o[0].pontos - o[1].pontos >= 500 && ok(o[0])) l.push([sorte('q-frente1', 'q-frente2'), o[0].id]);
  if (o[n - 1].pontos < o[n - 2].pontos && ok(o[n - 1])) l.push([sorte('q-ultimo1', 'q-ultimo2', 'q-ultimo3'), o[n - 1].id]);
  return l.length ? l[Math.floor(Math.random() * l.length)] : null;
}
// cada piada só volta depois de todas terem sido contadas nesta TV
function escolhePiada() {
  let ja = []; try { ja = JSON.parse(ler('carrega.piadas') || '[]'); } catch {}
  let l = PIADAS.filter((p) => !ja.includes(p[0])); if (!l.length) { ja = ja.slice(-3); l = PIADAS.filter((p) => !ja.includes(p[0])); }
  const g = comVoz() ? l.filter((p) => voz.ha(p[0])) : []; if (g.length) l = g;
  const p = l[Math.floor(Math.random() * l.length)]; guardar('carrega.piadas', JSON.stringify([...ja, p[0]])); return p;
}
const cena = { ch: '', desde: 0, vezes: 0, n: 0, txt: '', a: '', b: '', remate: 0, acaba: 0 };
function conta(a, b, ks, seg) {
  const t = Date.now(); const D = comVoz() && ks.every((k) => voz.ha(k)) && diz(ks, { prazo: 6000 }) ? ks.reduce((x, k) => x + voz.dura(k), 0) * 1000 : 0;
  Object.assign(cena, { a, b, remate: b ? t + (D ? (seg ? seg * 1000 : (D * a.length) / (a.length + b.length)) : Math.max(2400, a.length * 60)) : 0 }); cena.acaba = Math.max(t + D + 3500, (cena.remate || t) + 6000); cena.vezes += 1;
}
function piadaTick() {
  if (modo !== 'tv' || !sala) return; const t = Date.now(); const fim = sala.fase === 'resultado' && !porEscolher(sala.estado || {});
  const onde = !comGraca() ? '' : sala.fase === 'espera' ? 'lobby' : fim && sala.pausa ? 'pausa' : fim && fimDeRonda() && !fimDoJogo() ? 'ronda' : '';
  const ch = onde && `${code}:${onde}:${sala.seq}`;
  if (ch !== cena.ch) { Object.assign(cena, { ch, desde: t, vezes: 0, n: 0, a: '', b: '', txt: '', acaba: 0 }); }
  if (onde === 'lobby' && jogadores.length !== cena.n) { cena.n = jogadores.length; cena.desde = t; }
  if (onde && !cena.a && !voz.fala()) {
    const calma = t - Math.max(cena.desde, cena.acaba);
    if (onde === 'ronda' ? cena.feita !== ch && calma > 2600 : cena.vezes < 4 && calma > (cena.vezes ? 40000 : onde === 'lobby' ? 25000 : 9000) && !(onde === 'lobby' && (!jogadores.length || local.casaAberta)) && !(onde === 'pausa' && !presentes().length)) {
      if (onde === 'ronda') cena.feita = ch;
      if (onde !== 'ronda' || vemPiada()) { const p = escolhePiada(); conta(p[1], p[2], [p[0]], REMATE[p[0]]); } else { const q = bocaDoFim(); if (q) { if (q[1]) graca.visados.add(q[1]); conta((q[1] ? `${nomeDe(q[1])}! ` : '') + BOCAS[q[0]], '', [q[1] ? chamar1(q[1]) : '', q[0]].filter(Boolean)); } }
    }
  }
  if (cena.a && t > cena.acaba) Object.assign(cena, { a: '', b: '' });
  const txt = (!cena.a ? '' : cena.b && t >= cena.remate ? `${cena.a} ${cena.b}` : cena.a).replace(/-/g, '\u2011'); // hífen que não parte a linha
  if (txt === cena.txt) return; cena.txt = txt;
  const caixa = app.querySelector('.pausa-tv .extra') || app.querySelector('.mj .extra'); if (caixa) { caixa.hidden = !txt; caixa.lastElementChild.textContent = txt; }
  const f = document.getElementById('apres-frase'); if (f && onde !== 'pausa' && sala.fase !== 'fim') { f.textContent = fraseTV(); const i = f.parentElement.querySelector('.apres-img'); const pose = txt ? 'feliz' : poseApres(); if (i && i.dataset.pose !== pose) { i.dataset.pose = pose; i.src = `img/ap-${pose}.webp`; } }
}
const fraseTV = () => (cena.txt && !sala.pausa ? cena.txt : sala.fase === 'espera' ? fraseLobby() : fraseApres());
const balaoExtra = () => `<div class="apres extra" ${cena.txt ? '' : 'hidden'}>${apres('feliz')}<div class="balao">${esc(cena.txt)}</div></div>`;

// na entrega dos prémios, cada etapa tem a sua fala; um prémio ainda sem gravação leva só as palmas
const falaPremio = (p) => (voz.ha(`p-${p}`) ? `p-${p}` : 'palmas');
function vozFim(etapa) {
  if (!comVoz()) return; const ord = ordenar(jogadores); voz.prepara(audio, ['grande', 'palmas', ...[0, 1, 2].map((i) => `p-${premioDe(i)}`), ...ord.slice(3).map((j) => `p-${consoloDe(j.id)}`)]); const q = (i) => (ord[i] ? chamar1(ord[i].id) : '');
  const T = { abre: ['premios'], cortina: ['podio'], l2: ['terceiro', q(2), 'leva'], l1: ['segundo', q(1), 'leva'], rufo: ['quem'], l0: [q(0), 'parabens', 'leva'], fica: ['desforra'] };
  if (/^c\d/.test(etapa)) { const i = Number(etapa[1]) + 3; const c = consoloDe(ord[i]?.id); diz([q(i), c ? falaPremio(c) : 'palmas'], { ja: true, espera: 250 }); return; }
  if (etapa === 't0' || etapa === 't1') { diz(['especial', `t-${titulosFim()[Number(etapa[1])].t}`, chamar1(titulosFim()[Number(etapa[1])].id)], { ja: true, espera: 300 }); return; }
  if (T[etapa]) diz(T[etapa], { ja: true, espera: etapa === 'l0' ? 700 : etapa === 'rufo' ? 500 : 150 });
}

// Campainha de quem ganhou o toque, no ecrã principal
let somTocado = '';
function somDoRespondente() {
  if (modo !== 'tv' || !sala) return;
  const r = sala.estado?.respondente;
  if (!r || sala.fase !== 'pergunta') return;
  const k = `${sala.seq}:${r}`;
  if (k === somTocado) return;
  somTocado = k;
  tocarSom(jogadores.find((j) => j.id === r)?.som);
}

// Música do arraial: concertina e bombo, baixinho, gerados no momento
const MUSICA = { proxima: 0, passo: 0, ganho: null };
const ACORDES = [[262, 330, 392], [262, 330, 392], [349, 440, 523], [262, 330, 392], [392, 494, 587], [392, 494, 587], [262, 330, 392], [392, 494, 587]];
const BAIXOS = [131, 196, 175, 196, 196, 147, 131, 196];
const MELODIA = [659, 0, 784, 659, 698, 0, 880, 698, 587, 659, 698, 587, 523, 0, 587, 494];
function musicaQuer() {
  if (modo !== 'tv' || !sala || !opcaoTV('carrega.musica', true)) return false;
  if (sala.fase === 'fim') return visto() > temposFim()[0] + 2500;
  if (sala.fase === 'espera' || sala.fase === 'resultado') return true;
  if (sala.fase === 'minijogo') return true;
  return sala.fase === 'pergunta' && agora() < sala.abre_em && !['baile', 'falta_de_luz'].includes(sala.estado?.tipo);
}
function musicaTick() {
  if (!audio || audio.state !== 'running') return;
  if (!MUSICA.ganho) { MUSICA.ganho = audio.createGain(); MUSICA.ganho.gain.value = 0; MUSICA.ganho.connect(audio.destination); }
  const quer = musicaQuer();
  const g = MUSICA.ganho.gain;
  g.setTargetAtTime(quer ? (voz.fala() ? 0.014 : 0.05) : 0, audio.currentTime, quer && !voz.fala() ? 0.6 : 0.2);
  if (!quer && g.value < 0.002) { MUSICA.proxima = 0; return; }
  const passo = 60 / 132 / 2;
  if (MUSICA.proxima < audio.currentTime) MUSICA.proxima = audio.currentTime + 0.05;
  while (MUSICA.proxima < audio.currentTime + 0.3) {
    const i = MUSICA.passo; const t = MUSICA.proxima;
    const compasso = Math.floor(i / 4) % 8; const tempo = i % 4;
    const d = { destino: MUSICA.ganho };
    if (tempo === 0 || tempo === 2) nota(BAIXOS[compasso] / (tempo === 2 ? 1.5 : 1), t, 0.25, { ...d, tipo: 'triangle', vol: 0.9 });
    if (tempo === 1 || tempo === 3) ACORDES[compasso].forEach((f) => nota(f, t, 0.16, { ...d, tipo: 'square', vol: 0.12, ataque: 0.01 }));
    if (tempo === 0) nota(70, t, 0.18, { ...d, vol: 0.8, ataque: 0.002 });
    const m = MELODIA[(i >> 1) % MELODIA.length];
    if (i % 2 === 0 && m && Math.floor(i / 32) % 2 === 1) nota(m, t, 0.3, { ...d, tipo: 'sawtooth', vol: 0.1, ataque: 0.02 });
    MUSICA.passo += 1; MUSICA.proxima += passo;
  }
}
// Qualquer toque ou tecla liga o som (os navegadores só o deixam tocar depois disso)
for (const ev of ['pointerdown', 'keydown', 'click', 'touchend']) document.addEventListener(ev, () => { try { ctx(); } catch {} }, { capture: true });
document.addEventListener('keydown', (ev) => {
  const ok = ['Enter', 'Select', 'Accept', ' '].includes(ev.key) || [13, 23, 32].includes(ev.keyCode);
  if (ok && modo === 'inicio' && pareceTV() && (document.activeElement === document.body || !document.activeElement)) abrirSala(false);
});

// ---------- Animações: entrada de cada ecrã, pontos a contar, trocas de lugar e festa ----------
const calmo = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const anim = { chave: '', ptsMostrados: {}, ptsAnim: {}, vistos: new Set(), festa: null, parts: [], foguetes: [], fogoAte: 0, mjEfeito: '' };

function capturarPosicoes() {
  const m = {};
  document.querySelectorAll('[data-jid]').forEach((el) => { m[el.dataset.jid] = el.getBoundingClientRect(); });
  return m;
}

function depoisDoRender(antes) {
  const raiz = app.firstElementChild;
  if (!raiz) return;
  const e = sala?.estado || {};
  const chave = `${modo}|${sala?.fase}|${sala?.seq}|${e.respondente || ''}|${(e.bloqueados || []).length}|${e.passado_a || ''}|${e.pregou ? 1 : 0}|${e.roubo ? 1 : 0}|${modo === 'jogador' && sala?.fase === 'fim' ? visto() >= temposFim()[Math.min(2, Math.max(0, posicaoMinha()))] : ''}`;
  if (sala) {
    raiz.dataset.fase = sala.fase; raiz.dataset.tipo = e.mj || e.tipo || '';
    if (sala.pausa) raiz.dataset.pausa = '1';
    raiz.dataset.cena = sala.fase === 'espera' ? 'entrada' : sala.fase === 'fim' ? 'podio' : e.tipo === 'minijogo' ? 'feira' : 'palco';
  }
  const nova = chave !== anim.chave;
  if (nova) { anim.chave = chave; raiz.classList.add('entra'); efeitosDeEntrada(raiz); }
  // Quem chega ao lobby entra a saltar
  document.querySelectorAll('.lobby [data-jid]').forEach((el) => {
    if (!anim.vistos.has(el.dataset.jid)) { anim.vistos.add(el.dataset.jid); el.classList.add('novo'); }
  });
  if (calmo()) { anim.ptsMostrados = {}; return; }
  // Trocas de lugar e subidas no mastro deslizam em vez de saltar
  document.querySelectorAll('[data-jid]').forEach((el) => {
    const r0 = antes[el.dataset.jid];
    if (!r0) return;
    const r1 = el.getBoundingClientRect();
    const dx = r0.left - r1.left, dy = r0.top - r1.top;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
  // Pontos a contar e o ganho a flutuar
  document.querySelectorAll('[data-pts]').forEach((el) => {
    const id = el.dataset.pts;
    const novo = Number(el.textContent);
    const velho = anim.ptsMostrados[id];
    const a = anim.ptsAnim[id];
    if (a && a.para === novo && performance.now() - a.ini < a.dur) { el.textContent = a.atual; return; }
    if (velho != null && velho !== novo) {
      anim.ptsAnim[id] = { de: velho, para: novo, ini: performance.now(), dur: 1100, atual: velho };
      el.textContent = velho;
      const caixa = el.closest('.jog, .cabeca');
      if (caixa) {
        const f = document.createElement('span');
        f.className = `flutua ${novo > velho ? 'bom' : 'mau'}`;
        f.textContent = `${novo > velho ? '+' : '−'}${Math.abs(novo - velho)}`;
        caixa.appendChild(f);
      }
      contarPontos();
    }
    anim.ptsMostrados[id] = novo;
  });
}

function contarPontos() {
  if (anim.contando) return;
  anim.contando = true;
  const passo = () => {
    let vivos = 0;
    for (const [id, a] of Object.entries(anim.ptsAnim)) {
      const p = Math.min(1, (performance.now() - a.ini) / a.dur);
      a.atual = Math.round(a.de + (a.para - a.de) * (1 - Math.pow(1 - p, 3)));
      document.querySelectorAll(`[data-pts="${id}"]`).forEach((el) => { el.textContent = a.atual; });
      if (p < 1) vivos++; else delete anim.ptsAnim[id];
    }
    if (vivos) requestAnimationFrame(passo); else anim.contando = false;
  };
  requestAnimationFrame(passo);
}

function centroDe(sel) {
  const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
  if (!el) return [innerWidth / 2, innerHeight / 2];
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

function efeitosDeEntrada(raiz) {
  if (!sala) return;
  const e = sala.estado || {};
  if (modo === 'tv') {
    if (sala.fase !== 'resultado') return;
    const ganhos = Object.values(e.ganhos || {}).some((v) => v > 0) || e.vencedor || (e.tipo === 'sardinha' && e.acertou);
    if (e.tipo === 'minijogo') { if (ganhos) setTimeout(() => festa(...centroDe('.linha-mj'), 70), 500); return; }
    if (ganhos) setTimeout(() => festa(...centroDe('.opcao.certa'), 80), 250);
  } else if (modo === 'jogador') {
    const me = eus();
    if (sala.fase === 'fim') {
      const pos = posicaoMinha();
      if (visto() < horaDe(pos)) return;
      if (pos === 0) { festa(innerWidth / 2, innerHeight * 0.45, 120); fogoDeArtificio(5000); } else if (pos < 3) festa(innerWidth / 2, innerHeight * 0.45, 60);
      return;
    }
    if (sala.fase !== 'resultado') return;
    const g = (e.ganhos || {})[eu] || 0;
    const grande = raiz.querySelector('.grande');
    if (g > 0 || (e.tipo === 'pau_de_sebo' && (e.alturas || {})[eu] > 0)) setTimeout(() => festa(...centroDe(grande), 50), 200);
    else if (grande && /[−-]/.test(grande.textContent)) grande.classList.add('mau');
    if (me && e.tipo === 'sardinha' && e.passado_a === eu) navigator.vibrate?.([60, 40, 60]);
  }
}

// Confettis e fogo-de-artifício num só canvas por cima de tudo
const CORES_FESTA = ['#FFD45A', '#FF6B5E', '#5ED39A', '#6FA8FF', '#FF7EB6', '#FF9F4A', '#F7F4FF'];
function canvasFesta() {
  if (anim.festa && document.body.contains(anim.festa)) return anim.festa;
  const c = document.createElement('canvas');
  c.className = 'festa';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  anim.festa = c;
  return c;
}
function festa(x, y, n = 80, forca = 1) {
  if (calmo()) return;
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
    const v = (6 + Math.random() * 9) * forca;
    anim.parts.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: 3 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      cor: CORES_FESTA[i % CORES_FESTA.length], vida: 1, tipo: i % 3 ? 'papel' : 'bola', g: 0.28, atrito: 0.985 });
  }
  animarFesta();
}
function rebentar(x, y, cor, n = 60) {
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2, v = 3 + Math.random() * 4;
    anim.parts.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: 2.2, rot: 0, vr: 0, cor, vida: 1, tipo: 'faisca', g: 0.06, atrito: 0.975 });
  }
}
function fogoDeArtificio(ms) {
  if (calmo()) return;
  anim.fogoAte = Math.max(anim.fogoAte, performance.now() + ms);
  animarFesta();
}
function animarFesta() {
  if (anim.aAnimar) return;
  anim.aAnimar = true;
  const c = canvasFesta();
  const ctx2 = c.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const quadro = () => {
    if (c.width !== innerWidth * dpr) { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
    ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2.clearRect(0, 0, innerWidth, innerHeight);
    const ag = performance.now();
    if (ag < anim.fogoAte && Math.random() < 0.05) {
      anim.foguetes.push({ x: innerWidth * (0.15 + Math.random() * 0.7), y: innerHeight, vy: -(innerHeight / 75) - Math.random() * 4, alvo: innerHeight * (0.15 + Math.random() * 0.3), cor: CORES_FESTA[Math.floor(Math.random() * 6)] });
    }
    anim.foguetes = anim.foguetes.filter((f) => {
      f.y += f.vy; f.vy *= 0.985;
      ctx2.fillStyle = '#FFE9A8'; ctx2.beginPath(); ctx2.arc(f.x, f.y, 2.5, 0, 7); ctx2.fill();
      if (f.y <= f.alvo || f.vy > -2) { rebentar(f.x, f.y, f.cor); return false; }
      return true;
    });
    anim.parts = anim.parts.filter((p) => {
      p.vx *= p.atrito; p.vy = p.vy * p.atrito + p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      p.vida -= p.tipo === 'faisca' ? 0.012 : 0.004;
      if (p.vida <= 0 || p.y > innerHeight + 30) return false;
      ctx2.globalAlpha = Math.min(1, p.vida * 1.5);
      ctx2.fillStyle = p.cor;
      if (p.tipo === 'papel') { ctx2.save(); ctx2.translate(p.x, p.y); ctx2.rotate(p.rot); ctx2.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx2.restore(); }
      else { ctx2.beginPath(); ctx2.arc(p.x, p.y, p.r, 0, 7); ctx2.fill(); }
      return true;
    });
    ctx2.globalAlpha = 1;
    if (anim.parts.length || anim.foguetes.length || performance.now() < anim.fogoAte) requestAnimationFrame(quadro);
    else { anim.aAnimar = false; ctx2.clearRect(0, 0, innerWidth, innerHeight); }
  };
  requestAnimationFrame(quadro);
}

// ---------- Render ----------
function render(forcar = false) {
  const ativo = document.activeElement;
  const chave = sala ? `${sala.fase}:${sala.seq}` : '';
  if (!forcar && ativo && ativo.tagName === 'INPUT' && app.contains(ativo) && chave === local.chave) return;
  local.chave = chave;
  clearTimeout(local.timer);
  if (sala) marcarVisto();
  const antes = capturarPosicoes();
  if (modo === 'inicio') renderInicio();
  else if (modo === 'tv') renderTV();
  else renderTel();
  agendarTransicoes();
  try { depoisDoRender(antes); } catch (err) { console.warn(err); }
  guardarRespostas();
}

// Há quanto tempo este ecrã (fase e pergunta) está à vista neste aparelho
function marcarVisto() {
  const k = `${sala.fase}:${sala.seq}`;
  if (local.vistoChave !== k) { local.vistoChave = k; local.vistoEm = performance.now(); }
}
const visto = () => performance.now() - (local.vistoEm ?? performance.now());

// O telemóvel de quem ganhou um título mostra-o ao mesmo tempo que a TV
function tituloAgendar() {
  const i = titulosFim().findIndex((x) => x.id === eu); const chave = `${code}:${sala.seq}`;
  if (i < 0 || local.tituloAg === chave) return;
  local.tituloAg = chave;
  const falta = temposFim()[4 + i] - visto();
  if (falta > 0) setTimeout(() => { if (sala?.fase !== 'fim') return; render(true); navigator.vibrate?.(60); festa(...centroDe('.titulo-tel'), 40); }, falta + 40);
}
// Volta a desenhar quando chega a próxima hora marcada (abre, fecha, a roda para…)
function agendarTransicoes() {
  if (!sala) return;
  const e = sala.estado || {};
  if (sala.fase === 'fim') { const falta = horaDe(posicaoMinha()) - visto(); if (modo === 'jogador') { tituloAgendar(); if (falta > 0) agendar(falta); } return; }
  if (sala.fase !== 'pergunta' && sala.fase !== 'minijogo') return;
  const t = agora();
  const prox = [e.espera ? sala.abre_em - CONTAGEM_MS + 130 : 0, sala.abre_em, sala.fecha_em, e.pergunta_em, e.ver_ate].filter((x) => x > t);
  if (prox.length) agendar(Math.min(...prox) - t);
}

const pontosDe = (j) => j.pontos;

// Entrega dos prémios, em ms desde que o ecrã apareceu: consolações à frente da cortina fechada, a cortina abre (t.abre)
// para o 3.º e o 2.º, volta a fechar com foco e rufo (t[3]) e abre com o 1.º. t[7 + i] é a hora de quem ficou em 4.º + i
const maisRaro = (i) => (raro(i) ? 1600 : 0); // um prémio raro fica mais tempo em grande
function temposFim() {
  const n = jogadores.length;
  const antigo = agora() - Date.parse(sala?.updated_at) > 90000; // quem abre a página muito depois já não espera
  if (antigo) { const z = Array(7 + Math.max(0, n - 3)).fill(0); z.abre = 0; z.antigo = true; return z; }
  const t = [0, 0, 0, 0, Infinity, Infinity, Infinity]; let k = 2700;
  for (let i = n - 4; i >= 0; i--) { t[7 + i] = k; k += 4500; }
  if (n > 3) k += 500;
  t.abre = n >= 2 ? k : Infinity;
  if (n >= 2) k += 2600;
  if (n >= 3) { t[2] = k; k += 8200 + maisRaro(2); }
  if (n >= 2) { t[1] = k; k += 8200 + maisRaro(1); }
  t[3] = k; // rufo
  t[0] = k + 4300;
  const nt = titulosFim().length;
  if (nt) { t[4] = t[0] + 11000 + maisRaro(0); if (nt > 1) t[5] = t[4] + 6400; t[6] = (nt > 1 ? t[5] : t[4]) + 6400; }
  return t;
}
// Lugar com empates: quem tem os mesmos pontos fica no mesmo lugar
const lugarDe = (j) => 1 + jogadores.filter((o) => (o.altura ?? -1) > (j.altura ?? -1) || ((o.altura ?? -1) === (j.altura ?? -1) && pontosDe(o) > pontosDe(j))).length;
const posicaoMinha = () => ordenar(jogadores).findIndex((j) => j.id === eu);
// Hora a que a TV anuncia quem ficou nesta posição
const horaDe = (pos) => temposFim()[pos < 3 ? Math.max(0, pos) : pos + 4] ?? 0;

// As escolhas do telemóvel sobrevivem a um recarregar da página
function guardarRespostas() {
  if (modo !== 'jogador' || !sala) return;
  try { sessionStorage.setItem('carrega.resp.' + code, JSON.stringify({ seq: sala.seq, escolha: local.escolha, toquei: local.toquei, ordem: local.ordem })); } catch {}
}
function lerRespostas() {
  try {
    const r = JSON.parse(sessionStorage.getItem('carrega.resp.' + code) || 'null');
    if (r && r.seq === sala.seq) Object.assign(local, { escolha: r.escolha, toquei: r.toquei, ordem: r.ordem || [] });
  } catch {}
}

function renderInicio() {
  app.innerHTML = `<div class="inicio">${bandeiras()}
    <div class="logo"><img src="img/logotipo.webp" alt="" draggable="false"><h1 class="logo-titulo" aria-label="Carrega!"><svg viewBox="0 0 647 700" aria-hidden="true"><path id="curva-faixa" d="M119 622 Q324 710 528 622" fill="none"/><text text-anchor="middle"><textPath href="#curva-faixa" startOffset="50%">Carrega!</textPath></text></svg></h1></div>
    <div class="inicio-txt"><p class="suave">O concurso do arraial: a TV mostra as perguntas e cada telemóvel é uma campainha.</p>
    <div class="botoes">
      <button class="botao" data-acao="criar">Criar sala neste ecrã</button>
      <p class="auto" id="auto"></p>
      <input class="campo" id="codigo" maxlength="4" placeholder="CÓDIGO" autocomplete="off" autocapitalize="characters">
      <button class="botao secundario" data-acao="ir">Entrar com o telemóvel</button>
      <p class="erro">${esc(local.erro)}</p>
    </div></div></div>`;
  // Com o comando da TV basta carregar em OK
  if (innerWidth > innerHeight && document.activeElement === document.body) app.querySelector('[data-acao="criar"]')?.focus({ preventScroll: true });
}

// Abre a sala neste ecrã, sem mudar de página (assim a sessão nunca se perde)
const comLimite = (promessa, ms = 12000) => Promise.race([promessa, new Promise((_, r) => { setTimeout(() => r(new Error('o servidor não respondeu a tempo')), ms); })]);
async function abrirSala(retomar) {
  if (local.aAbrir || modo !== 'inicio') return;
  local.aAbrir = true;
  clearInterval(local.contaAuto);
  const diz = (t) => { const p = document.getElementById('auto'); if (p) p.textContent = t; };
  try {
    diz('A abrir a sala…');
    await comLimite(sessao());
    let c = null;
    const ultima = retomar && ler('carrega.tv');
    if (ultima) { // a página recarregou a meio: volta à mesma sala
      const { data } = await comLimite(sb.from('cr_salas').select('code,host,fase,updated_at').eq('code', ultima).maybeSingle());
      if (data && data.host === eu && data.fase !== 'fim' && Date.now() - Date.parse(data.updated_at) < 45 * 60000) c = data.code;
    }
    if (!c) {
      const { data, error } = await comLimite(sb.rpc('cr_criar_sala', { p_duracao: 'normal' }));
      if (error) throw error;
      c = data;
    }
    guardar('carrega.tv', c);
    modo = 'tv'; code = c;
    try { history.replaceState(null, '', `?tv=${c}`); } catch {}
    await arrancar();
  } catch (e) {
    local.erro = traduzirErro(e);
    local.tentativas = (local.tentativas || 0) + 1;
    render(true);
    if (retomar && local.tentativas < 6) { diz('Vou tentar outra vez…'); setTimeout(() => abrirSala(true), 6000); }
    else diz(`Versão ${VERSAO} · ${innerWidth}×${innerHeight}`);
  } finally { local.aAbrir = false; }
}
// Contagem no ecrã inicial; escrever um código ou tocar noutro sítio cancela
function contarAuto() {
  if (!pareceTV()) return;
  let n = 5;
  const passo = () => {
    if (modo !== 'inicio' || document.activeElement?.id === 'codigo' || local.semAuto) { clearInterval(local.contaAuto); const p = document.getElementById('auto'); if (p) p.textContent = ''; return; }
    const p = document.getElementById('auto');
    if (p) p.textContent = n > 0 ? `A sala abre sozinha em ${n} s` : '';
    if (n-- <= 0) abrirSala(true);
  };
  passo();
  local.contaAuto = setInterval(passo, 1000);
}

// ---------- TV ----------
const BIFANA_FORA = '<img class="bifana-fora" src="img/bifana.webp" alt="" draggable="false">';
function jogadoresTV(destaque) {
  if (!jogadores.length) return '';
  const ord = ordenar(jogadores);
  const haPontos = ord.some((j) => pontosDe(j) !== pontosDe(ord[0]));
  return `<div class="jogadores ${ord.length > 5 ? 'muitos' : ''}">${ord.map((j) => `
    <div class="jog ${j.ausente ? 'fora' : ''} ${j.id === destaque ? 'destaque' : ''} ${haPontos && lugarDe(j) === 1 ? 'lider' : ''}" data-jid="j-${j.id}">${avatar(j.cor, 'var(--av)', humorDe(j.id))}
      <div class="info"><span class="nome">${esc(j.nome)}</span><span class="pts" data-pts="${j.id}">${pontosDe(j)}</span>
      ${j.ausente ? '<span class="marca">FOI À BIFANA</span>' : j.id === destaque ? '<span class="marca">A RESPONDER</span>' : ''}</div>${j.ausente ? BIFANA_FORA : ''}${haPontos ? `<span class="lugar-n">${lugarDe(j)}.º</span>` : ''}</div>`).join('')}</div>`;
}

// Barra de cima: ronda à esquerda; avançar (para quem tem rato) e código à direita
function topoTV(chip, sub, resultado, cor = '') {
  return `<div class="topo"><div class="topo-esq"><span class="chip" ${cor ? `style="background:${cor}"` : ''}>${chip}</span><span class="pilula">${resultado && fimDeRonda() && !sala.pausa ? 'Fim da ronda · <b id="espera-seg"></b> s' : sub}</span>
      ${sala.pausa && sala.fase !== 'resultado' ? '<span class="pilula aviso">Pausa a seguir</span>' : ''}</div>
    <div class="topo-dir">${resultado ? `<button class="botao-tv" data-acao="seguinte">${fimDoJogo() ? 'Ver os prémios' : fimDeRonda() ? 'Próxima ronda' : 'Seguinte'}</button>` : ''}<span class="pilula">Sala <b class="codigo">${esc(code)}</b></span></div></div>`;
}
// Escolhas que ainda faltam fazer no resultado (roubar, pregar, atirar a sardinha)
function porEscolher(e = sala?.estado || {}) {
  return (e.tipo === 'carteirista' && e.ladrao && !e.roubo) || (e.tipo === 'partida' && e.pregador && !e.pregou)
    || (e.tipo === 'sardinha' && !e.queimou && e.acertou && !e.passado_a);
}
function pausaTV() {
  if (!sala.pausa || sala.fase !== 'resultado' || porEscolher()) return '';
  const quem = jogadores.find((j) => j.id === sala.chefe)?.nome;
  if (jogadores.length && !presentes().length) return `<div class="pausa-tv"><img class="pausa-bifana" src="img/bifana.webp" alt="" draggable="false"><h2>Foram todos à bifana!</h2><p>O jogo espera. Voltem a abrir a página no telemóvel.</p>${saidasTV(false)}</div>`;
  return `<div class="pausa-tv"><img class="pausa-bifana" src="img/bifana.webp" alt="" draggable="false"><h2>Pausa para a bifana</h2>
    <p>${quem ? `Continuamos quando ${esc(quem)} carregar em Continuar.` : 'Continuamos já a seguir.'}</p>${saidasTV(true)}${balaoExtra()}</div>`;
}
function saidasTV(continuar) {
  if (!podeTerminar()) return '';
  const op = (v, txt, certeza) => `<button class="botao-tv ${local.menu === v ? 'certeza' : 'discreto'}" data-acao="terminar" data-v="${v}">${local.menu === v ? certeza : txt}</button>`;
  return `<div class="pausa-bts">${continuar ? '<button class="botao-tv" data-acao="seguinte">Continuar</button>' : ''}${op('podio', 'Acabar e ver o pódio', 'Carrega outra vez para acabar')}${op('inicio', 'Voltar ao início', 'Carrega outra vez para anular')}</div>`;
}

function renderTV() {
  if (!sala?.pausa) local.menu = '';
  if (!sala) {
    app.innerHTML = `<div class="tv"><div class="ecra-centro"><h2>Sala ${esc(code)}</h2><p class="suave">${local.carregado ? 'Esta sala já acabou. Vou abrir outra…' : 'A ligar…'}</p></div></div>`;
    if (local.carregado && !local.aSair) { local.aSair = true; guardar('carrega.tv', ''); setTimeout(() => { location.href = location.pathname; }, 2500); }
    return;
  }
  if (sala.fase === 'espera') return tvLobby();
  if (sala.fase === 'fim') return tvFim();
  if (sala.estado?.tipo === 'minijogo') return tvMinijogo();
  return tvJogo();
}

function fraseLobby() {
  const n = jogadores.length;
  const fugidos = jogadores.filter((j) => j.ausente);
  return fugidos.length === 1 ? `${fugidos[0].nome} foi buscar uma bifana. Já volta!` : fugidos.length ? `${fugidos.length} foram buscar bifanas. Esperamos?` : !n ? 'Bem-vindos ao arraial! Entrem com o telemóvel.' : n === 1 ? `${jogadores[0].nome} já cá está. Quem vem a seguir?`
    : n >= 8 ? 'Casa cheia! Bora começar.' : boca([`Já cá estão ${n}. Quem falta chegar?`, `${n} no arraial! Ainda cabem mais ${8 - n}.`, `Somos ${n}. Chamem a vizinha!`], n);
}

function tvLobby() {
  const link = `${location.origin}${location.pathname}?sala=${code}`;
  const dur = sala.duracao;
  const livres = CORES.filter((c) => !jogadores.some((j) => String(j.cor).toUpperCase() === c)).slice(0, Math.max(0, 8 - jogadores.length));
  const chefe = jogadores.find((j) => j.id === sala.chefe);
  const n = jogadores.length;
  app.innerHTML = `<div class="tv">
    <span class="pilula aviso-som" id="aviso-som" hidden>Sem som: carrega em OK no comando da TV</span>
    <div class="lobby">
      <div class="lobby-qr">
        <div class="qr">${qrSvg(link) || '<div class="qr-falha">QR indisponível</div>'}</div>
        <div class="codigo-grande">${esc(code)}</div>
        <div class="lobby-link"><span class="suave">Lê o código com a câmara ou vai a</span><br><b>${esc(`${location.host}${location.pathname}`.replace(/\/$/, ''))}</b></div><div class="creditos">Voz gerada com elevenlabs.io</div>
      </div>
      <div class="lobby-dir">
        <div class="apres">${apres()}<div class="balao" id="apres-frase">${esc(fraseTV())}</div></div>
        <div class="desfile">${jogadores.map((j, i) => `<div class="vaga cheia ${j.ausente ? 'fora' : ''}" data-jid="l-${j.id}" style="--i:${i}">${figura(j.cor, 'var(--fig)')}${j.ausente ? BIFANA_FORA : ''}<span class="nome">${esc(j.nome)}</span></div>`).join('')}${livres.map((c, i) => `<div class="vaga" style="--i:${i + n}">${figura(c, 'var(--fig)', 'sombra')}</div>`).join('')}</div>
        <div class="definicoes">
          <span class="rotulo">Duração</span>
          <div class="duracoes">${[['curta', 'Curta · 5 rondas'], ['normal', 'Normal · 8'], ['longa', 'Longa · 11']].map(([k, t]) => `<button data-acao="duracao" data-v="${k}" class="${dur === k ? 'ativa' : ''}">${t}</button>`).join('')}</div>
          ${sala.nivel ? `<span class="rotulo">Perguntas</span>
          <div class="duracoes">${[['facil', 'Fáceis'], ['normal', 'Normais'], ['dificil', 'Difíceis']].map(([k, t]) => `<button data-acao="nivel" data-v="${k}" class="${sala.nivel === k ? 'ativa' : ''}">${t}</button>`).join('')}</div>` : ''}
          <span class="rotulo">Ecrã</span>
          <div class="duracoes"><button data-acao="opcao-tv" data-v="carrega.voz" class="${opcaoTV('carrega.voz', true) ? 'ativa' : ''}">Voz do apresentador</button><button data-acao="opcao-tv" data-v="carrega.musica" class="${opcaoTV('carrega.musica', true) ? 'ativa' : ''}">Música do arraial</button><button data-acao="opcao-tv" data-v="carrega.3d" class="${quer3D() ? 'ativa' : ''}">Minijogos 3D${palco?.ritmo && palco.modo === '3d' ? ` · ${palco.ritmo}/s` : ''}</button></div>
          <span class="rotulo">Extras</span>
          <div class="duracoes"><button data-acao="minijogos" data-v="${sala.minijogos === false ? 1 : 0}" class="${sala.minijogos !== false ? 'ativa' : ''}">Minijogos</button><button data-acao="casa-abrir">Perguntas da casa${local.casa ? ` (${local.casa.length})` : ''}</button><button data-acao="distancia" class="${sala.distancia ? 'ativa' : ''}">Jogar à distância</button><button data-acao="opcao-tv" data-v="carrega.graca" class="${opcaoTV('carrega.graca', true) ? 'ativa' : ''}">Piadas</button></div>
        </div>
        <div class="lobby-comecar"><button class="botao comecar" data-acao="comecar" ${n ? '' : 'disabled'}>Começar a festa</button>
          ${chefe ? `<span class="suave"><b>${esc(chefe.nome)}</b> também pode começar no telemóvel.</span>` : ''}</div>
      </div>
    </div>${local.casaAberta ? painelCasa() : ''}</div>`;
  if (!local.casa && !local.casaPedido) carregarCasa();
}

// Perguntas da casa: o anfitrião escreve perguntas sobre o grupo (a certa é a primeira)
async function carregarCasa() {
  local.casaPedido = true;
  const { data } = await sb.rpc('cr_casa_lista', { p_code: code });
  local.casa = Array.isArray(data) ? data : [];
  local.casaPedido = false;
  if (sala?.fase === 'espera') render(true);
}
function painelCasa() {
  const r = local.casaRascunho || {};
  const campo = (id, ph, max) => `<input class="campo" id="${id}" maxlength="${max}" placeholder="${ph}" value="${esc(r[id] || '')}" autocomplete="off">`;
  return `<div class="painel-fundo"><div class="painel" role="dialog" aria-label="Perguntas da casa">
    <div style="display:flex;justify-content:space-between;align-items:center"><h2>Perguntas da casa</h2><button class="botao secundario" data-acao="casa-fechar">Fechar</button></div>
    <p class="suave">Perguntas sobre o vosso grupo. Entram nas rondas de quatro opções, misturadas com as outras.</p>
    <div class="casa-form">${campo('casa-texto', 'A pergunta (ex.: Quem chega sempre atrasado?)', 160)}
      <div class="casa-ops">${campo('casa-o0', 'Resposta certa', 60)}${campo('casa-o1', 'Errada', 60)}${campo('casa-o2', 'Errada', 60)}${campo('casa-o3', 'Errada', 60)}</div>
      <div style="display:flex;gap:12px;align-items:center"><button class="botao" data-acao="casa-juntar">Juntar pergunta</button><span class="erro">${esc(local.casaErro || '')}</span></div></div>
    <div class="casa-lista">${(local.casa || []).map((q) => `<div class="casa-item"><div><strong>${esc(q.texto)}</strong><div class="suave"><span style="color:var(--verde)">${esc(q.opcoes[0])}</span> · ${q.opcoes.slice(1).map(esc).join(' · ')}</div></div>
      <button class="botao secundario" data-acao="casa-apagar" data-v="${q.id}" aria-label="Apagar">Apagar</button></div>`).join('') || '<p class="suave">Ainda não há perguntas da casa.</p>'}</div>
  </div></div>`;
}

const ordenar = (lista) => [...lista].sort((a, b) => ((b.altura ?? -1) - (a.altura ?? -1)) || (pontosDe(b) - pontosDe(a)));
const CAMP = (tipo) => tipo === 'campainha' || tipo === 'baile' || tipo === 'risca';
const TODOS = (tipo) => tipo && !CAMP(tipo);
const PALAVRA_MS = 600;

function palavrasDQD(texto, t) {
  const pal = String(texto || '').trim().split(/\s+/);
  const k = Math.max(0, Math.min(pal.length, Math.floor((t - sala.abre_em) / PALAVRA_MS) + 1));
  const vale = pal.length > 1 ? Math.round((500 - (400 * (Math.max(1, k) - 1)) / (pal.length - 1)) / 10) * 10 : 500;
  return { mostrado: pal.slice(0, k).join(' '), completo: k >= pal.length, vale };
}

function valeDesfolhada(t) {
  const el = t - sala.abre_em;
  return el < 4000 ? 400 : el < 8000 ? 250 : 100;
}

// Bocas do apresentador: varia de pergunta para pergunta, mas não muda a meio de cada uma
function boca(lista, extra = 0) { return lista[Math.abs((sala?.seq || 0) * 5 + (sala?.pergunta?.id || 0) + extra) % lista.length]; }
function bocaEspera(resp, eleg) {
  if (resp >= eleg && eleg > 0) return boca(['Está tudo! Vamos lá ver essa desgraça.', 'Já responderam todos. Preparem o lencinho.', 'Todos? Então segurem-se.']);
  if (eleg > 2 && resp === eleg - 1) return boca(['Só falta uma pessoa. Não há pressa, a bifana é que arrefece.', 'Falta um! Toda a gente a olhar para essa pessoa, já.', 'Só falta um. Está a ligar à mãe, de certeza.']);
  if (resp > 0) return boca(['Já há respostas. Os outros estão a pedir ajuda à avó?', 'Há gente rápida nesta mesa. E há o resto.', 'Uns já responderam, outros ainda vão a meio da pergunta.', 'Quem já respondeu pode ir buscar uma fartura.'], resp);
  return boca(['Então? Isto não é a fila das farturas, andem lá!', 'Pensem bem. Ou não pensem, que eu também não penso.', 'Quem não sabe faz cara de quem sabe.', 'O meu primo de Barcelos já tinha respondido.', 'Esta até o manjerico sabe.', 'Não vale perguntar ao vizinho do lado.']);
}
function fraseApres() {
  const e = sala.estado || {};
  const t = agora();
  const eleg = e.elegiveis || jogadores.length;
  if (sala.fase === 'pergunta') {
    if (t < sala.abre_em) return e.intro ? 'Todos prontos? Aí vai!' : 'Atenção…';
    if (e.tipo === 'falta_de_luz') return 'Quem é que tem fósforos? Leiam depressa!';
    if (e.tipo === 'sardinha' && e.fugiu) return `${nomeDe(e.fugiu)} fugiu e a sardinha saltou para ${nomeDe(e.portador)}!`;
    if (e.tipo === 'sardinha') return `A sardinha está a escaldar na mão de ${nomeDe(e.portador)}. Responde depressa!`;
    if (e.tipo === 'rifa' && t < e.pergunta_em) return 'Comprem as vossas rifas! Quem arrisca mais?';
    if (e.tipo === 'a_olho') return boca(['A olho, como a minha avó media o arroz.', 'Atirem um número. O mais perto leva a taça.', 'Ninguém sabe ao certo. Arrisquem!']);
    if (e.tipo === 'procissao') return boca(['Ponham a procissão em ordem! O andor não espera.', 'Um de cada vez e sem empurrar, que isto é uma procissão.']);
    if (e.tipo === 'diz_que_diz') return `Diz que diz… quem arrisca agora leva ${palavrasDQD(sala.pergunta?.texto, t).vale}.`;
    if (e.tipo === 'desfolhada') return `As opções estão a cair. Agora vale ${valeDesfolhada(t)}.`;
    if (TODOS(e.tipo)) return bocaEspera(e.respondidos || 0, eleg);
    if (e.respondente) return `${nomeDe(e.respondente)}, desembucha!`;
    if (e.tipo === 'baile' && local.semMusica === sala.seq) return 'Esta música não quis tocar. Passamos à próxima!';
    if (e.tipo === 'baile' && !e.ultimo_erro) return 'Música, maestro! Quem a conhecer, carrega!';
    if (e.tipo === 'risca' && !e.ultimo_erro) return 'O que é que estou a desenhar? Quem souber, carrega!';
    if (e.ultimo_erro && dedoRapido(e)) return `${nomeDe(e.ultimo_erro.jogador)}! ${BOCAS[dedoRapido(e)]}`;
    if (e.ultimo_erro) return boca([`Errado! ${nomeDe(e.ultimo_erro.jogador)} fica de fora. Mais alguém?`, `Nem perto, ${nomeDe(e.ultimo_erro.jogador)}. Quem é que salva isto?`, `Ai, ${nomeDe(e.ultimo_erro.jogador)}… Quem sabe mesmo?`]);
    return 'Quem souber, carrega!';
  }
  const g = gracaDoResultado(); if (g && e.tipo !== 'sardinha' && !e.pregador && !e.ladrao) return (g.id ? `${nomeDe(g.id)}! ` : '') + BOCAS[g.k];
  if (e.vencedor) return boca([`${nomeDe(e.vencedor)} acertou! Mais 200 para a conta.`, `Certo! ${nomeDe(e.vencedor)} anda a estudar às escondidas.`, `É isso mesmo! 200 pontos para ${nomeDe(e.vencedor)}.`]);
  if (e.tipo === 'sardinha') {
    if (e.queimou) return `A sardinha queimou na mão de ${nomeDe(e.queimou)}! Menos 300.`;
    if (e.passado_a) return `${nomeDe(e.portador)} atirou a sardinha a ${nomeDe(e.passado_a)}!`;
    if (e.acertou) return `${nomeDe(e.portador)} acertou! Para quem vai a sardinha?`;
    return `${nomeDe(e.portador)} errou e a sardinha continua a escaldar-lhe as mãos.`;
  }
  if (e.tipo === 'partida') {
    if (e.pregou) return `${nomeDe(e.pregou.de)} pregou uma partida a ${nomeDe(e.pregou.vitima)}: ${e.pregou.modo === 'trocar' ? 'botões trocados' : 'uma opção tapada'} na próxima!`;
    if (e.pregador) return `${nomeDe(e.pregador)} foi o mais rápido e está a preparar uma partida…`;
  }
  if (e.tipo === 'a_olho') {
    const p0 = (e.palpites || [])[0];
    return p0 ? `${nomeDe(p0.id)} foi quem chegou mais perto.` : 'Ninguém arriscou um palpite.';
  }
  if (e.tipo === 'carteirista') {
    if (e.roubo) return `${nomeDe(e.roubo.para)} meteu a mão no bolso de ${nomeDe(e.roubo.de)}: 200 pontos!`;
    if (e.ladrao) return `${nomeDe(e.ladrao)} foi o mais rápido e é o carteirista. Está a escolher a vítima…`;
  }
  if (e.tipo === 'pau_de_sebo') {
    const caidos = jogadores.filter((j) => j.altura != null && j.altura <= 0 && (e.alturas || {})[j.id] != null);
    if (caidos.length) return `${caidos.map((j) => j.nome).join(' e ')} ${caidos.length > 1 ? 'caíram' : 'caiu'} do mastro!`;
    return (e.acertaram || []).length ? 'Quem acertou agarrou-se ao mastro; os outros escorregaram.' : 'Toda a gente escorregou!';
  }
  if (TODOS(e.tipo)) {
    const n = (e.acertaram || []).length;
    if (!n) return boca(['Ninguém acertou. Que vergonha para o arraial!', 'Zero certas. Vou fingir que não vi.', 'Nem uma! Vão mas é comer uma bifana.']);
    if (n === jogadores.length) return boca(['Toda a gente acertou. Esta estava fácil.', 'Todos certos? Alguém andou a espreitar.', 'Muito bem! Até parecem inteligentes.']);
    if (n === 1) return boca([`Só ${nomeDe(e.acertaram[0])} acertou. Palmas!`, `${nomeDe(e.acertaram[0])} salvou a honra do arraial.`]);
    return boca([`${n} acertaram. O resto vai lavar a loiça.`, `${n} certas. Os outros estavam a olhar para as sardinhas?`, `Muito bem, vocês ${n}. Os outros já sabem para a próxima.`]);
  }
  return 'Ninguém acertou. Fica para a próxima.';
}

function mastros(destaque) {
  const comAltura = jogadores.filter((j) => j.altura != null);
  const max = Math.max(100, ...comAltura.map((j) => Number(j.altura)));
  return `<div class="mastros">${jogadores.map((j) => {
    const h = Math.max(0, Number(j.altura ?? 0));
    const d = (sala.estado?.alturas || {})[j.id];
    return `<div class="mastro ${j.ausente ? 'fora' : ''} ${h <= 0 ? 'caiu' : ''} ${j.id === destaque ? 'destaque' : ''}">
      <div class="pau"><div class="quem" data-jid="m-${j.id}" style="bottom:calc((100% - var(--fig)) * ${(h / max).toFixed(3)})">${figura(j.cor, 'var(--fig)', '', humorDe(j.id))}</div></div>
      <div class="nome">${esc(j.nome)}</div><div class="suave">${j.ausente && h > 0 ? 'foi à bifana · ' : ''}${h <= 0 ? 'caiu' : Math.round(h) + ' m'}${sala.fase === 'resultado' && d != null ? ` <span style="color:${d > 0 ? 'var(--verde)' : 'var(--vermelho)'}">${d > 0 ? '✓ +' : '✗ '}${d}</span>` : ''}</div></div>`;
  }).join('')}</div>`;
}

function tvJogo() {
  const e = sala.estado || {};
  const ronda = sala.plano?.[sala.ronda] || {};
  const tipo = TIPOS[e.tipo] || TIPOS.aquecimento;
  const t = agora();
  const topo = topoTV(`${emblema(e.tipo, 'mini')}RONDA ${sala.ronda + 1} · ${tipo.nome.toUpperCase()}`, `Pergunta ${sala.pergunta_n} de ${ronda.n || '?'}`, sala.fase === 'resultado' && !porEscolher(e));
  const palcoApres = () => `<div class="apres-palco"><div class="balao" id="apres-frase">${esc(fraseTV())}</div>${apres()}</div>`;
  const pergunta = (txt, id = '') => { const n = String(id ? sala.pergunta?.texto : txt || '').length; return `<h2 class="pergunta ${n <= 42 ? 'curta' : n > 95 ? 'longa' : ''}" ${id ? `id="${id}"` : ''}>${esc(txt)}</h2>`; };
  const rodape = e.tipo === 'pau_de_sebo' && !(e.intro && agora() < sala.abre_em) ? mastros(e.respondente) : jogadoresTV(e.respondente);

  if (sala.fase === 'pergunta' && aExplicar()) {
    const ps = PASSOS[e.tipo] || [tipo.regra];
    app.innerHTML = `<div class="tv">${topo}
      <div class="ecra-centro intro aula"><div class="raios" aria-hidden="true"></div>
        <div class="aula-cab">${emblema(e.tipo, 'grande')}<div><span class="rotulo">Ronda ${sala.ronda + 1} · ${e.tipo === 'sardinha' ? 'até queimar' : `${ronda.n} perguntas`}</span><h2>${tipo.nome}</h2></div></div>
        <ol class="passos">${ps.map((x, i) => `<li style="--i:${i}"><b>${i + 1}</b><span>${esc(x)}</span></li>`).join('')}</ol>
        ${esperaTV()}
      </div>${rodape}</div>`;
    if (document.activeElement === document.body) app.querySelector('[data-acao="pronto"]')?.focus({ preventScroll: true });
    return;
  }
  if (sala.fase === 'pergunta' && t < sala.abre_em) {
    const intro = e.intro;
    app.innerHTML = `<div class="tv">${topo}
      <div class="ecra-centro intro"><div class="raios" aria-hidden="true"></div>
        ${intro ? `${emblema(e.tipo, 'grande')}<div class="suave rotulo">Ronda ${sala.ronda + 1}</div><h2>${tipo.nome}</h2>` : `<h2>Pergunta ${sala.pergunta_n}</h2>`}
        <div class="apres">${apres()}<div class="balao">${esc(fraseApres())}</div></div>
        <div class="contagem" id="contagem"></div>
      </div>${rodape}</div>`;
    agendar(sala.abre_em - t);
    return;
  }

  const p = sala.pergunta || { opcoes: [] };
  if (!p.opcoes) p.opcoes = [];
  const resultado = sala.fase === 'resultado';
  const certa = e.certa;
  const escuro = e.tipo === 'falta_de_luz' && !resultado;
  const removidas = e.removidas || [];
  const opcoes = p.opcoes.map((o, i) => {
    let cls = resultado ? (i === certa ? 'certa' : 'apagada') : '';
    if (!resultado && removidas.includes(i)) cls = 'caiu';
    const txt = removidas.includes(i) && !resultado ? 'caiu' : esc(o);
    return `<div class="opcao ${cls}" style="--i:${i}"><span class="letra" style="background:${OPCORES[i]}">${LETRAS[i]}</span><span>${txt}</span></div>`;
  }).join('');

  let lado = '';
  if (CAMP(e.tipo) && (e.ordem || []).length) {
    lado = `<div class="cartao"><span class="rotulo">Ordem dos toques</span>
      ${e.ordem.slice(0, 5).map((o, i) => `<div class="linha-ordem"><span class="pos" style="color:${i ? 'var(--suave)' : 'var(--amarelo)'}">${i + 1}.º</span>
      <span class="nome">${esc(o.nome)}</span><span class="suave">${i ? '+' + ((o.ms - e.ordem[0].ms) / 1000).toFixed(3).replace('.', ',') : (o.ms / 1000).toFixed(3).replace('.', ',')} s</span></div>`).join('')}</div>`;
  } else if (TODOS(e.tipo) && !resultado) {
    lado = `<div class="cartao"><span class="rotulo">Respostas</span><div class="grande">${e.respondidos || 0}<span class="suave" style="font-size:.5em"> / ${e.elegiveis || jogadores.length}</span></div></div>`;
  } else if (resultado && TODOS(e.tipo) && e.tipo !== 'pau_de_sebo') {
    const g = Object.entries(e.ganhos || {}).sort((a, b) => b[1] - a[1]);
    if (g.length) lado = `<div class="cartao"><span class="rotulo">Pontos desta pergunta</span>${g.slice(0, 6).map(([id, v]) => `<div class="linha-ordem"><span class="nome">${esc(nomeDe(id))}</span><span style="color:${v > 0 ? 'var(--verde)' : 'var(--vermelho)'};font-weight:700">${v > 0 ? '+' : ''}${v}</span></div>`).join('')}</div>`;
  }

  let enunciado;
  const antesRifa = e.tipo === 'rifa' && !resultado && t < e.pergunta_em;
  if (antesRifa) {
    agendar(e.pergunta_em - t);
    const ap = e.apostas || {};
    app.innerHTML = `<div class="tv">${topo}
      <div class="ecra-centro"><div class="rotulo">Tema da rifa</div><h2>${esc(p.tema)}</h2>
        <div class="apres">${apres()}<div class="balao">${esc(fraseApres())}</div></div>
        <div class="jogadores ${jogadores.length > 5 ? 'muitos' : ''}" style="width:calc(92 * var(--u))">${ordenar(jogadores).map((j) => `<div class="jog">${avatar(j.cor, 'var(--av)')}<div class="info"><span class="nome">${esc(j.nome)}</span><span class="pts">${ap[j.id] != null ? ap[j.id] + ' em rifas' : '…'}</span></div></div>`).join('')}</div>
        <div class="grande" id="contagem-rifa"></div></div></div>`;
    return;
  }
  if (e.formato === 'numero') {
    const extra = resultado ? `<div class="grande" style="color:var(--verde)">${fmtNum(e.valor_certo)}${p.unidade ? ' <span style="font-size:.5em">' + esc(p.unidade) + '</span>' : ''}</div>` : `<p class="suave" style="font-size:1.3em;margin:0">Escrevam o palpite no telemóvel${p.unidade ? ' (em ' + esc(p.unidade) + ')' : ''}.</p>`;
    app.innerHTML = `<div class="tv">${topo}<div class="meio"><div class="esq"><span class="tema">${esc(p.tema)}</span>${pergunta(p.texto)}
      ${resultado ? '' : `<div class="tempo"><div class="trilho"><div class="enchimento" id="barra"></div></div><span class="seg" id="seg"></span></div>`}${extra}
      ${resultado ? `<div class="cartao palpites"><span class="rotulo">Palpites</span>${(e.palpites || []).slice(0, 5).map((x) => `<div class="linha-ordem">${avatar(jogadores.find((j) => j.id === x.id)?.cor || CORES[0], 'calc(3 * var(--u))')}<span class="nome">${esc(nomeDe(x.id))}</span><span>${fmtNum(x.valor)}</span><span style="width:4em;text-align:right;color:var(--verde);font-weight:700">${x.pts ? '+' + x.pts : ''}</span></div>`).join('') || '<span class="suave">Ninguém respondeu.</span>'}</div>` : ''}
      </div><div class="dir">${resultado ? '' : lado}${palcoApres()}</div></div>${rodape}${pausaTV()}</div>`;
    atualizarTempos();
    return;
  }
  if (e.formato === 'ordem') {
    const certaOrd = e.ordem_certa || [];
    const itens = resultado
      ? certaOrd.map((i, k) => `<div class="opcao certa" style="--i:${k}"><span class="letra" style="background:${OPCORES[i]}">${k + 1}</span><span>${esc(p.opcoes[i])}</span></div>`).join('')
      : p.opcoes.map((o, i) => `<div class="opcao" style="--i:${i}"><span class="letra" style="background:${OPCORES[i]}">${LETRAS[i]}</span><span>${esc(o)}</span></div>`).join('');
    app.innerHTML = `<div class="tv">${topo}<div class="meio"><div class="esq"><span class="tema">${esc(p.tema)}</span>${pergunta(p.texto)}
      ${resultado ? '' : `<div class="tempo"><div class="trilho"><div class="enchimento" id="barra"></div></div><span class="seg" id="seg"></span></div>`}
      <div class="opcoes ${resultado ? 'procissao' : ''}">${itens}</div></div>
      <div class="dir">${lado}${palcoApres()}</div></div>${rodape}${pausaTV()}</div>`;
    atualizarTempos();
    return;
  }
  if (e.tipo === 'sardinha') {
    const dono = e.queimou || e.passado_a || e.portador;
    const jd = jogadores.find((j) => j.id === dono);
    lado = `<div class="cartao" style="align-items:center;text-align:center"><span class="rotulo">${e.queimou ? 'Queimou-se' : 'A sardinha está com'}</span><div class="dono-sardinha">${jd ? avatar(jd.cor, 'calc(5.4 * var(--u))') : ''}${SARDINHA}</div><strong style="font-size:1.5em">${esc(nomeDe(dono))}</strong></div>`;
  }
  if (e.partida && !resultado) {
    lado += `<div class="cartao"><span class="rotulo">Partida em curso</span><span>${esc(nomeDe(e.partida.vitima))} tem ${e.partida.modo === 'trocar' ? 'os botões trocados' : 'uma opção tapada'}.</span></div>`;
  }
  if (e.formato === 'musica') enunciado = `<div class="baile"><div class="disco ${resultado ? '' : 'a-tocar'}"></div><h2 class="pergunta">${resultado ? 'Era esta!' : 'Que música é esta?'}</h2></div>`;
  else if (e.formato === 'desenho') enunciado = `<div class="folha">${desenhoSvg(resultado)}</div>`;
  else if (e.tipo === 'diz_que_diz' && !resultado) enunciado = pergunta(palavrasDQD(p.texto, t).mostrado, 'dqd');
  else enunciado = pergunta(p.texto);

  app.innerHTML = `<div class="tv ${escuro ? 'apagao' : ''}">${topo}
    <div class="meio">
      <div class="esq">
        <span class="tema">${escuro ? '' : esc(p.tema)}</span>
        ${enunciado}
        ${resultado ? '' : `<div class="tempo"><div class="trilho"><div class="enchimento" id="barra"></div></div><span class="seg" id="seg"></span></div>`}
        <div class="opcoes">${opcoes}</div>
        ${escuro ? '<div class="breu" aria-hidden="true"><i></i></div>' : ''}
      </div>
      <div class="dir">
        ${lado}
        ${palcoApres()}
      </div>
    </div>
    ${rodape}${pausaTV()}</div>`;
  atualizarTempos();
}

// Cada prémio do pódio aparece primeiro em grande, a meio da TV, e só depois voa para junto de quem o ganhou
const PREMIO_DE = [4100, 3700, 3700]; const premioAte = (i) => [8000, 6700, 6700][i] + maisRaro(i); const PREMIO_VOO = 750;
function premioGrande() {
  const d = visto(); const T = temposFim(); if (T.antigo) return null;
  for (let i = 0; i < Math.min(3, jogadores.length); i++) if (d >= T[i] + PREMIO_DE[i] && d < T[i] + premioAte(i) + PREMIO_VOO) return { i, voa: d >= T[i] + premioAte(i) };
  return null;
}
const premioEntregue = (i) => !!temposFim().antigo || visto() >= temposFim()[i] + premioAte(i) + PREMIO_VOO - 60;
const fraseDoPremio = (i, n) => (raro(i) ? `Este quase nunca sai! ${n} leva ${PREMIO[premioDe(i)]}!` : [`Palmas para ${n}! Leva ${PREMIO[premioDe(0)]} e a fama até ao próximo arraial.`, `${n} leva ${PREMIO[premioDe(1)]}. Foi por um triz!`, `${n} leva ${PREMIO[premioDe(2)]}. Já não vai de mãos a abanar.`][i]);
function mostrarPremio() {
  const el = document.getElementById('premio-gr'); if (!el) return;
  const g = premioGrande();
  document.querySelectorAll('[data-lugar]').forEach((l) => l.classList.toggle('com-premio', premioEntregue(Number(l.dataset.lugar))));
  if (!g) { if (el.dataset.i) { el.dataset.i = ''; el.className = 'premio-gr'; } return; }
  const im = el.querySelector('.pg-img');
  if (el.dataset.i !== String(g.i)) {
    const n = ordenar(jogadores)[g.i].nome;
    el.dataset.i = g.i; im.style.transform = '';
    im.src = `img/premio-${premioDe(g.i)}.webp`;
    el.querySelector('.pg-nome').textContent = PREMIO[premioDe(g.i)];
    el.querySelector('.pg-quem').textContent = `para ${n}`;
    el.className = `premio-gr ${raro(g.i) ? 'raro' : ''}`; void el.offsetWidth; el.classList.add('grande');
    const frase = document.getElementById('apres-frase'); const diga = () => { if (frase?.isConnected && el.dataset.i === String(g.i)) frase.textContent = fraseDoPremio(g.i, n); };
    if (frase && raro(g.i) && !g.voa) { frase.textContent = 'Esperem lá… Este é dos grandes!'; setTimeout(diga, 1300); } else diga();
    if (comVoz()) diz([...new Set([raro(g.i) ? 'grande' : '', falaPremio(premioDe(g.i)), g.i ? '' : 'palmas'])]);
    if (!g.voa && raro(g.i)) { brilhos(); fogoDeArtificio(6000); setTimeout(() => festa(...centroDe('#premio-gr .pg-caixa'), 150, 1.5), 950); }
    else if (!g.voa) { tocarSom(0); setTimeout(() => festa(...centroDe('#premio-gr .pg-img'), 50, 1.1), 250); }
  }
  if (g.voa && !el.classList.contains('voa')) {
    const a = im.getBoundingClientRect(); const b = document.querySelector(`.p${g.i} .premio-p`)?.getBoundingClientRect();
    el.classList.add('voa');
    if (b?.width) im.style.transform = `translate(${(b.left + b.width / 2 - a.left - a.width / 2).toFixed(1)}px, ${(b.top + b.height / 2 - a.top - a.height / 2).toFixed(1)}px) scale(${(b.height / a.height).toFixed(3)})`;
  }
}
function etapaFim() {
  const d = visto(); const T = temposFim(); const n = jogadores.length;
  if (d >= T[6]) return 'fica';
  if (d >= T[5]) return 't1';
  if (d >= T[4]) return 't0';
  if (d >= T[0]) return 'l0';
  if (d >= T[3]) return 'rufo';
  if (n >= 2 && d >= T[1]) return 'l1';
  if (n >= 3 && d >= T[2]) return 'l2';
  if (d >= T.abre) return 'cortina';
  for (let i = 0; i < n - 3; i++) if (d >= T[7 + i]) return 'c' + i;
  return 'abre';
}
function cenaFim(etapa) {
  const ord = ordenar(jogadores);
  const nome = (i) => ord[i]?.nome || '';
  if (etapa === 't0' || etapa === 't1') {
    const x = titulosFim()[Number(etapa[1])]; const T = TITULOS[x.t]; const n = nomeDe(x.id);
    return { titulo: `${T.nome}: ${n}`, frase: T.f(n, x.v), pose: etapa === 't0' ? 'feliz' : 'vitoria' };
  }
  if (etapa === 'fica') return { titulo: `${nome(0)} ganhou!`, frase: 'E pronto, está tudo entregue. Quem quer a desforra?', pose: 'normal' };
  if (etapa === 'l0') return { titulo: `${nome(0)} ganhou!`, frase: premioEntregue(0) ? fraseDoPremio(0, nome(0)) : `É ${nome(0)}! E o prémio é…`, pose: 'vitoria' };
  if (etapa === 'rufo') return { titulo: 'E o 1.º lugar é…', frase: 'Rufem os tambores…', pose: 'surpresa' };
  if (etapa === 'l1') return { titulo: `2.º lugar: ${nome(1)}`, frase: premioEntregue(1) ? fraseDoPremio(1, nome(1)) : `Uma salva de palmas! E o prémio de ${nome(1)} é…`, pose: 'feliz' };
  if (etapa === 'cortina') return { titulo: 'E agora, o pódio!', frase: 'Abram a cortina!', pose: 'vitoria' };
  if (etapa[0] === 'c') {
    const i = Number(etapa[1]) + 3; const n = nome(i); const c = consoloDe(ord[i].id);
    return { titulo: `${i + 1}.º lugar: ${n}`, frase: c ? CONSOLO[c](n) : `Uma grande salva de palmas para ${n}!`, pose: Number(etapa[1]) % 2 ? 'normal' : 'feliz' };
  }
  if (etapa === 'l2') return { titulo: `3.º lugar: ${nome(2)}`, frase: premioEntregue(2) ? fraseDoPremio(2, nome(2)) : `Palmas! E ${nome(2)} leva para casa…`, pose: 'feliz' };
  return { titulo: 'Os prémios da quermesse', frase: 'Chegou a hora! Quem leva o quê?', pose: 'normal' };
}
const cortinaFechada = (etapa) => etapa === 'abre' || etapa === 'rufo' || /^c\d/.test(etapa);
const consolosAVista = (etapa) => etapa === 'abre' || /^c\d/.test(etapa);
const depoisDoVencedor = (etapa) => ['l0', 't0', 't1', 'fica'].includes(etapa);
function tvFim() {
  const ord = ordenar(jogadores);
  const final = ord.some((j) => j.altura != null);
  const etapa = etapaFim(); const c = cenaFim(etapa); const d = visto(); const T = temposFim();
  const marca = (j) => (final ? (j.altura > 0 ? Math.round(j.altura) + ' m no mastro' : 'caiu do mastro') : j.pontos + ' pontos');
  const lugar = (i) => ord[i] ? `<div class="lugar-p p${i} ${raro(i) ? 'raro' : ''} ${d >= T[i] ? 'revelado' : ''} ${premioEntregue(i) ? 'com-premio' : ''}" data-lugar="${i}">
      <div class="fig-p">${figura(ord[i].cor, '100%', '', i ? 'feliz' : 'vitoria')}<img class="premio-p" src="img/premio-${premioDe(i)}.webp" alt="${PREMIO[premioDe(i)]}" draggable="false"></div>
      <div class="placa"><b>${i + 1}.º</b><span class="nome ${ord[i].nome.length > 12 ? 'maior' : ''}">${esc(ord[i].nome)}</span><small>${marca(ord[i])}</small></div></div>` : '';
  const cortina = '<img class="ct-m" src="img/cortina.webp" alt="" draggable="false">';
  app.innerHTML = `<div class="tv">
    <div class="fim-tv ${d < 400 ? 'chega' : ''}" data-etapa="${depoisDoVencedor(etapa) ? 'l0' : etapa}" data-cortina="${cortinaFechada(etapa) ? 'fechada' : 'aberta'}" data-parte="${consolosAVista(etapa) ? 'consolos' : 'podio'}"><div class="raios" aria-hidden="true"></div>
      <div class="ct" aria-hidden="true"><div class="ct-lado">${cortina}</div><div class="ct-lado espelho">${cortina}</div>
        <img class="ct-boca" src="img/cortina-boca.webp" alt="" draggable="false"><img class="ct-sanefa" src="img/cortina-sanefa.webp" alt="" draggable="false"></div>
      <img class="ct-foco" src="img/foco.webp" alt="" draggable="false">
      <div class="premio-gr" id="premio-gr" data-i=""><b class="pg-selo">Grande prémio!</b><div class="pg-caixa"><i class="pg-raios" aria-hidden="true"></i><img class="pg-img" src="img/premio-${premioDe(0)}.webp" alt="" draggable="false"></div><b class="pg-nome"></b><span class="pg-quem"></span></div>
      <h2 class="vencedor ${c.titulo.length > 29 ? 'comprido' : ''}" id="fim-titulo">${esc(c.titulo)}</h2>
      <div class="fim-apres"><div class="balao" id="apres-frase">${esc(c.frase)}</div>${apres(c.pose)}</div>
      <div class="palco-podio"><img class="podio-img" src="img/podio.webp" alt="" draggable="false">${[1, 2, 0].map(lugar).join('')}</div>
      ${ord.length > 3 ? `<div class="fim-cons" data-n="${ord.length - 3}">${ord.slice(3).map((j, i) => `<div class="cons-p ${d >= T[7 + i] ? 'revelado' : ''}" data-cons="${i}">
        <div class="cons-fig">${figura(j.cor, '100%', '', d >= T[7 + i] ? 'feliz' : '')}${consoloDe(j.id) ? `<img class="premio-p" src="img/premio-${consoloDe(j.id)}.webp" alt="" draggable="false">` : ''}</div>
        <div class="placa"><b>${i + 4}.º</b><span class="nome">${esc(j.nome)}</span>${consoloDe(j.id) ? `<small>${PREMIO[consoloDe(j.id)]}</small>` : ''}</div></div>`).reverse().join('')}</div>` : ''}
      <div class="fim-dir">${ord.length > 3 ? `<div class="cartao resto"><span class="rotulo">Também deram luta</span>${ord.slice(3).map((j, i) => `<div class="linha-ordem">${avatar(j.cor, 'calc(2.6 * var(--u))')}<span class="nome ${j.nome.length > 12 ? 'maior' : j.nome.length > 8 ? 'longo' : ''}">${i + 4}.º ${esc(j.nome)}</span>${consoloDe(j.id) ? `<img class="consolo-i" src="img/premio-${consoloDe(j.id)}.webp" alt="">` : ''}</div>`).join('')}</div>` : ''}
        ${titulosFim().map((x, i) => { const j = jogadores.find((o) => o.id === x.id); return `<div class="cartao titulo-p ${d >= T[4 + i] ? 'revelado' : ''}" data-titulo="${i}"><img src="img/titulo-${x.t}.webp" alt="" draggable="false"><div><span class="rotulo">${TITULOS[x.t].nome}</span><b>${avatar(j.cor, 'calc(2.4 * var(--u))')}<span class="nome ${j.nome.length > 12 ? 'maior' : j.nome.length > 9 ? 'longo' : ''}">${esc(j.nome)}</span></b></div></div>`; }).join('')}
        <button class="botao-tv outra ${depoisDoVencedor(etapa) ? '' : 'escondido'}" data-acao="outra">Jogar outra vez</button></div>
    </div></div>`;
}
// Corre a cada 100 ms: revela os lugares na sua hora, com som, voz e festa
function atualizarFim() {
  const palco = document.querySelector('.fim-tv');
  if (!palco) return;
  const etapa = etapaFim(); const T = temposFim(); const d = visto();
  document.querySelectorAll('[data-lugar]').forEach((el) => el.classList.toggle('revelado', d >= T[Number(el.dataset.lugar)]));
  document.querySelectorAll('[data-cons]').forEach((el) => {
    const ja = d >= T[7 + Number(el.dataset.cons)]; if (el.classList.toggle('revelado', ja) && ja) mudaPose(el.querySelector('.cab-corpo'), 'feliz');
  });
  document.querySelectorAll('[data-titulo]').forEach((el) => el.classList.toggle('revelado', d >= T[4 + Number(el.dataset.titulo)]));
  mostrarPremio();
  const k = `${sala.seq}:${etapa}`;
  if (local.fimEtapa === k) return;
  const primeira = !String(local.fimEtapa || '').startsWith(`${sala.seq}:`);
  local.fimEtapa = k;
  const c = cenaFim(etapa);
  palco.dataset.etapa = depoisDoVencedor(etapa) ? 'l0' : etapa;
  palco.dataset.cortina = cortinaFechada(etapa) ? 'fechada' : 'aberta';
  palco.dataset.parte = consolosAVista(etapa) ? 'consolos' : 'podio';
  const titulo = document.getElementById('fim-titulo'); const frase = document.getElementById('apres-frase'); const im = palco.querySelector('.apres-img');
  if (titulo) { titulo.textContent = c.titulo; titulo.classList.toggle('comprido', c.titulo.length > 29); titulo.classList.remove('bate'); void titulo.offsetWidth; titulo.classList.add('bate'); }
  if (frase) frase.textContent = c.frase;
  if (im) { im.dataset.pose = c.pose; im.src = `img/ap-${c.pose}.webp`; }
  palco.querySelector('.outra')?.classList.toggle('escondido', !depoisDoVencedor(etapa));
  if (primeira && depoisDoVencedor(etapa)) return; // página aberta já no fim
  vozFim(etapa);
  if (etapa === 't0' || etapa === 't1') { tocarSom(3); setTimeout(() => festa(...centroDe(`[data-titulo="${etapa[1]}"]`), 70), 300); }
  if (etapa === 'l1' || etapa === 'l2') { tocarSom(3); setTimeout(() => festa(...centroDe(`.p${etapa[1]} .fig-p`), 60), 350); }
  if (['abre', 'cortina', 'rufo', 'l0'].includes(etapa)) panoCorre(etapa === 'l0' ? 0.5 : 1.1);
  if (/^c\d/.test(etapa)) { badumtss(); setTimeout(() => festa(...centroDe(`[data-cons="${etapa[1]}"]`), 24, 0.7), 350); }
  if (etapa === 'rufo') rufo(T[0] - T[3]);
  if (etapa === 'l0') { fanfarra(); setTimeout(() => festa(...centroDe('.p0 .fig-p'), 160, 1.3), 300); fogoDeArtificio(12000); }
}
// Escala a subir, para quando sai um prémio raro
function brilhos() {
  try { const t = ctx().currentTime + 0.02; [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, k) => { nota(f, t + k * 0.09, 0.5, { vol: 0.1 }); nota(f * 2, t + k * 0.09, 0.3, { vol: 0.035 }); }); [1047, 1319, 1568].forEach((f) => nota(f, t + 0.78, 1.3, { vol: 0.08, tipo: 'triangle' })); } catch {}
}
// Rufo de tambor a crescer e fanfarra curta
function rufo(ms) {
  try {
    const a = ctx(); const t0 = a.currentTime + 0.02; const dur = ms / 1000;
    const buf = a.createBuffer(1, a.sampleRate * 0.05, a.sampleRate); const dd = buf.getChannelData(0);
    for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / dd.length);
    for (let t = 0; t < dur; t += 0.055) {
      const f = a.createBufferSource(); const g = a.createGain(); const lp = a.createBiquadFilter();
      f.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.value = 0.22 + 0.85 * (t / dur) ** 2;
      f.connect(lp); lp.connect(g); g.connect(a.destination); f.start(t0 + t);
    }
  } catch {}
}
// Ruído curto filtrado: serve para a cortina a correr e para os pratos
function sopro(t, dur, f0, f1, vol, tipo = 'bandpass') {
  const a = ctx(); const n = Math.ceil(a.sampleRate * dur); const buf = a.createBuffer(1, n, a.sampleRate); const dd = buf.getChannelData(0);
  for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
  const f = a.createBufferSource(); const g = a.createGain(); const q = a.createBiquadFilter();
  f.buffer = buf; q.type = tipo; q.frequency.setValueAtTime(f0, t); q.frequency.linearRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  f.connect(q); q.connect(g); g.connect(a.destination); f.start(t);
}
function panoCorre(dur) {
  try {
    const t = ctx().currentTime + 0.02;
    sopro(t, dur, 500, 1600, 0.34);
    for (let i = 0; i < 6; i++) nota(2600 + 180 * (i % 3), t + (dur * i) / 7, 0.05, { vol: 0.018, ataque: 0.002 }); // argolas no varão
  } catch {}
}
function badumtss() {
  try {
    const t = ctx().currentTime + 0.05;
    [[150, 0], [105, 0.16]].forEach(([f, d]) => { const o = nota(f, t + d, 0.22, { vol: 0.3, ataque: 0.002 }); o.frequency.exponentialRampToValueAtTime(f * 0.5, t + d + 0.2); });
    sopro(t + 0.36, 0.7, 7000, 5200, 0.14, 'highpass');
  } catch {}
}
function fanfarra() {
  try {
    const t = ctx().currentTime + 0.02;
    [[523, 0], [659, 0.14], [784, 0.28], [1047, 0.44]].forEach(([f, d]) => { nota(f, t + d, d > 0.4 ? 1.1 : 0.2, { tipo: 'sawtooth', vol: 0.09, ataque: 0.01 }); nota(f / 2, t + d, d > 0.4 ? 1.1 : 0.2, { tipo: 'triangle', vol: 0.14 }); });
  } catch {}
}

function atualizarTempos() {
  if (!sala) return;
  const t = agora();
  const e = sala.estado || {};
  const barra = document.getElementById('barra');
  const seg = document.getElementById('seg');
  if (barra && (sala.fase === 'pergunta' || sala.fase === 'minijogo')) {
    let fim = sala.fecha_em, ini = sala.abre_em;
    if (sala.fase === 'minijogo' && e.ver_ate) { if (t < e.ver_ate) fim = e.ver_ate; else ini = e.ver_ate; }
    if (e.tipo === 'rifa' && e.pergunta_em) ini = e.pergunta_em;
    if (e.respondente && e.resposta_ate) { fim = e.resposta_ate; ini = e.resposta_ate - 4000; }
    const resto = Math.max(0, fim - t);
    barra.style.width = `${Math.min(100, (resto / Math.max(1, fim - ini)) * 100)}%`;
    if (seg) seg.textContent = `${Math.ceil(resto / 1000)} s`;
  }
  const contR = document.getElementById('contagem-rifa');
  if (contR && e.pergunta_em) contR.textContent = Math.max(0, Math.ceil((e.pergunta_em - t) / 1000)) || '';
  const esp = document.getElementById('espera-seg');
  if (esp) { const n = String(segundosEspera()); if (esp.textContent !== n) esp.textContent = n; }
  const cont = document.getElementById('contagem');
  if (cont && sala.abre_em) {
    const n = Math.max(0, Math.ceil((sala.abre_em - t) / 1000)) || '';
    if (cont.textContent !== String(n)) {
      cont.textContent = n;
      cont.classList.remove('bate'); void cont.offsetWidth; cont.classList.add('bate');
      if (modo === 'tv' && n && n <= 3 && audio) nota(n === 1 ? 880 : 660, audio.currentTime + 0.01, 0.12, { tipo: 'triangle', vol: 0.06 });
    }
  }
  if (barra) barra.classList.toggle('pouco', ['pergunta', 'minijogo'].includes(sala.fase) && (Number(seg?.textContent?.replace(/\D/g, '')) || 99) <= 5);
  document.querySelectorAll('.apres-img').forEach((im) => {
    const src = `img/ap-${im.dataset.pose}.webp`;
    if (!im.src.endsWith(src)) im.src = src;
  });
  if (modo === 'tv') { prepararCortina(); if (sala.fase === 'espera') animaLobby(); }
  prepararGente(modo === 'tv' ? jogadores : [eus()]);
  if (modo === 'tv' && sala.fase === 'fim') atualizarFim();
  const avisoSom = document.getElementById('aviso-som');
  if (avisoSom) avisoSom.hidden = visto() < 1500 || audio?.state === 'running';
  const svgD = document.getElementById('desenho');
  if (svgD && sala.fase === 'pergunta') {
    const ps = svgD.querySelectorAll('path');
    const dur = 15000 / Math.max(1, ps.length);
    ps.forEach((el, i) => {
      const prog = Math.max(0, Math.min(1, (t - sala.abre_em - i * dur) / dur));
      el.style.strokeDashoffset = String(1 - prog);
    });
  }
  if (sala.fase === 'pergunta' && t >= sala.abre_em) {
    const dqd = document.getElementById('dqd');
    if (dqd && e.tipo === 'diz_que_diz') {
      const txt = palavrasDQD(sala.pergunta?.texto, t).mostrado;
      if (dqd.textContent !== txt) dqd.textContent = txt;
    }
    const frase = document.getElementById('apres-frase');
    if (frase && (e.tipo === 'diz_que_diz' || e.tipo === 'desfolhada')) {
      const f = fraseApres();
      if (frase.textContent !== f) frase.textContent = f;
    }
    const vale = document.getElementById('vale');
    if (vale) {
      const v = e.tipo === 'diz_que_diz' ? palavrasDQD(sala.pergunta?.texto, t).vale : valeDesfolhada(t);
      if (vale.textContent !== String(v)) vale.textContent = v;
    }
  }
}

function agendar(ms) {
  clearTimeout(local.timer);
  local.timer = setTimeout(render, Math.max(0, ms) + 30);
}

// O ecrã principal conduz o jogo: decide, fecha e avança quando chega a hora.
function tvConduzir() {
  if (modo !== 'tv' || !sala || !souHost()) return;
  const t = agora();
  const e = sala.estado || {};
  const seguir = () => chamar(temComando() ? 'cr_auto' : 'cr_proxima'); // o avanço automático respeita a pausa
  if (sala.fase === 'resultado' && sala.pausa && !porEscolher(e)) { local.resultadoDesde = Date.now(); return; }
  if (sala.fase === 'minijogo') { tvMjConduzir(t); return; }
  if (sala.fase === 'resultado' && e.tipo === 'minijogo') {
    if (local.resultadoSeq !== sala.seq) { local.resultadoSeq = sala.seq; local.resultadoDesde = Date.now(); }
    if (Date.now() - local.resultadoDesde > FIM_RONDA_MS) seguir();
    return;
  }
  if (sala.fase === 'pergunta') {
    if (t < sala.abre_em) return;
    if (e.tipo === 'sardinha') {
      if (Date.now() - (local.verSardinha || 0) > 900) { local.verSardinha = Date.now(); chamar('cr_sardinha_ver'); return; }
    }
    if (CAMP(e.tipo)) {
      // Se passados 9 s a música ainda não começou (rede lenta, ficheiro estragado), passa à próxima em vez de ficar tudo calado
      if (e.tipo === 'baile' && t > sala.abre_em + 9000 && local.semMusica !== sala.seq && !e.respondente && !(e.bloqueados || []).length && !(local.audio?.currentTime > 0)) local.semMusica = sala.seq;
      if (e.tipo === 'baile' && local.semMusica === sala.seq && !e.respondente) { chamar('cr_fechar'); return; }
      if (e.respondente) { if (t > e.resposta_ate) chamar('cr_tempo_resposta'); }
      else if (e.janela_ate && t >= e.janela_ate) chamar('cr_decidir');
      else if (t > sala.fecha_em) chamar('cr_fechar');
      else if (jogadores.length && (e.bloqueados || []).length && jogadores.every((j) => j.ausente || (e.bloqueados || []).includes(j.id))) chamar('cr_fechar');
    } else {
      const rem = (e.removidas || []).length;
      if (e.tipo === 'desfolhada' && rem < 2 && t >= sala.abre_em + 4000 * (rem + 1)) chamar('cr_desfolhar');
      else if (t > sala.fecha_em || ((e.elegiveis || jogadores.length) && (e.respondidos || 0) >= (e.elegiveis || jogadores.length))) chamar('cr_fechar');
    }
  } else if (sala.fase === 'resultado') {
    if (local.resultadoSeq !== sala.seq) { local.resultadoSeq = sala.seq; local.resultadoDesde = Date.now(); }
    if (e.tipo === 'sardinha' && !e.queimou) {
      if (Date.now() - (local.verSardinha || 0) > 900) { local.verSardinha = Date.now(); chamar('cr_sardinha_ver'); }
      if (e.acertou && !e.passado_a) {
        if (t > e.passar_ate) chamar('cr_passar', { p_alvo: null });
        local.resultadoDesde = Date.now();
        return;
      }
      if (Date.now() - local.resultadoDesde > (fimDeRonda() ? FIM_RONDA_MS : 3500)) seguir();
      return;
    }
    if (e.tipo === 'partida' && e.pregador && !e.pregou) {
      if (t > e.pregar_ate) chamar('cr_pregar', { p_vitima: null, p_modo: null });
      local.resultadoDesde = Date.now();
      return;
    }
    if (e.tipo === 'carteirista' && e.ladrao && !e.roubo) {
      if (t > e.roubo_ate) chamar('cr_roubar', { p_vitima: null });
      local.resultadoDesde = Date.now();
      return;
    }
    if (Date.now() - local.resultadoDesde > (fimDeRonda() ? FIM_RONDA_MS : 6500)) seguir();
  }
}

// ---------- Minijogos das barracas ----------
// As regras e os desenhos estão em mj/. O ecrã principal corre o jogo; cada telemóvel fala com ele por um canal só seu.
const MJ = {
  carrinhos: { curto: 'Carrinhos', nome: 'Carrinhos de Choque', regra: 'Atirem os outros para fora da pista!', gesto: 'Segura o botão para acelerar. Larga para rodar.', painel: { b: 'segura', t: 'ACELERA!', s: 'Segura para acelerar, larga para rodar.' } },
  estrado: { curto: 'Estrado', nome: 'Estrado a Cair', regra: 'As tábuas que pisam caem. Ganha o último de pé!', gesto: 'Arrasta o dedo para virar.', painel: { b: 'volante', s: 'Arrasta para onde queres virar.' } },
  grelha: { curto: 'Grelha', nome: 'Cinco na Grelha', regra: 'Carreguem quando houver exatamente 5 iguais!', gesto: 'O primeiro ganha 1 ponto. Quem se enganar perde 1.', painel: { b: 'toca', t: 'CINCO!', s: 'Carrega quando houver exatamente 5 iguais.' } },
  corte: { curto: 'Corte', nome: 'Corta ao Meio', regra: 'Cortem cada petisco em duas metades iguais!', gesto: 'Um toque corta. São 3 petiscos.', painel: { b: 'corte', t: 'CORTA!', s: 'Corta quando a faca estiver a meio.' } },
  foguete: { curto: 'Foguete', nome: 'Foguete na Mão', regra: 'Atirem-no o mais tarde que puderem, antes do PUM!', gesto: 'Um toque atira. No vermelho pode rebentar a qualquer momento.', painel: { b: 'toca', t: 'ATIRA!', s: 'Aguenta… mas não demais.' } },
  fogueira: { curto: 'Fogueira', nome: 'Salto à Fogueira', regra: 'Saltem as chamas! À segunda queimadela ficam de fora.', gesto: 'Um toque salta. Quem sair pode soprar para tramar os outros.', painel: { b: 'toca', t: 'SALTA!', s: 'Salta quando a chama chegar aos pés.' } },
  malha: { curto: 'Malha', nome: 'Malha', regra: 'Fiquem mais perto do pino do que os outros!', gesto: 'Puxa para trás e larga. São 3 lançamentos.', painel: { b: 'pista', s: 'Puxa para trás e larga.' } },
};

let palco = null; let aAbrirPalco = null;
const mjTV = { seq: -1, inicio: 0, vivos: new Set(), ult: {}, res: null, enviado: 0, poll: 0, bip: 0 };
const canaisTV = {};
// até à versão 39 um ecrã lento ficava para sempre sem 3D; volta a tentar uma vez
if (ler('carrega.3dv') == null) { if (modo !== 'jogador') { try { localStorage.removeItem('carrega.3d'); } catch {} guardar('carrega.3dv', '40'); } }
const quer3D = () => opcaoTV('carrega.3d', true);
function abrirPalco() {
  aAbrirPalco ||= import(`./mj/palco.js?v=${VERSAO}`).then((m) => {
    palco = m.criarPalco({
      agora, cabDe, modo: quer3D() || params.has('3d') ? '3d' : '2d', fixo: params.has('3d'), forte: !UA_TV && !/Android/i.test(navigator.userAgent),
      som: (f, d = 0.09, tipo = 'triangle', vol = 0.12, ate) => { try { if (audio?.state !== 'running') return; const o = nota(f, audio.currentTime + 0.005, d, { tipo, vol }); if (ate) o.frequency.exponentialRampToValueAtTime(ate, audio.currentTime + d); } catch {} },
      diz: (id, p) => canaisTV[id]?.send({ type: 'broadcast', event: 'p', payload: { s: sala.seq, p } }),
      acabou: (r) => { mjTV.res = r; mjTV.enviado = 0; },
      // a nitidez que esta TV aguentou da última vez; recomeça um degrau acima, para não ficar presa num mau dia
      degrau: Math.max(0, (Number(ler('carrega.nitidez')) || 0) - 1), baixou: (n) => guardar('carrega.nitidez', String(n)),
    });
    return palco;
  }).catch((e) => { console.warn(e); aAbrirPalco = null; });
  return aAbrirPalco;
}
let quentes = '';
function aquecePalco() { const l = jogadores.map((j) => j.cor); const k = l.join(); if (palco && l.length && k !== quentes && quer3D()) { quentes = k; palco.aquece(l); } }
const nomeCanal = (id) => `carrega-mj-${code}-${id}`;
function canaisDaTV() {
  if (modo !== 'tv' || !souHost()) return;
  for (const j of jogadores) if (!canaisTV[j.id]) canaisTV[j.id] = sb.channel(nomeCanal(j.id)).on('broadcast', { event: 't' }, ({ payload }) => recebeToques(j.id, payload)).subscribe();
  for (const id of Object.keys(canaisTV)) if (!jogadores.some((j) => j.id === id)) { sb.removeChannel(canaisTV[id]); delete canaisTV[id]; }
}
function recebeToques(id, m) {
  if (!m || m.s !== sala?.seq || !palco) return;
  if (m.ola) { mjTV.vivos.add(id); palco.repete(id); }
  for (const ev of m.e || []) if (ev.n > (mjTV.ult[id] || 0)) { mjTV.ult[id] = ev.n; palco.toque(id, ev); }
}
// Ecrã principal: apresentação, jogo e entrega do resultado
function tvMjConduzir(t) {
  const e = sala.estado || {};
  if (!MJ[e.mj]) { if (t > sala.fecha_em) chamar('cr_mj_fechar'); return; }
  if (!palco) { abrirPalco(); return; }
  const gente = () => { const p = presentes(); return (p.length ? p : jogadores).map((j) => ({ id: j.id, nome: j.nome, cor: j.cor })); };
  if (mjTV.seq !== sala.seq) {
    Object.assign(mjTV, { seq: sala.seq, abre: sala.abre_em, inicio: t > sala.abre_em + 2500 ? t + 3500 : sala.abre_em, vivos: new Set(), ult: {}, res: null, enviado: 0, bip: 0 });
    palco.demo(e.mj, gente(), MJ[e.mj]);
  }
  if (palco.fase === 'demo') {
    if (mjTV.abre !== sala.abre_em) { mjTV.abre = sala.abre_em; mjTV.inicio = sala.abre_em; } // quem tem o comando mandou começar ou repetir
    const n = aExplicar() ? segundosEspera() : Math.max(0, Math.ceil((mjTV.inicio - t) / 1000)); palco.conta(n || '');
    if (n && n <= 3 && !aExplicar() && n !== mjTV.bip) { mjTV.bip = n; if (audio?.state === 'running') nota(n === 1 ? 880 : 660, audio.currentTime + 0.01, 0.12, { tipo: 'triangle', vol: 0.06 }); }
    if (t >= mjTV.inicio) palco.jogar(e.mj, gente());
    return;
  }
  palco.ausentes(jogadores.filter((j) => j.ausente).map((j) => j.id));
  // Telemóveis sem ligação em direto: os toques vêm pela base de dados
  if (palco.fase === 'jogo' && Date.now() - mjTV.poll > 600 && presentes().some((j) => !mjTV.vivos.has(j.id))) {
    mjTV.poll = Date.now(); const s = sala.seq;
    sb.rpc('cr_mj_estado', { p_code: code }).then(({ data }) => { if (sala?.seq === s) for (const x of data || []) recebeToques(x.id, { s, e: x.dados?.toques }); }, () => {});
  }
  if ((mjTV.res || t > sala.fecha_em) && Date.now() - mjTV.enviado > 3000) { mjTV.enviado = Date.now(); sb.rpc('cr_mj_resultado', { p_code: code, p_res: mjTV.res || [] }).then(() => {}, () => {}); }
}
function tvMinijogo() {
  const e = sala.estado || {};
  if (sala.fase !== 'resultado') { app.innerHTML = '<div class="tv"><div class="ecra-centro"><p class="suave">A abrir a barraca…</p></div></div>' + (aExplicar() ? esperaTV(true) : ''); return; }
  const m = MJ[e.mj] || { nome: 'Minijogo' };
  const res = [...(e.mj_res || [])].sort((a, b) => (a.pos ?? 99) - (b.pos ?? 99));
  app.innerHTML = `<div class="tv">${topoTV(`BARRACA · ${esc(m.nome.toUpperCase())}`, 'Voltinha à feira', true, 'var(--vermelho)')}<div class="ecra-centro mj"><div class="res-mj ${res.length > 5 ? 'muitos' : ''}"><div class="cartao"><span class="rotulo">${esc(m.nome)}</span>
    ${res.map((r, k) => { const j = jogadores.find((y) => y.id === r.id); return `<div class="linha-mj ${r.pts ? 'ganhou' : ''}" style="--i:${k}"><span class="medalha m${r.pts ? r.pos : 0}">${r.pos ?? ''}</span>${j ? avatar(j.cor, 'var(--av)', humorDe(j.id)) : '<span></span>'}<span class="nome">${esc(nomeDe(r.id))}</span><span class="suave det">${esc(r.d || '')}</span><span class="pts" style="color:${r.pts ? 'var(--verde)' : 'var(--suave)'}">${r.pts ? '+' + r.pts : '—'}</span></div>`; }).join('') || '<p class="suave">Ninguém jogou desta vez.</p>'}</div></div>${balaoExtra()}</div>${jogadoresTV()}${pausaTV()}</div>`;
}

// ----- Telemóvel -----
let canalMeu = null; let canalPronto = false;
const mjTel = { seq: -1, painel: null, visto: 0, ola: 0, n: 0, fila: [], reserva: 0, preso: false, dedo: null };
function canalDoTelemovel() {
  if (modo !== 'jogador' || canalMeu || !eus()) return;
  canalMeu = sb.channel(nomeCanal(eu)).on('broadcast', { event: 'p' }, ({ payload }) => {
    if (!payload?.p) return; mjTel.visto = Date.now(); if (mjTel.seq === payload.s && JSON.stringify(mjTel.painel) === JSON.stringify(payload.p)) return;
    const antigo = mjTel.painel?.m; mjTel.seq = payload.s; mjTel.painel = payload.p; if (payload.p.h === 'mau' && payload.p.m && payload.p.m !== antigo) navigator.vibrate?.([60, 40, 160]); if (sala?.fase === 'minijogo') render();
  }).subscribe((s) => { canalPronto = s === 'SUBSCRIBED'; });
}
function telMjTick() {
  canalDoTelemovel();
  if (!mjTel.pronto && eus()) { mjTel.pronto = true; prepararComando(cabDe(eus().cor) || 'azul'); }
  if (sala?.fase !== 'minijogo' || !canalMeu || !eus()) return;
  if (app.firstElementChild?.dataset.mj !== chaveMj()) render(); // o comando mudou (ou a TV não deu sinal e fica o comando de reserva)
  if (mjTel.olaSeq !== sala.seq || (Date.now() - mjTel.visto > 3500 && Date.now() - mjTel.ola > 2500)) { mjTel.olaSeq = sala.seq; mjTel.ola = Date.now(); if (canalPronto) canalMeu.send({ type: 'broadcast', event: 't', payload: { s: sala.seq, ola: 1 } }); }
}
function mandaToque(k, v) {
  if (sala?.fase !== 'minijogo') return;
  const t = agora(); mjTel.n = Math.max(mjTel.n + 1, Math.round(t)); if (mjTel.filaSeq !== sala.seq) { mjTel.filaSeq = sala.seq; mjTel.fila = []; }
  mjTel.fila.push({ n: mjTel.n, t: Math.round(t), k, ...(v ? { v } : {}) }); mjTel.fila = mjTel.fila.slice(-10);
  if (canalPronto) canalMeu.send({ type: 'broadcast', event: 't', payload: { s: sala.seq, e: mjTel.fila.slice(-4) } });
  // A TV não deu sinal em direto: segue também pela base de dados
  if ((!canalPronto || Date.now() - mjTel.visto > 5000) && !mjTel.reserva) mjTel.reserva = setTimeout(() => { mjTel.reserva = 0; sb.rpc('cr_mj_toques', { p_code: code, p_toques: mjTel.fila }).then(() => {}, () => {}); }, 120);
}
const reservaMj = (m) => (m?.painel.b === 'corte' ? { ...m.painel, b: 'toca', cego: 1, s: 'Corta quando a faca da TV estiver a meio.' } : m?.painel);
const painelMj = () => (mjTel.seq === sala.seq && mjTel.painel ? mjTel.painel : agora() > sala.abre_em ? reservaMj(MJ[sala.estado?.mj]) : null);
// v (pontos) e g (ângulo do carrinho) atualizam-se sem redesenhar
const e0 = () => sala?.estado || {};
const chaveMj = () => { const p = painelMj(); return `${sala.seq}|${JSON.stringify(p && { ...p, v: 0, g: 0 })}|${eus()?.pontos}|${sala.pausa}|${souChefe()}|${aExplicar() ? 1 + (e0().repete || 0) : 0}|${local.menu || ''}|${local.sumida ? 1 : 0}`; };
function telMinijogo(me) {
  const e = sala.estado || {}; const m = MJ[e.mj] || { nome: '', regra: '', gesto: '' };
  if (sala.fase === 'resultado') {
    const g = (e.ganhos || {})[eu] || 0; const meu = (e.mj_res || []).find((r) => r.id === eu);
    return `<div class="palco">${reacao(me, humorDe(eu) || 'normal')}<p>${esc(m.nome)}${meu?.d ? ` · ${esc(meu.d)}` : ''}</p><div class="grande" style="color:${g ? 'var(--verde)' : 'inherit'}">${g ? '+' + g : '—'}</div><p>${meu?.pos === 1 && g ? 'Ganhaste a barraca!' : meu?.pos ? `Ficaste em ${meu.pos}.º` : 'Desta vez não jogaste.'}</p></div>`;
  }
  const p = painelMj(); if (!MJ[e.mj]) return `<div class="palco"><h2>${esc(m.nome)}</h2></div>`;
  if (p?.m) return `<div class="palco cmd-msg">${p.h ? reacao(me, p.h === 'bom' ? 'feliz' : 'triste') : ''}<h2>${esc(p.m)}</h2><p>${esc(p.s)}</p></div>`;
  // Enquanto a TV explica, o comando já está na mão para experimentar
  return htmlComando(e.mj, p || m.painel, { esc, cor: me.cor, cab: cabDe(me.cor) || 'azul', treino: !p, espera: aExplicar() ? esperaMini() : '', nome: m.nome, regra: m.regra, gesto: m.gesto, campainha: (t, cor, estado) => campainha(t, '', cor, { tag: 'div', estado }) });
}
function mjDepoisDeDesenhar() {
  if (!document.querySelector('.cmd')) return;
  ligar(() => { const me = eus(); const m = MJ[sala?.estado?.mj]; if (!me || !m || sala.fase !== 'minijogo') return null; const p = painelMj(); return { mj: sala.estado.mj, p: p || m.painel, treino: !p, agora: agora(), cab: cabDe(me.cor) || 'azul' }; });
}
app.addEventListener('touchstart', (ev) => { if (ev.target.closest?.('[data-mjt]') && !ev.target.closest('.mini-cmd')) ev.preventDefault(); }, { passive: false });
app.addEventListener('contextmenu', (ev) => { if (modo === 'jogador') ev.preventDefault(); });
app.addEventListener('pointerdown', (ev) => {
  const b = ev.target.closest('[data-mjt]'); if (!b || sala?.fase !== 'minijogo' || ev.target.closest('.mini-cmd')) return; ev.preventDefault(); const q = b.dataset.mjt; if (q === 'nada') return;
  const mj = sala.estado?.mj; const p = painelMj(); const treino = !p; const desde = performance.now() - dedo.t;
  if (q === 'volante' || q === 'pista') { const r = (document.getElementById('cmd-man') || b).getBoundingClientRect(); mjTel.dedo = { q, treino, id: ev.pointerId, x: ev.clientX, y: ev.clientY, cx: ev.clientX - r.left - r.width / 2, cy: ev.clientY - r.top - r.height * 0.55, virou: false, d: null }; if (q === 'volante') dedo.preme = true; return; }
  if ((mj === 'corte' || mj === 'foguete') && desde < 1200) return; // um toque chega
  if (mj === 'corte' && !p?.cego) { if (!treino && agora() - p.z0 < 200) return; cortou(p, agora()); }
  dedo.t = performance.now(); if (!treino) mandaToque(q); b.classList.add('premido');
  if (q === 'segura') { dedo.preme = true; mjTel.preso = b; navigator.vibrate?.(15); clac(500); } else { navigator.vibrate?.(30); clac(mj === 'corte' ? 2600 : 1500); setTimeout(() => b.classList.remove('premido'), 140); }
});
addEventListener('pointermove', (ev) => {
  const d = mjTel.dedo; if (!d || ev.pointerId !== d.id) return; let x = ev.clientX - d.x; let y = ev.clientY - d.y;
  if (d.q === 'volante') { if (Math.hypot(x, y) > 15) { viraMj(x, y, d.treino); d.x = ev.clientX; d.y = ev.clientY; d.virou = true; } return; }
  y = Math.max(0, y); const n = Math.hypot(x, y); const mx = dedo.max; if (n > mx) { x *= mx / n; y *= mx / n; } d.d = { x, y }; dedo.puxa = d.d;
});
let ultimaVolta = '';
function viraMj(x, y, treino) {
  const v = Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]; const k = `${v}`; if (k === ultimaVolta && Date.now() - (mjTel.volta || 0) < 160) return;
  ultimaVolta = k; mjTel.volta = Date.now(); dedo.dir = v[0] ? (v[0] > 0 ? 'd' : 'e') : v[1] > 0 ? 'b' : 't'; dedo.dirT = performance.now(); if (!treino) mandaToque('vira', v); navigator.vibrate?.(12); clac(1100, 0.12);
}
function soltaMj(ev) {
  if (mjTel.preso) { mjTel.preso.classList.remove('premido'); mjTel.preso = false; dedo.preme = false; if (painelMj()) mandaToque('larga'); clac(800, 0.12); }
  const d = mjTel.dedo; if (!d || (ev.pointerId != null && ev.pointerId !== d.id)) return; mjTel.dedo = null; dedo.puxa = null;
  if (d.q === 'volante') { dedo.preme = false; if (!d.virou && ev.type === 'pointerup') viraMj(d.cx, d.cy, d.treino); return; }
  const n = d.d ? Math.hypot(d.d.x, d.d.y) : 0; if (n < 22 || ev.type !== 'pointerup' || document.querySelector('.cmd')?.dataset.mjt !== 'pista') return;
  const l = [+Math.atan2(-d.d.x, d.d.y).toFixed(4), +(n / dedo.max).toFixed(4)]; dedo.lanca = l; dedo.t = performance.now(); if (!d.treino) mandaToque('lanca', l); navigator.vibrate?.(30); clac(700);
}
addEventListener('pointerup', soltaMj); addEventListener('pointercancel', soltaMj); addEventListener('blur', () => soltaMj({ type: 'blur' }));

// ---------- Telemóvel ----------
const fimPorRevelar = () => sala?.fase === 'fim' && visto() < horaDe(posicaoMinha());
function cabecaTel(me, etiqueta) {
  const pos = lugarDe(me);
  const segredo = fimPorRevelar();
  const extra = me.altura != null && !segredo ? ` · ${me.altura > 0 ? Math.round(me.altura) + ' m no mastro' : 'caíste'}` : '';
  return `${bandeiras()}<div class="cabeca">${avatar(me.cor, 52, humorDe(me.id))}
    <div class="info"><span class="nome">${esc(me.nome)}</span><span class="sub"><b data-pts="${me.id}">${pontosDe(me)}</b> pontos${pos && !segredo && sala.fase !== 'espera' ? ` · ${pos}.º` : ''}${extra}</span></div>
    ${etiqueta ? `<span class="etiqueta">${esc(etiqueta)}</span>` : ''}</div>${tempoTel()}`;
}
// Tempo que falta, também no telemóvel
function tempoTel() {
  const e = sala.estado || {}; const t = agora();
  const aberta = sala.fase === 'pergunta' && t >= sala.abre_em && (t < sala.fecha_em || e.respondente);
  if (!aberta || (e.tipo === 'rifa' && t < e.pergunta_em)) return '<div class="tempo tempo-tel vazio"></div>';
  return '<div class="tempo tempo-tel"><div class="trilho"><div class="enchimento" id="barra"></div></div><span class="seg" id="seg"></span></div>';
}

function rodapeTel() {
  const e = sala.estado || {};
  const emJogo = sala.fase === 'pergunta' || sala.fase === 'minijogo';
  const pausar = souChefe() && temComando() && emJogo
    ? `<button class="pausar ${sala.pausa ? 'ligada' : ''}" data-acao="pausa" data-v="${sala.pausa ? 0 : 1}">${sala.pausa ? 'Pausa marcada' : 'Pausar a seguir'}</button>` : '';
  const gente = souChefe() && temComando() && sala.fase === 'resultado' && !porEscolher() ? '<button class="pausar" data-acao="ver-jogadores">Jogadores</button>' : '';
  return `<div class="rodape-tel"><span class="ponto"></span><span>Sala ${esc(code)}${pausar || gente ? '' : ' · relógio acertado'}</span>${pausar}${gente}
    <button class="menu-tel" data-acao="menu" data-v="aberto" aria-label="${podeTerminar() ? 'Terminar a partida ou sair' : 'Sair da sala'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
}

// ---------- Terminar a partida e sair da sala ----------
const podeTerminar = () => !!sala && !['espera', 'fim'].includes(sala.fase) && (modo === 'tv' ? souHost() : souChefe() && temComando());
// A TV é que faz o jogo andar: se passou a hora e nada mudou, foi desligada. Só conta com dados acabados de chegar.
function tvSumida() {
  if (modo !== 'jogador' || !sala || !eus() || !local.fresca || Date.now() - local.fresca > 9000) return false;
  const e = sala.estado || {}; const t = agora();
  if (sala.fase === 'pergunta') return t > Math.max(sala.fecha_em || 0, e.resposta_ate || 0, e.janela_ate || 0) + 12000;
  if (sala.fase === 'minijogo') return t > (sala.fecha_em || 0) + 25000;
  if (sala.fase === 'resultado' && !sala.pausa) return t > Math.max(Date.parse(sala.updated_at) || 0, e.passar_ate || 0, e.pregar_ate || 0, e.roubo_ate || 0) + 45000;
  return false;
}
function vigiaTV() {
  if (!local.fresca) return;
  const s = tvSumida();
  if (s !== !!local.sumida) { local.sumida = s; render(true); }
}
function telSemTV() {
  const velha = agora() - (Date.parse(sala.updated_at) || 0) > 44 * 60000; // depois disto a TV já abre uma sala nova
  return `<div class="palco sem-tv">${figura(eus().cor, 'min(170px, 22dvh)', '', 'surpresa')}<h2>${velha ? 'Esta partida ficou a meio' : 'A TV deixou de responder'}</h2>
    <p>${velha ? 'A TV já não está nesta sala. Abre lá o jogo outra vez e lê o código novo.' : 'Abre outra vez o jogo na TV e a partida continua onde estava.'}</p></div>
    <div class="comando">${podeTerminar() ? '<button class="botao secundario" data-acao="menu" data-v="aberto">Terminar</button>' : ''}<button class="botao" data-acao="sair" data-v="ja">Sair da sala</button></div>`;
}
// Folha com as saídas; o que não tem volta pede um segundo toque
function folhaMenu() {
  if (!local.menu) return '';
  const op = (acao, v, titulo, texto, certeza) => `<button class="saidas-op ${local.menu === v ? 'certeza' : ''}" data-acao="${acao}" data-v="${v}"><b>${local.menu === v ? certeza : titulo}</b><span>${local.menu === v ? 'Toca outra vez para confirmar.' : texto}</span></button>`;
  return `<button class="saidas-fundo" data-acao="menu" data-v="" aria-label="Fechar"></button><div class="saidas" role="dialog" aria-label="Terminar ou sair">
    ${podeTerminar() ? op('terminar', 'podio', 'Acabar e ver o pódio', 'Ganha quem vai à frente agora.', 'Acabar mesmo?') + op('terminar', 'inicio', 'Voltar ao início', 'Anula a partida. Ficam todos na sala.', 'Anular a partida?') : ''}
    ${op('sair', 'sair', 'Sair da sala', sala.fase === 'espera' || sala.fase === 'fim' ? 'Só tu é que sais.' : 'Só tu é que sais. Os outros continuam a jogar.', 'Sair mesmo?')}
    <button class="ligacao" data-acao="menu" data-v="">Continuar a jogar</button></div>`;
}

// Quem tem o comando avança e faz pausa a partir do telemóvel
function comandoTel() {
  if (!sala || !temComando()) return '';
  if (local.verJogadores && souChefe() && sala.fase === 'resultado') return painelJogadores();
  if (sala.fase === 'resultado' && !porEscolher()) {
    if (souChefe()) return sala.pausa
      ? '<div class="comando"><button class="botao" data-acao="seguinte">Continuar o jogo</button></div><button class="ligacao" data-acao="menu" data-v="aberto">Terminar partida</button>'
      : '<div class="comando"><button class="botao secundario" data-acao="pausa" data-v="1">Pausa</button><button class="botao" data-acao="seguinte">' + (fimDoJogo() ? 'Ver os prémios' : fimDeRonda() ? 'Próxima ronda' : 'Seguinte') + '</button></div>';
    if (sala.pausa) return '<p class="em-pausa">Pausa para a bifana. O jogo já continua.</p>';
    if (fimDeRonda()) return `<p class="em-pausa">Fim da ronda.${nomeChefe() ? ` ${esc(nomeChefe())} passa à próxima.` : ''}</p>`;
  }
  if (sala.fase === 'fim' && souChefe() && visto() > temposFim()[0]) return '<div class="comando"><button class="botao" data-acao="outra">Jogar outra vez</button></div>';
  return '';
}
function painelChefe() {
  const op = (acao, v, txt, ativa) => `<button data-acao="${acao}" data-v="${v}" class="${ativa ? 'ativa' : ''}">${txt}</button>`;
  if (local.verJogadores) return painelJogadores();
  return `<div class="painel-chefe"><span class="rotulo">Tens o comando do jogo</span>
    <div class="fila">${[['curta', 'Curta'], ['normal', 'Normal'], ['longa', 'Longa']].map(([k, t]) => op('duracao', k, t, sala.duracao === k)).join('')}</div>
    <div class="fila">${op('minijogos', sala.minijogos === false ? '1' : '0', 'Minijogos', sala.minijogos !== false)}${op('distancia', '', 'À distância', sala.distancia)}</div>
    <button class="botao" data-acao="comecar">Começar a festa</button>
    <button class="ligacao" data-acao="ver-jogadores">Jogadores e comando</button></div>`;
}
// Quem manda pode dar o comando a outra pessoa ou tirar alguém da sala (dois toques, para não haver enganos)
function painelJogadores() {
  const outros = jogadores.filter((j) => j.id !== eu);
  return `<div class="painel-chefe"><span class="rotulo">Jogadores</span>
    ${outros.map((j) => `<div class="linha-chefe ${j.ausente ? 'fora' : ''}">${avatar(j.cor, 40)}<span class="nome">${esc(j.nome)}${j.ausente ? '<small>foi à bifana</small>' : ''}</span>
      ${local.confirmaTirar === j.id ? `<button class="perigo" data-acao="tirar" data-v="${j.id}">Tirar mesmo?</button>`
        : `${j.ausente ? '' : `<button data-acao="dar-comando" data-v="${j.id}">Dar comando</button>`}<button data-acao="tirar" data-v="${j.id}">Tirar</button>`}</div>`).join('') || '<p>Ainda não entrou mais ninguém.</p>'}
    <button class="ligacao" data-acao="ver-jogadores">Voltar</button></div>`;
}
// A tua personagem reage ao resultado
function reacao(me, humor) {
  return `<div class="reacao ${humor}">${figura(me.cor, 'var(--fig-tel)', '', humor === 'normal' ? '' : humor)}</div>`;
}

function renderTel() {
  const me = eus();
  if (!sala && local.carregado) {
    app.innerHTML = `<div class="tel">${bandeiras()}<div class="palco"><h2>Sala ${esc(code)} não encontrada</h2><p>Confirma o código na TV.</p><a class="botao" href="./">Voltar</a></div></div>`;
    return;
  }
  if (!sala) {
    app.innerHTML = `<div class="tel">${bandeiras()}<div class="palco"><h2>Sala ${esc(code)}</h2><p>A ligar…</p></div></div>`;
    return;
  }
  if (!me) return telEntrar();
  if (sala.seq !== local.seq) { local.seq = sala.seq; local.escolha = null; local.toquei = false; local.ordem = []; local.modoPartida = null; lerRespostas(); }
  const e = sala.estado || {};
  const tipo = TIPOS[e.tipo];
  const t = agora();
  // A meio de um minijogo só se redesenha quando o comando muda: o dedo pode estar em cima do botão
  const mjK = sala.fase === 'minijogo' ? chaveMj() : '';
  if (mjK && app.firstElementChild?.dataset.mj === mjK) return;
  let corpo = '';

  if (local.sumida) corpo = telSemTV();
  else if (sala.fase === 'espera') {
    const chefe = jogadores.find((j) => j.id === sala.chefe);
    const mando = souChefe() && temComando();
    corpo = `<div class="palco dentro">${figura(me.cor, mando ? 'min(170px, 22dvh)' : 'min(260px, 34dvh)', 'danca')}<h2>Estás dentro!</h2>
      <p>${mando ? '' : `${chefe ? `O jogo começa quando ${esc(chefe.nome)} carregar em Começar.` : 'O jogo começa quando alguém carregar em Começar na TV.'}<br>`}${jogadores.length === 1 ? 'És a primeira pessoa no arraial.' : `Já são ${jogadores.length} no arraial.`}</p></div>${mando ? painelChefe() : ''}`;
  } else if (sala.fase === 'fim') {
    const pos = posicaoMinha() + 1; const suspense = pos <= 3 && visto() < horaDe(pos - 1) + 3500 ? `suspense ${raro(pos - 1) ? 'raro' : ''}` : '';
    if (fimPorRevelar()) corpo = `<div class="palco">${figura(me.cor, 'min(230px, 30dvh)', 'danca')}<h2>Olha para a TV!</h2><p>O apresentador está a entregar os prémios. Será que levas alguma coisa?</p></div>`;
    else corpo = `<div class="palco">${reacao(me, pos === 1 ? 'vitoria' : pos <= 3 ? 'feliz' : 'normal')}<div class="grande">${pos}.º</div><h2>${pos === 1 ? 'Ganhaste!' : pos <= 3 ? 'Pódio!' : 'Fica para a próxima'}</h2>
      <p class="${suspense}">${me.pontos} pontos${pos <= 3 ? ` · levas ${PREMIO[premioDe(pos - 1)]}` : consoloDe(eu) ? ` · mas levas ${PREMIO[consoloDe(eu)]}` : ''}</p>${pos <= 3 && raro(pos - 1) ? `<b class="selo-raro ${suspense}">Grande prémio!</b>` : ''}${pos <= 3 || consoloDe(eu) ? `<img class="premio-img tel-premio ${suspense}" src="img/premio-${pos <= 3 ? premioDe(pos - 1) : consoloDe(eu)}.webp" alt="">` : ''}
      ${titulosFim().map((x, i) => (x.id === eu && visto() >= temposFim()[4 + i] ? `<div class="titulo-tel"><img src="img/titulo-${x.t}.webp" alt=""><div><span class="rotulo">Prémio especial</span><b>${TITULOS[x.t].nome}</b><span>${TITULOS[x.t].eu(x.v)}</span></div></div>` : '')).join('')}</div>${comandoTel()}`;
    if (souChefe() && !(visto() > temposFim()[0])) agendar(temposFim()[0] - visto() + 50);
  } else if (e.tipo === 'minijogo') {
    corpo = telMinijogo(me) + comandoTel();
  } else if (sala.fase === 'pergunta' && aExplicar()) {
    corpo = `<div class="palco aula-tel">${emblema(e.tipo, 'emb-tel')}<p>Ronda ${sala.ronda + 1}</p><h2>${tipo?.nome || ''}</h2><ol class="passos-tel">${(PASSOS[e.tipo] || [tipo?.regra || '']).map((x, i) => `<li><b>${i + 1}</b><span>${esc(x)}</span></li>`).join('')}</ol></div>${esperaTel()}`;
  } else if (sala.fase === 'pergunta' && t < sala.abre_em) {
    corpo = `<div class="palco">${e.intro ? `${emblema(e.tipo, 'emb-tel')}<h2>${tipo?.nome || ''}</h2><p>Aí vai! Prepara-te…</p>` : `<h2>Pergunta ${sala.pergunta_n}</h2><p>Prepara-te…</p>`}</div>`;
    agendar(sala.abre_em - t);
  } else if (sala.fase === 'resultado') {
    corpo = telResultado(me, e) + comandoTel();
  } else if (e.tipo === 'sardinha') {
    const p = sala.pergunta;
    if (e.portador === eu) corpo = `<div class="palco">${SARDINHA}<h2>A sardinha está contigo!</h2><div class="pergunta-tel">${esc(p.texto)}</div></div>${botoesResp(p, e)}`;
    else corpo = `<div class="palco">${SARDINHA}<h2>A sardinha está com ${esc(nomeDe(e.portador))}</h2><p>Reza para que não ta atire a ti.</p></div>`;
  } else if (e.tipo === 'rifa' && t < e.pergunta_em) {
    const minha = (e.apostas || {})[eu];
    const lim = Math.max(me.pontos, 100);
    agendar(e.pergunta_em - t);
    corpo = `<div class="palco"><p>Tema</p><h2>${esc(sala.pergunta?.tema || '')}</h2><p>${minha != null ? `Compraste ${minha} em rifas. Podes mudar até a pergunta aparecer.` : 'Quanto arriscas?'}</p></div>
      <div class="botoes-resp">${[0, 100, 200, 300, 500].map((v, i) => `<button class="resp ${minha === v ? 'escolhida' : ''}" data-acao="apostar" data-v="${v}" style="--c:${['#BDB8E6', ...OPCORES][i]}" ${v > lim ? 'disabled' : ''} ><span class="letra">${v}</span><span>${v ? 'pontos' : 'não jogo'}</span></button>`).join('')}</div>`;
  } else if (e.formato === 'numero') {
    if (local.escolha != null) corpo = `<div class="palco"><h2>Palpite enviado</h2><div class="grande">${esc(local.escolha)}</div><p>À espera dos outros…</p></div>`;
    else if (t > sala.fecha_em) corpo = `<div class="palco"><h2>Tempo esgotado</h2></div>`;
    else corpo = `<div class="palco"><div class="pergunta-tel">${esc(sala.pergunta.texto)}</div>
      <div class="form-tel"><input class="campo" id="palpite" inputmode="decimal" placeholder="O teu palpite${sala.pergunta.unidade ? ' (' + esc(sala.pergunta.unidade) + ')' : ''}" autocomplete="off">
      <button class="botao" data-acao="palpite">Enviar palpite</button></div></div>`;
  } else if (e.formato === 'ordem') {
    const p = sala.pergunta;
    if (local.escolha != null) corpo = `<div class="palco"><h2>Procissão enviada</h2><p>${local.ordem.map((i) => esc(p.opcoes[i])).join(' → ')}</p></div>`;
    else if (t > sala.fecha_em) corpo = `<div class="palco"><h2>Tempo esgotado</h2></div>`;
    else corpo = `<div class="palco"><div class="pergunta-tel">${esc(p.texto)}</div><p>Toca pela ordem certa.</p>
      ${local.ordem.length ? '<button class="botao secundario" data-acao="recomecar">Recomeçar</button>' : ''}</div>
      <div class="botoes-resp" style="grid-template-columns:1fr">${p.opcoes.map((o, i) => { const k = local.ordem.indexOf(i); return `<button class="resp" data-toque="ordem" data-i="${i}" style="--c:${OPCORES[i]};min-height:64px" ${k >= 0 ? 'disabled' : ''}><span class="letra">${k >= 0 ? k + 1 : '·'}</span><span>${esc(o)}</span></button>`; }).join('')}</div>`;
  } else if (TODOS(e.tipo)) {
    const p = sala.pergunta;
    if (e.tipo === 'pau_de_sebo' && !(me.altura > 0)) {
      corpo = `<div class="palco"><h2>Caíste do mastro!</h2><p>Agora é só torcer pelos outros.</p></div>`;
    } else if (local.escolha != null) {
      const txt = e.tipo === 'falta_de_luz' ? LETRAS[local.escolha] : `${LETRAS[local.escolha]} · ${esc(p.opcoes[local.escolha])}`;
      corpo = `<div class="palco"><h2>Resposta enviada</h2><p>Escolheste <strong style="color:${OPCORES[local.escolha]}">${txt}</strong></p><p>À espera dos outros…</p></div>`;
    } else if (t > sala.fecha_em) {
      corpo = `<div class="palco"><h2>Tempo esgotado</h2></div>`;
    } else {
      let topoTel;
      if (e.tipo === 'falta_de_luz') topoTel = `<h2>Faltou a luz!</h2><p>Lê a TV à luz da vela e escolhe a letra.</p>`;
      else if (e.tipo === 'diz_que_diz') topoTel = sala.distancia ? `<div class="pergunta-tel" id="dqd">${esc(palavrasDQD(p.texto, t).mostrado)}</div>` : `<h2>Diz que diz…</h2><p>A pergunta está a sair na TV. Arrisca quando souberes.</p>`;
      else topoTel = `<div class="pergunta-tel">${esc(p.texto)}</div>`;
      corpo = `<div class="palco">${topoTel}</div>${botoesResp(p, e)}`;
    }
  } else {
    const bloqueado = (e.bloqueados || []).includes(eu);
    const p = sala.pergunta;
    if (bloqueado) {
      corpo = `<div class="palco"><h2>Erraste!</h2><p>Ficas de fora desta pergunta.</p></div>`;
    } else if (e.respondente === eu) {
      corpo = `<div class="palco">${campainha('1.º!', 'responde já', '#FFD45A', { tag: 'div', estado: 'premido vencedor' })}</div>${botoesResp(p, e)}`;
    } else if (e.respondente) {
      corpo = `<div class="palco"><h2>${esc(nomeDe(e.respondente))} está a responder…</h2><p>Se errar, a campainha volta a abrir para quem carregou a seguir.</p></div>`;
    } else if (local.toquei) {
      corpo = `<div class="palco">${campainha('Já está!', 'a ver quem foi primeiro…', me.cor, { tag: 'div', estado: 'premido' })}</div>`;
    } else if (t > sala.fecha_em) {
      corpo = `<div class="palco"><h2>Tempo esgotado</h2></div>`;
    } else {
      corpo = `<div class="palco">${campainha('CARREGA!', 'quem souber, carrega', me.cor, { attrs: 'data-toque="campainha" aria-label="Carregar na campainha"' })}
        <p>${e.tipo === 'baile' ? 'Ouve a música na TV' : e.tipo === 'risca' ? 'Olha para o desenho na TV' : sala.distancia ? '' : 'Olha para a pergunta na TV'}</p>
        ${sala.distancia && e.tipo === 'campainha' && p?.texto ? `<div class="pergunta-tel">${esc(p.texto)}</div><ol class="opcoes-tel">${(p.opcoes || []).map((o, i) => `<li style="--cor:${OPCORES[i]}"><b>${LETRAS[i]}</b> ${esc(o)}</li>`).join('')}</ol>` : ''}</div>`;
    }
  }
  const etiqueta = e.tipo === 'minijogo' ? (MJ[e.mj]?.curto || '') : tipo && sala.fase !== 'espera' && sala.fase !== 'fim' ? (tipo.curto || tipo.nome) : '';
  app.innerHTML = `<div class="tel">${cabecaTel(me, etiqueta)}${corpo}${rodapeTel()}${folhaMenu()}</div>`;
  if (mjK) { app.firstElementChild.dataset.mj = mjK; mjDepoisDeDesenhar(); }
  atualizarTempos();
}

function telResultado(me, e) {
  const p = sala.pergunta || { opcoes: [] };
  if (!p.opcoes) p.opcoes = [];
  const acertei = (e.acertaram || []).includes(eu) || e.vencedor === eu;
  const minha = !acertei && Number.isInteger(local.escolha) && e.formato !== 'numero' && local.escolha !== e.certa ? p.opcoes[local.escolha] : null;
  const certaTxt = `<p>${acertei ? 'Certo! Era mesmo' : 'A resposta certa era'}</p><h2 style="color:${OPCORES[e.certa] || 'inherit'}">${esc(p.opcoes[e.certa] ?? '')}</h2>${minha ? `<p class="minha">Respondeste ${esc(minha)}</p>` : ''}`;
  if (e.tipo === 'sardinha') {
    if (e.queimou) return `<div class="palco">${SARDINHA}<h2>${e.queimou === eu ? 'Queimou-se na tua mão!' : `Queimou-se na mão de ${esc(nomeDe(e.queimou))}!`}</h2><div class="grande" style="color:var(--vermelho)">${e.queimou === eu ? '−300' : ''}</div></div>`;
    if (e.portador === eu && e.acertou && !e.passado_a) {
      return `<div class="palco"><h2>Acertaste! +100</h2><p>A quem atiras a sardinha?</p></div>
        <div class="botoes-resp">${alvos().map((j) => `<button class="resp" data-acao="passar" data-v="${j.id}" style="--c:${esc(j.cor)}">${esc(j.nome)}</button>`).join('')}</div>`;
    }
    if (e.passado_a === eu) return `<div class="palco">${SARDINHA}<h2>${esc(nomeDe(e.portador))} atirou-te a sardinha!</h2><p>Prepara-te para responder.</p></div>`;
    return `<div class="palco">${certaTxt}<p>${esc(fraseApres())}</p></div>`;
  }
  if (e.tipo === 'partida' && e.pregador === eu && !e.pregou) {
    if (!local.modoPartida) {
      return `<div class="palco"><h2>Acertaste primeiro!</h2><p>Que partida queres pregar?</p></div>
        <div class="botoes-resp" style="grid-template-columns:1fr"><button class="resp" data-acao="modo-partida" data-v="trocar" style="--c:var(--azul)">Trocar-lhe os botões de sítio</button>
        <button class="resp" data-acao="modo-partida" data-v="tapar" style="--c:var(--rosa)">Tapar-lhe uma opção</button></div>`;
    }
    return `<div class="palco"><h2>A quem?</h2><p>${local.modoPartida === 'trocar' ? 'Botões trocados' : 'Uma opção tapada'} na próxima pergunta.</p></div>
      <div class="botoes-resp">${alvos().map((j) => `<button class="resp" data-acao="pregar" data-v="${j.id}" style="--c:${esc(j.cor)}">${esc(j.nome)}</button>`).join('')}</div>`;
  }
  if (e.formato === 'numero') {
    const g = (e.ganhos || {})[eu] || 0;
    return `<div class="palco">${reacao(me, humorDe(eu) || 'normal')}<p>A resposta certa era</p><h2>${fmtNum(e.valor_certo)} ${esc(p.unidade || '')}</h2><div class="grande" style="color:${g ? 'var(--verde)' : 'inherit'}">${g ? '+' + g : '—'}</div></div>`;
  }
  if (e.formato === 'ordem') {
    const g = (e.ganhos || {})[eu] || 0;
    return `<div class="palco">${reacao(me, humorDe(eu) || 'normal')}<p>A ordem certa era</p><p style="color:var(--texto);font-weight:600">${(e.ordem_certa || []).map((i) => esc(p.opcoes[i])).join(' → ')}</p><div class="grande" style="color:${g ? 'var(--verde)' : 'inherit'}">${g ? '+' + g : '—'}</div></div>`;
  }
  if (e.tipo === 'carteirista' && e.ladrao === eu && !e.roubo) {
    return `<div class="palco"><h2>És o carteirista!</h2><p>A quem roubas 200 pontos?</p></div>
      <div class="botoes-resp">${alvos().map((j) => `<button class="resp" data-acao="roubar" data-v="${j.id}" style="--c:${esc(j.cor)}">${esc(j.nome)}<br>${j.pontos}</button>`).join('')}</div>`;
  }
  if (e.tipo === 'pau_de_sebo') {
    const d = (e.alturas || {})[eu];
    if (d == null) return `<div class="palco">${certaTxt}<p>Já estavas fora do mastro.</p></div>`;
    const caiu = !(me.altura > 0);
    return `<div class="palco">${reacao(me, humorDe(eu) || 'normal')}${certaTxt}<div class="grande" style="color:${acertei ? 'var(--verde)' : 'var(--vermelho)'}">${d > 0 ? '+' : ''}${d} m</div>
      <p>${acertei ? (d >= 10 ? 'Foste quem respondeu mais depressa!' : 'Subiste no mastro!') : caiu ? 'Caíste do mastro!' : local.escolha == null ? 'Não respondeste a tempo.' : 'Escorregaste a valer!'}</p></div>`;
  }
  let ganhou = (e.ganhos || {})[eu] || 0;
  if (!ganhou && CAMP(e.tipo) && (e.bloqueados || []).includes(eu)) ganhou = -100;
  let extra = '';
  if (e.roubo) {
    if (e.roubo.de === eu) { extra = `<p>${esc(nomeDe(e.roubo.para))} roubou-te 200 pontos!</p>`; }
    else if (e.roubo.para === eu) { extra = `<p>Roubaste 200 pontos a ${esc(nomeDe(e.roubo.de))}.</p>`; }
  } else if (e.tipo === 'carteirista' && e.ladrao) {
    extra = `<p>${esc(nomeDe(e.ladrao))} está a escolher a quem roubar…</p>`;
  }
  if (e.pregou && e.pregou.vitima === eu) extra += `<p><strong>${esc(nomeDe(e.pregou.de))} pregou-te uma partida para a próxima!</strong></p>`;
  const msg = ganhou > 0 ? 'Boa!' : ganhou < 0 ? 'Ai! Erraste.' : acertei ? (e.tipo === 'rifa' ? 'Acertaste, mas não tinhas apostado nada.' : 'Boa!') : e.vencedor ? `${esc(nomeDe(e.vencedor))} foi mais rápido.` : 'Desta vez não.';
  return `<div class="palco">${reacao(me, humorDe(eu) || 'normal')}${certaTxt}<div class="grande" style="color:${ganhou > 0 ? 'var(--verde)' : ganhou < 0 ? 'var(--vermelho)' : 'inherit'}">${ganhou ? (ganhou > 0 ? '+' : '') + ganhou : '—'}</div><p>${msg}</p>${extra}</div>`;
}

function botoesResp(p, e) {
  const removidas = e.removidas || [];
  const soLetras = e.tipo === 'falta_de_luz';
  const partida = e.partida && e.partida.vitima === eu ? e.partida : null;
  let ordem = [0, 1, 2, 3];
  if (partida?.modo === 'trocar') ordem = [2, 0, 3, 1];
  const aviso = partida ? `<p class="erro" style="text-align:center;width:100%">${esc(nomeDe(partida.de))} ${partida.modo === 'trocar' ? 'trocou-te os botões!' : 'tapou-te uma opção!'}</p>` : '';
  const palavra = soLetras ? 0 : Math.max(0, ...p.opcoes.map((o) => Math.max(...String(o).split(/[\s-]+/).map((w) => w.length))));
  return `${aviso}<div class="botoes-resp ${palavra > 12 ? 'miudas' : palavra > 8 ? 'medias' : ''}">${ordem.map((i) => {
    const o = p.opcoes[i];
    const caiu = removidas.includes(i);
    const tapada = partida?.modo === 'tapar' && partida.tapada === i;
    const cor = partida?.modo === 'trocar' ? '#BDB8E6' : OPCORES[i];
    return `<button class="resp" data-toque="resp" data-i="${i}" style="--c:${cor}" ${caiu || tapada ? 'disabled' : ''}>
    <span class="letra">${LETRAS[i]}</span><span>${tapada ? 'tapada' : caiu ? 'caiu' : soLetras ? '' : esc(o)}</span></button>`;
  }).join('')}</div>`;
}

function desenhoSvg(completo) {
  const tracos = DESENHOS[local.extraSeq === sala.seq ? local.extra : ''] || [];
  if (!tracos.length) return `<p class="suave">O apresentador está a afiar o lápis…</p>`;
  return `<svg id="desenho" viewBox="0 0 200 200" role="img" aria-label="Desenho do apresentador">${tracos.map((d, i) => `<path d="${d}" pathLength="1" data-i="${i}" style="stroke-dasharray:1;stroke-dashoffset:${completo ? 0 : 1}"/>`).join('')}</svg>`;
}

// O ecrã principal vai buscar a música ou o desenho da pergunta (só ele os pode ver)
async function prepararExtra() {
  if (modo !== 'tv' || !sala || !souHost() || !['pergunta', 'resultado'].includes(sala.fase)) return;
  const f = sala.estado?.formato;
  if (f !== 'musica' && f !== 'desenho') return;
  if (local.extraSeq === sala.seq) return;
  const seq = sala.seq;
  local.extraSeq = seq; local.extra = null;
  if (local.audio) { local.audio.pause(); local.audio = null; }
  try {
    if (f === 'desenho') {
      const { data } = await sb.rpc('cr_extra', { p_code: code });
      if (seq === sala.seq) { local.extra = data?.desenho || null; render(); }
    } else {
      const { data: { session } } = await sb.auth.getSession();
      const r = await fetch(`${SUPABASE_URL}/functions/v1/carrega-musica`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({ code }),
      });
      const j = await r.json();
      if (!j.preview) throw new Error('sem excerto');
      if (seq !== sala.seq) return;
      const a = new Audio(j.preview);
      a.preload = 'auto';
      a.onerror = () => { local.semMusica = seq; render(); };
      local.audio = a;
    }
  } catch {
    if (seq === sala.seq) { local.semMusica = seq; render(); }
  }
}

function controlarAudio() {
  const a = local.audio;
  if (!a || !sala) return;
  if (local.extraSeq !== sala.seq || sala.fase === 'espera' || sala.fase === 'fim') { a.pause(); return; }
  if (sala.fase === 'pergunta' && agora() >= sala.abre_em && a.paused && !a.ended && local.audioTentou !== sala.seq) {
    local.audioTentou = sala.seq;
    a.play().catch(() => { local.semMusica = sala.seq; render(); });
  }
}

const fmtNum = (v) => (v == null ? '' : Number(v).toLocaleString('pt-PT', { maximumFractionDigits: 3 }));
const SARDINHA = '<img class="sard obj" src="img/sardinha.webp" alt="Sardinha" draggable="false">';

const somEscolhido = () => Number(ler('carrega.som') || 0);
function telEntrar() {
  const nome = ler('carrega.nome') || '';
  const cor = local.corEscolhida || ler('carrega.cor') || CORES[jogadores.length % CORES.length];
  local.corEscolhida = cor;
  const usadas = jogadores.map((j) => j.cor);
  app.innerHTML = `<div class="tel">${bandeiras()}
    <div class="palco"><div class="escolhido"><div class="escolhido-fig">${figura(cor, '100%', '', local.escolheu === cor ? 'vitoria' : '')}</div><div><h2>Entrar na sala ${esc(code)}</h2><b aria-live="polite">${NOME_CAB[cabDe(cor)] || ''}</b></div></div>
      <div class="form-tel">
        <input class="campo" id="nome" maxlength="16" placeholder="O teu nome" value="${esc(nome)}" autocomplete="nickname">
        <div class="rotulo" style="text-align:left">A tua personagem</div>
        <div class="cores">${CORES.map((c) => `<button class="cor ${c === cor ? 'ativa' : ''}" data-acao="cor" data-v="${c}" style="background:${c};${usadas.includes(c) && c !== cor ? 'opacity:.35' : ''}" aria-label="${NOME_CAB[cabDe(c)] || 'Cor'}">${cabDe(c) ? `<img src="img/cab-${cabDe(c)}-cara.webp" alt="" draggable="false">` : ''}</button>`).join('')}</div>
        <div class="rotulo" style="text-align:left">O som da tua campainha</div>
        <div class="sons">${SONS.map((n, i) => `<button class="${i === somEscolhido() ? 'ativa' : ''}" data-acao="som" data-v="${i}">${n}</button>`).join('')}</div>
        <button class="botao" data-acao="entrar">Entrar no arraial</button>
        <p class="erro">${esc(local.erro)}</p>
      </div></div></div>`;
}

// ---------- Eventos ----------
app.addEventListener('input', (ev) => {
  const id = ev.target.id || '';
  if (id.startsWith('casa-')) { local.casaRascunho = local.casaRascunho || {}; local.casaRascunho[id] = ev.target.value; }
});
app.addEventListener('pointerdown', async (ev) => {
  const b = ev.target.closest('[data-toque]');
  if (!b || !sala) return;
  ev.preventDefault();
  const t = agora();
  if (b.dataset.toque === 'ordem') {
    const i = Number(b.dataset.i);
    if (local.escolha != null || local.ordem.includes(i)) return;
    local.ordem.push(i);
    bip(600 + 80 * local.ordem.length);
    if (local.ordem.length === 4) {
      local.escolha = 'ordem';
      render(true);
      await sb.rpc('cr_responder', { p_code: code, p_t: t, p_valor: null, p_ordem: local.ordem });
    } else render(true);
    return;
  }
  if (b.dataset.toque === 'campainha') {
    if (local.toquei) return;
    local.toquei = true;
    tocarSom(somEscolhido()); navigator.vibrate?.(40);
    if (!calmo()) { const r = b.getBoundingClientRect(); festa(r.left + r.width / 2, r.top + r.height / 2, 24, 0.6); }
    render();
    const { data } = await sb.rpc('cr_tocar', { p_code: code, p_t: t, p_opcao: null });
    if (data && !data.ok && data.motivo !== 'bloqueado') { local.toquei = false; render(); }
  } else {
    const i = Number(b.dataset.i);
    const e = sala.estado || {};
    if (TODOS(e.tipo) || (e.tipo === 'sardinha' && e.portador === eu)) {
      if (local.escolha != null || b.disabled) return;
      local.escolha = i;
      bip(700); navigator.vibrate?.(30);
      render();
      await sb.rpc('cr_tocar', { p_code: code, p_t: t, p_opcao: i });
    } else if (e.respondente === eu) {
      bip(700);
      await sb.rpc('cr_tocar', { p_code: code, p_t: t, p_opcao: i });
    }
  }
});

app.addEventListener('click', async (ev) => {
  const b = ev.target.closest('[data-acao]');
  if (!b) return;
  const acao = b.dataset.acao;
  local.erro = '';
  try {
    if (acao === 'criar') {
      b.disabled = true;
      await abrirSala(false);
    } else if (acao === 'ir') {
      const c = document.getElementById('codigo').value.toUpperCase().replace(/[^A-Z]/g, '');
      if (c.length !== 4) { local.erro = 'O código tem 4 letras.'; return render(true); }
      location.search = '?sala=' + c;
    } else if (acao === 'casa-abrir') {
      local.casaAberta = true; render(true);
      document.getElementById('casa-texto')?.focus();
    } else if (acao === 'casa-fechar') {
      local.casaAberta = false; render(true);
    } else if (acao === 'casa-juntar') {
      const r = local.casaRascunho || {};
      const { data } = await sb.rpc('cr_casa_juntar', { p_code: code, p_texto: r['casa-texto'] || '', p_opcoes: [0, 1, 2, 3].map((i) => r['casa-o' + i] || '') });
      if (data?.ok) { local.casaRascunho = {}; local.casaErro = ''; await carregarCasa(); document.getElementById('casa-texto')?.focus(); }
      else { local.casaErro = data?.motivo || 'Não deu.'; render(true); }
    } else if (acao === 'casa-apagar') {
      await sb.rpc('cr_casa_apagar', { p_code: code, p_id: Number(b.dataset.v) });
      await carregarCasa();
    } else if (acao === 'distancia') {
      await sb.rpc('cr_config_distancia', { p_code: code, p_ligado: !sala.distancia });
    } else if (acao === 'som') {
      guardar('carrega.som', b.dataset.v);
      tocarSom(b.dataset.v);
      const nome = document.getElementById('nome')?.value;
      if (nome != null) guardar('carrega.nome', nome);
      render(true);
    } else if (acao === 'opcao-tv') {
      guardar(b.dataset.v, opcaoTV(b.dataset.v, true) ? '0' : '1');
      if (b.dataset.v === 'carrega.3d') { document.getElementById('mj-palco')?.remove(); palco = null; aAbrirPalco = null; abrirPalco(); }
      if (b.dataset.v === 'carrega.voz' && opcaoTV('carrega.voz', true)) voz.diz(ctx(), ['ola'], { ja: true });
      render(true);
    } else if (acao === 'cor') {
      local.corEscolhida = local.escolheu = b.dataset.v;
      const nome = document.getElementById('nome')?.value;
      if (nome != null) guardar('carrega.nome', nome);
      render(true);
    } else if (acao === 'entrar') {
      const nome = document.getElementById('nome').value.trim();
      if (!nome) { local.erro = 'Escreve o teu nome.'; return render(true); }
      guardar('carrega.nome', nome); guardar('carrega.cor', local.corEscolhida);
      b.disabled = true;
      const { error } = await sb.rpc('cr_entrar', { p_code: code, p_nome: nome, p_cor: local.corEscolhida });
      if (error) throw error;
      await sb.rpc('cr_som', { p_code: code, p_som: somEscolhido() });
      bip(520); manterAceso();
      document.activeElement?.blur?.();
      await recarregarJogadores();
      render(true);
    } else if (acao === 'nivel') {
      await sb.rpc('cr_config_nivel', { p_code: code, p_nivel: b.dataset.v });
    } else if (acao === 'duracao') {
      await sb.rpc('cr_config', { p_code: code, p_duracao: b.dataset.v });
    } else if (acao === 'comecar' || acao === 'seguinte') {
      b.disabled = true;
      setTimeout(() => { b.disabled = false; }, 2500);
      manterAceso();
      await sb.rpc('cr_proxima', { p_code: code });
    } else if (acao === 'pronto') {
      if (visto() < 900) return; // o toque em "Próxima ronda" não pode começar logo a seguinte
      b.disabled = true;
      setTimeout(() => { b.disabled = false; }, 1500);
      manterAceso();
      await sb.rpc('cr_pronto', { p_code: code });
    } else if (acao === 'repetir-regras') {
      b.disabled = true;
      setTimeout(() => { b.disabled = false; }, 1500);
      await sb.rpc('cr_repetir', { p_code: code });
    } else if (acao === 'pausa') {
      b.disabled = true;
      await sb.rpc('cr_pausa', { p_code: code, p_ligada: b.dataset.v === '1' });
      b.disabled = false;
    } else if (acao === 'tirar') {
      if (local.confirmaTirar !== b.dataset.v) { local.confirmaTirar = b.dataset.v; return render(true); }
      local.confirmaTirar = null;
      b.disabled = true;
      await sb.rpc('cr_tirar', { p_code: code, p_id: b.dataset.v });
      await recarregar(true);
    } else if (acao === 'ver-jogadores') {
      local.verJogadores = !local.verJogadores; local.confirmaTirar = null;
      // Com a lista aberta o jogo espera; ao fechar, segue
      if (local.verJogadores && sala.fase === 'resultado' && !sala.pausa) { local.pausaDaLista = true; sb.rpc('cr_pausa', { p_code: code, p_ligada: true }).then(() => {}, () => {}); }
      else if (!local.verJogadores && local.pausaDaLista) { local.pausaDaLista = false; sb.rpc('cr_pausa', { p_code: code, p_ligada: false }).then(() => {}, () => {}); }
      render(true);
    } else if (acao === 'dar-comando') {
      local.verJogadores = false;
      if (local.pausaDaLista) { local.pausaDaLista = false; await sb.rpc('cr_pausa', { p_code: code, p_ligada: false }); }
      await sb.rpc('cr_chefe', { p_code: code, p_para: b.dataset.v });
    } else if (acao === 'minijogos') {
      await sb.rpc('cr_config_mj', { p_code: code, p_ligado: b.dataset.v === '1' });
    } else if (acao === 'apostar') {
      bip(500);
      await sb.rpc('cr_apostar', { p_code: code, p_valor: Number(b.dataset.v) });
    } else if (acao === 'palpite') {
      const t = agora();
      const v = Number(String(document.getElementById('palpite')?.value || '').replace(/\s/g, '').replace(',', '.'));
      if (!Number.isFinite(v)) return;
      local.escolha = v;
      document.activeElement?.blur?.();
      render(true);
      await sb.rpc('cr_responder', { p_code: code, p_t: t, p_valor: v, p_ordem: null });
    } else if (acao === 'recomecar') {
      local.ordem = [];
      render(true);
    } else if (acao === 'passar') {
      b.disabled = true;
      await sb.rpc('cr_passar', { p_code: code, p_alvo: b.dataset.v });
    } else if (acao === 'modo-partida') {
      local.modoPartida = b.dataset.v;
      render(true);
    } else if (acao === 'pregar') {
      b.disabled = true;
      await sb.rpc('cr_pregar', { p_code: code, p_vitima: b.dataset.v, p_modo: local.modoPartida });
    } else if (acao === 'roubar') {
      b.disabled = true;
      await sb.rpc('cr_roubar', { p_code: code, p_vitima: b.dataset.v });
    } else if (acao === 'outra') {
      await sb.rpc('cr_reiniciar', { p_code: code });
    } else if (acao === 'menu') {
      const escrito = document.getElementById('palpite')?.value;
      local.menu = b.dataset.v; render(true);
      const campo = document.getElementById('palpite'); if (campo && escrito) campo.value = escrito;
    } else if (acao === 'terminar') {
      const v = b.dataset.v;
      if (local.menu !== v) { local.menu = v; render(true); if (modo === 'tv') app.querySelector(`[data-acao="terminar"][data-v="${v}"]`)?.focus(); return; }
      b.disabled = true;
      const { error } = await sb.rpc('cr_terminar', { p_code: code, p_modo: v });
      if (error) throw error;
      local.menu = ''; local.sumida = false;
      await recarregar(true);
    } else if (acao === 'sair') {
      if (b.dataset.v === 'sair' && local.menu !== 'sair') { local.menu = 'sair'; return render(true); }
      b.disabled = true; local.aSair = true;
      try { await comLimite(sb.rpc('cr_sair', { p_code: code }), 2500); } catch {}
      location.href = location.pathname;
    }
  } catch (e) {
    local.erro = traduzirErro(e);
    render(true);
  }
});

function traduzirErro(e) {
  const m = e?.message || String(e);
  if (m.includes('não existe')) return 'Essa sala não existe. Confirma o código na TV.';
  if (m.includes('cheia')) return 'A sala já tem 8 jogadores.';
  if (m.includes('anonymous') || m.includes('Anonymous')) return 'Não foi possível entrar sem conta. Tenta outra vez daqui a pouco.';
  return 'Algo correu mal: ' + m;
}

// ---------- Arranque ----------
async function arrancar() {
  if (modo === 'inicio') {
    const ultima = ler('carrega.tv');
    render();
    contarAuto();
    if (ultima && !pareceTV()) {
      // Retomar a sala do ecrã principal depois de um recarregamento
      try {
        await sessao();
        const { data } = await sb.from('cr_salas').select('code,host,fase').eq('code', ultima).maybeSingle();
        if (data && data.host === eu && data.fase !== 'fim') {
          const p = document.createElement('p');
          p.innerHTML = `<a href="?tv=${esc(ultima)}">Voltar à sala ${esc(ultima)}</a>`;
          app.querySelector('.botoes')?.appendChild(p);
        }
      } catch {}
    }
    return;
  }
  if (code.length !== 4) { modo = 'inicio'; return render(); }
  try {
    await sessao();
  } catch (e) {
    app.innerHTML = `<div class="tel"><div class="palco"><h2>Sem ligação</h2><p>${esc(traduzirErro(e))}</p></div></div>`;
    return;
  }
  await sincronizar();
  subscrever();
  await recarregar();
  if (modo === 'tv') { manterAceso(); try { ctx(); } catch {} }
  setInterval(() => { tvConduzir(); atualizarTempos(); prepararExtra(); controlarAudio(); if (modo === 'tv') { if (palco?.fase && sala?.fase !== 'minijogo') palco.fecha(); aquecePalco(); } else { vigiaTV(); telMjTick(); } vozTick(); piadaTick(); somDoRespondente(); musicaTick(); }, 100);
  darSinal(true);
  if (modo === 'tv') setTimeout(() => abrirPalco()?.then((p) => p?.preparar()), 2500);
  setInterval(() => { darSinal(); canaisDaTV(); }, 1000);
  setInterval(() => { if (document.visibilityState === 'visible') recarregar(); }, 4000);
  setInterval(sincronizar, 60000);
}

arrancar();
console.log('Carrega! versão', VERSAO);
