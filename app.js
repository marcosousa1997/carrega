import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { DESENHOS } from './desenhos.js?v=4';

const VERSAO = 4;
const SUPABASE_URL = 'https://vafkqanziaqbytapmzni.supabase.co';
const SUPABASE_KEY = 'sb_publishable_VMVdWNbA3A7_9QAr91B-gA_KS9cRsbk';
// Chave própria: o mesmo endereço do GitHub Pages serve as outras apps, e não queremos pisar a sessão delas.
const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { storageKey: 'carrega.auth', persistSession: true, autoRefreshToken: true },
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
  falta_de_luz: { nome: 'Falta de Luz', regra: 'Faltou a luz no arraial! O Galo lê a pergunta e as opções em voz alta. Certo vale 200.' },
  carteirista: { nome: 'Carteirista', regra: 'Todos respondem. Quem acertar mais depressa rouba 200 pontos a quem quiser.' },
  sardinha: { nome: 'Sardinha a Escaldar', regra: 'A sardinha anda de mão em mão: quem a tem responde e, se acertar, atira-a a quem quiser. Queima a uma hora secreta e custa 300 pontos a quem a tiver.' },
  rifa: { nome: 'Rifa', regra: 'Primeiro só se vê o tema. Comprem rifas com os vossos pontos e depois respondam: acertar dá o que jogaram, errar tira.' },
  partida: { nome: 'Partida', regra: 'Certo vale 200. Quem acertar mais depressa prega uma partida a alguém na pergunta seguinte: troca-lhe os botões ou tapa-lhe uma opção.' },
  a_olho: { nome: 'A Olho', regra: 'Perguntas de números. Escrevam um palpite: os três mais perto ganham 300, 200 e 100, e quem acertar em cheio leva 500.' },
  procissao: { nome: 'Procissão', regra: 'Ponham as 4 coisas pela ordem certa, tocando-lhes por ordem no telemóvel. Os certos ganham 500, 400, 300… pela rapidez.' },
  baile: { nome: 'Baile', regra: 'A banda do palco toca um bocadinho de uma música. Quem a reconhecer carrega e escolhe qual é. Certo vale 200; errado tira 100.' },
  risca: { nome: 'Risca e Rabisca', regra: 'O Galo vai desenhando traço a traço. Quem adivinhar carrega e escolhe o que é. Certo vale 200; errado tira 100.' },
  pau_de_sebo: { nome: 'Final do Pau de Sebo', regra: 'Os pontos viram altura no mastro. A cada pergunta todos escorregam, quem erra escorrega mais e quem cai sai. Ganha quem ficar mais alto!' },
};
const PREMIOS = ['um faqueiro', 'um galo de louça', 'um porco de peluche'];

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
const nomeDe = (id) => jogadores.find((j) => j.id === id)?.nome || 'Alguém';
const eus = () => jogadores.find((j) => j.id === eu);
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

// ---------- Desenhos ----------
function bandeiras() {
  const cores = ['#FF6B5E', '#FFD45A', '#5ED39A', '#6FA8FF'];
  let p = '';
  for (let i = 0; i < 25; i++) {
    const x = 10 + i * 40;
    const y = 22 + Math.round(10 * Math.sin((i / 24) * Math.PI));
    p += `<path d="M${x} ${y}l20 1-9 18z" fill="${cores[i % 4]}"/>`;
  }
  let l = '';
  for (let i = 0; i < 13; i++) {
    const x = 20 + i * 80;
    l += `<circle cx="${x}" cy="${8 + Math.round(8 * Math.sin((i / 12) * Math.PI))}" r="5" fill="#FFD45A"/>`;
  }
  return `<svg class="bandeiras" viewBox="0 0 1000 52" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
    <path d="M0 6Q500 26 1000 6" fill="none" stroke="#4A4590" stroke-width="2"/>
    <path d="M0 22Q500 42 1000 22" fill="none" stroke="#4A4590" stroke-width="2"/>${l}${p}</svg>`;
}

function avatar(cor, tam = 48) {
  return `<span class="av" style="width:${tam}px;height:${tam}px;background:${esc(cor)}">
  <svg width="${tam * 0.95}" height="${tam * 0.95}" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="28" r="15" fill="#F4D3B0" stroke="#16133A" stroke-width="2"/>
    <path d="M9 26c0-11 7-17 15-17s15 6 15 17c-4-5-9-7-15-7s-11 2-15 7z" fill="#16133A"/>
    <circle cx="18.5" cy="28" r="1.8" fill="#16133A"/><circle cx="29.5" cy="28" r="1.8" fill="#16133A"/>
    <path d="M24 29q3 4-1 6" fill="none" stroke="#16133A" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M18 37q6 4 12 0" fill="none" stroke="#16133A" stroke-width="1.8" stroke-linecap="round"/></svg></span>`;
}

const GALO = `<svg viewBox="0 0 72 72" role="img" aria-label="Galo apresentador">
  <path d="M58 30c4-5 8-7 8-13M55 27c2-6 2-10 0-14M60 37c5-2 8-6 9-10" fill="none" stroke="#F7F4FF" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M26 20c6-5 17-3 19 6 1 5-1 9 1 13 3 6 10 6 14 1 2 10-6 20-18 21-11 1-20-6-20-17 0-6 2-9 2-13 0-5-1-8 2-11z" fill="#F7F4FF" stroke="#16133A" stroke-width="2"/>
  <path d="M28 15c0-5 4-7 6-4 1-4 6-4 6 0 3-2 6 1 4 5-4-2-11-3-16-1z" fill="#FF6B5E" stroke="#16133A" stroke-width="1.6"/>
  <path d="M26 24l-8 3 8 3z" fill="#FFD45A" stroke="#16133A" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M26 31c-3 1-3 7 0 7 2 0 2-5 0-7z" fill="#FF6B5E"/><circle cx="33" cy="24" r="2" fill="#16133A"/>
  <path d="M32 44l-7-4v8zM32 44l7-4v8z" fill="#6FA8FF" stroke="#16133A" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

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

async function recarregar() {
  if (!code) return;
  const [s, j] = await Promise.all([
    sb.from('cr_salas').select('*').eq('code', code).maybeSingle(),
    sb.from('cr_jogadores').select('*').eq('sala', code).order('entrou_em'),
  ]);
  if (s.data !== undefined) sala = s.data;
  if (j.data) jogadores = j.data;
  local.carregado = true;
  render();
}

function subscrever() {
  if (canal) sb.removeChannel(canal);
  canal = sb.channel('carrega-' + code)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cr_salas', filter: `code=eq.${code}` }, (p) => {
      if (p.new && p.new.code) { sala = p.new; render(); }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cr_jogadores', filter: `sala=eq.${code}` }, () => recarregarJogadores())
    .subscribe((estado) => { if (estado === 'SUBSCRIBED') recarregar(); });
}

async function recarregarJogadores() {
  const { data } = await sb.from('cr_jogadores').select('*').eq('sala', code).order('entrou_em');
  if (data) { jogadores = data; render(); }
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
let travao = null;
async function manterAceso() { try { travao = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && code) { manterAceso(); sincronizar(); recarregar(); }
});

// ---------- Render ----------
function render(forcar = false) {
  const ativo = document.activeElement;
  const chave = sala ? `${sala.fase}:${sala.seq}` : '';
  if (!forcar && ativo && ativo.tagName === 'INPUT' && app.contains(ativo) && chave === local.chave) return;
  local.chave = chave;
  clearTimeout(local.timer);
  if (modo === 'inicio') return renderInicio();
  if (modo === 'tv') return renderTV();
  return renderTel();
}

function renderInicio() {
  app.innerHTML = `<div class="inicio">${bandeiras()}
    <div style="width:110px;height:110px">${GALO}</div>
    <h1>Carrega!</h1>
    <p class="suave">O concurso do arraial: a TV mostra as perguntas e cada telemóvel é uma campainha.</p>
    <div class="botoes">
      <button class="botao" data-acao="criar">Criar sala neste ecrã</button>
      <input class="campo" id="codigo" maxlength="4" placeholder="CÓDIGO" autocomplete="off" autocapitalize="characters">
      <button class="botao secundario" data-acao="ir">Entrar com o telemóvel</button>
      <p class="erro">${esc(local.erro)}</p>
    </div></div>`;
}

// ---------- TV ----------
function jogadoresTV(destaque) {
  if (!jogadores.length) return '';
  return `<div class="jogadores">${jogadores.map((j) => `
    <div class="jog ${j.id === destaque ? 'destaque' : ''}">${avatar(j.cor, 46)}
      <div class="info"><span class="nome">${esc(j.nome)}</span><span class="pts">${j.pontos}</span>
      ${j.id === destaque ? '<span class="marca">A RESPONDER</span>' : ''}</div></div>`).join('')}</div>`;
}

function renderTV() {
  if (!sala) {
    app.innerHTML = `<div class="tv">${bandeiras()}<div class="ecra-centro"><h2>Sala ${esc(code)}</h2><p class="suave">A ligar…</p></div></div>`;
    return;
  }
  if (sala.fase === 'espera') return tvLobby();
  if (sala.fase === 'fim') return tvFim();
  return tvJogo();
}

function tvLobby() {
  const link = `${location.origin}${location.pathname}?sala=${code}`;
  const dur = sala.duracao;
  app.innerHTML = `<div class="tv">${bandeiras()}
    <div class="lobby">
      <div style="display:flex;flex-direction:column;align-items:center;gap:1.4vw;text-align:center">
        <div class="qr">${qrSvg(link)}</div>
        <div class="suave">Lê o código com a câmara ou vai a</div>
        <div style="font-weight:600;word-break:break-all">${esc(link.replace(/^https?:\/\//, ''))}</div>
        <div class="codigo-grande">${esc(code)}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:1.4vw">
        <div class="galo">${GALO}<div class="balao">${jogadores.length ? `Já cá estão ${jogadores.length}. Quem falta chegar ao arraial?` : 'Bem-vindos ao arraial! Entrem com o telemóvel.'}</div></div>
        <div class="lista-lobby">${jogadores.map((j) => `<div class="jog">${avatar(j.cor, 46)}<div class="info"><span class="nome">${esc(j.nome)}</span></div></div>`).join('') || '<div class="suave">Ainda ninguém…</div>'}</div>
        <div class="rotulo">Duração</div>
        <div class="duracoes">
          ${[['curta', 'Curta · 11 perguntas'], ['normal', 'Normal · 26'], ['longa', 'Longa · 42']].map(([k, t]) => `<button data-acao="duracao" data-v="${k}" class="${dur === k ? 'ativa' : ''}">${t}</button>`).join('')}
        </div>
        <div><button class="botao" data-acao="comecar" ${jogadores.length ? '' : 'disabled'}>Começar</button></div>
      </div>
    </div></div>`;
}

const ordenar = (lista) => [...lista].sort((a, b) => ((b.altura ?? -1) - (a.altura ?? -1)) || (b.pontos - a.pontos));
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

// Falta de Luz: o Galo lê a pergunta pela voz portuguesa do browser
let falouSeq = -1;
function falar(texto) {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    const vozes = s.getVoices();
    u.voice = vozes.find((v) => v.lang === 'pt-PT') || vozes.find((v) => v.lang?.startsWith('pt')) || null;
    u.lang = 'pt-PT';
    u.rate = 0.95;
    s.speak(u);
  } catch {}
}
function textoFalado(p) {
  return `${p.texto} ${p.opcoes.map((o, i) => `${LETRAS[i]}: ${o}.`).join(' ')}`;
}

function fraseGalo() {
  const e = sala.estado || {};
  const t = agora();
  const eleg = e.elegiveis || jogadores.length;
  if (sala.fase === 'pergunta') {
    if (t < sala.abre_em) return e.intro ? TIPOS[e.tipo]?.regra : 'Atenção…';
    if (e.tipo === 'falta_de_luz') return 'Faltou a luz! Ouçam com atenção…';
    if (e.tipo === 'sardinha') return `A sardinha está a escaldar na mão de ${nomeDe(e.portador)}. Responde depressa!`;
    if (e.tipo === 'rifa' && t < e.pergunta_em) return 'Comprem as vossas rifas! Quem arrisca mais?';
    if (e.tipo === 'a_olho') return `A olho! Já chegaram ${e.respondidos || 0} palpites.`;
    if (e.tipo === 'procissao') return `Ponham a procissão em ordem! ${e.respondidos || 0} já estão.`;
    if (e.tipo === 'diz_que_diz') return `Diz que diz… quem arrisca agora leva ${palavrasDQD(sala.pergunta?.texto, t).vale}.`;
    if (e.tipo === 'desfolhada') return `As opções estão a cair. Agora vale ${valeDesfolhada(t)}.`;
    if (TODOS(e.tipo)) return `Já responderam ${e.respondidos || 0} de ${eleg}.`;
    if (e.respondente) return `${nomeDe(e.respondente)}, desembucha!`;
    if (e.tipo === 'baile' && local.semMusica === sala.seq) return 'Esta música não quis tocar. Passamos à próxima!';
    if (e.tipo === 'baile' && !e.ultimo_erro) return 'Música, maestro! Quem a conhecer, carrega!';
    if (e.tipo === 'risca' && !e.ultimo_erro) return 'O que é que estou a desenhar? Quem souber, carrega!';
    if (e.ultimo_erro) return `Errado! ${nomeDe(e.ultimo_erro.jogador)} fica de fora. Mais alguém?`;
    return 'Quem souber, carrega!';
  }
  if (e.vencedor) return `${nomeDe(e.vencedor)} acertou! Mais 200 para a conta.`;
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
    if (!n) return 'Ninguém acertou. Que vergonha para o arraial!';
    if (n === jogadores.length) return 'Toda a gente acertou. Esta estava fácil.';
    return `${n === 1 ? 'Só uma pessoa acertou' : n + ' acertaram'}.`;
  }
  return 'Ninguém acertou. Fica para a próxima.';
}

function mastros(destaque) {
  const comAltura = jogadores.filter((j) => j.altura != null);
  const max = Math.max(100, ...comAltura.map((j) => Number(j.altura)));
  return `<div class="mastros">${jogadores.map((j) => {
    const h = Math.max(0, Number(j.altura ?? 0));
    const d = (sala.estado?.alturas || {})[j.id];
    return `<div class="mastro ${h <= 0 ? 'caiu' : ''} ${j.id === destaque ? 'destaque' : ''}">
      <div class="pau"><div class="quem" style="bottom:calc((100% - 44px) * ${(h / max).toFixed(3)})">${avatar(j.cor, 44)}</div></div>
      <div class="nome">${esc(j.nome)}</div><div class="suave">${h <= 0 ? 'caiu' : Math.round(h) + ' m'}${sala.fase === 'resultado' && d != null ? ` <span style="color:${d > 0 ? 'var(--verde)' : 'var(--vermelho)'}">${d > 0 ? '+' : ''}${d}</span>` : ''}</div></div>`;
  }).join('')}</div>`;
}

function tvJogo() {
  const e = sala.estado || {};
  const ronda = sala.plano?.[sala.ronda] || {};
  const tipo = TIPOS[e.tipo] || TIPOS.aquecimento;
  const t = agora();
  const topo = `<div class="topo"><div style="display:flex;align-items:center;gap:1.2vw">
      <span class="chip">RONDA ${sala.ronda + 1} · ${tipo.nome.toUpperCase()}</span>
      <span class="suave">Palco do arraial · pergunta ${sala.pergunta_n} de ${ronda.n || '?'}</span></div>
      <div class="suave">Sala <span class="codigo" style="color:var(--texto)">${esc(code)}</span></div></div>`;
  const rodape = e.tipo === 'pau_de_sebo' ? mastros(e.respondente) : jogadoresTV(e.respondente);

  if (sala.fase === 'pergunta' && t < sala.abre_em) {
    const intro = e.intro;
    app.innerHTML = `<div class="tv">${bandeiras()}${topo}
      <div class="ecra-centro">
        ${intro ? `<div class="suave rotulo">Ronda ${sala.ronda + 1}</div><h2>${tipo.nome}</h2>` : `<h2>Pergunta ${sala.pergunta_n}</h2>`}
        <div class="galo">${GALO}<div class="balao">${esc(fraseGalo())}</div></div>
        <div class="grande" id="contagem"></div>
      </div>${rodape}</div>`;
    agendar(sala.abre_em - t);
    return;
  }

  const p = sala.pergunta || { opcoes: [] };
  if (!p.opcoes) p.opcoes = [];
  const resultado = sala.fase === 'resultado';
  const certa = e.certa;
  const escuro = e.tipo === 'falta_de_luz' && !resultado;
  if (escuro && falouSeq !== sala.seq) { falouSeq = sala.seq; falar(textoFalado(p)); }
  const removidas = e.removidas || [];
  const opcoes = p.opcoes.map((o, i) => {
    let cls = resultado ? (i === certa ? 'certa' : 'apagada') : '';
    if (!resultado && removidas.includes(i)) cls = 'caiu';
    const txt = escuro ? '?' : removidas.includes(i) && !resultado ? 'caiu' : esc(o);
    return `<div class="opcao ${cls}"><span class="letra" style="background:${OPCORES[i]}">${LETRAS[i]}</span><span>${txt}</span></div>`;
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
    app.innerHTML = `<div class="tv">${bandeiras()}${topo}
      <div class="ecra-centro"><div class="rotulo">Tema da rifa</div><h2>${esc(p.tema)}</h2>
        <div class="galo">${GALO}<div class="balao">${esc(fraseGalo())}</div></div>
        <div class="jogadores" style="width:80vw">${jogadores.map((j) => `<div class="jog">${avatar(j.cor, 46)}<div class="info"><span class="nome">${esc(j.nome)}</span><span class="pts">${ap[j.id] != null ? ap[j.id] + ' em rifas' : '…'}</span></div></div>`).join('')}</div>
        <div class="grande" id="contagem-rifa"></div></div></div>`;
    return;
  }
  if (e.formato === 'numero') {
    const extra = resultado ? `<div class="grande" style="color:var(--verde)">${fmtNum(e.valor_certo)}${p.unidade ? ' <span style="font-size:.5em">' + esc(p.unidade) + '</span>' : ''}</div>` : `<p class="suave" style="font-size:1.3em;margin:0">Escrevam o palpite no telemóvel${p.unidade ? ' (em ' + esc(p.unidade) + ')' : ''}.</p>`;
    app.innerHTML = `<div class="tv">${bandeiras()}${topo}<div class="meio"><div class="esq"><span class="tema">${esc(p.tema)}</span><h2 class="pergunta">${esc(p.texto)}</h2>
      ${resultado ? '' : `<div class="tempo"><div class="trilho"><div class="enchimento" id="barra"></div></div><span class="seg" id="seg"></span></div>`}${extra}
      ${resultado ? `<div class="cartao"><span class="rotulo">Palpites</span>${(e.palpites || []).map((x) => `<div class="linha-ordem"><span class="nome">${esc(nomeDe(x.id))}</span><span>${fmtNum(x.valor)}</span><span style="width:4em;text-align:right;color:var(--verde);font-weight:700">${x.pts ? '+' + x.pts : ''}</span></div>`).join('') || '<span class="suave">Ninguém respondeu.</span>'}</div>` : ''}
      </div><div class="dir"><div class="cartao"><div class="galo">${GALO}<div class="balao" id="galo-frase">${esc(fraseGalo())}</div></div></div>${resultado ? '<button class="botao" data-acao="seguinte">Seguinte</button>' : ''}</div></div>${rodape}</div>`;
    atualizarTempos();
    return;
  }
  if (e.formato === 'ordem') {
    const certaOrd = e.ordem_certa || [];
    const itens = resultado
      ? certaOrd.map((i, k) => `<div class="opcao certa"><span class="letra" style="background:${OPCORES[i]}">${k + 1}</span><span>${esc(p.opcoes[i])}</span></div>`).join('')
      : p.opcoes.map((o, i) => `<div class="opcao"><span class="letra" style="background:${OPCORES[i]}">${LETRAS[i]}</span><span>${esc(o)}</span></div>`).join('');
    app.innerHTML = `<div class="tv">${bandeiras()}${topo}<div class="meio"><div class="esq"><span class="tema">${esc(p.tema)}</span><h2 class="pergunta">${esc(p.texto)}</h2>
      ${resultado ? '' : `<div class="tempo"><div class="trilho"><div class="enchimento" id="barra"></div></div><span class="seg" id="seg"></span></div>`}
      <div class="opcoes" style="grid-template-columns:1fr">${itens}</div></div>
      <div class="dir"><div class="cartao"><div class="galo">${GALO}<div class="balao" id="galo-frase">${esc(fraseGalo())}</div></div></div>${lado}${resultado ? '<button class="botao" data-acao="seguinte">Seguinte</button>' : ''}</div></div>${rodape}</div>`;
    atualizarTempos();
    return;
  }
  if (e.tipo === 'sardinha') {
    const dono = e.queimou || e.passado_a || e.portador;
    const jd = jogadores.find((j) => j.id === dono);
    lado = `<div class="cartao" style="align-items:center;text-align:center"><span class="rotulo">${e.queimou ? 'Queimou-se' : 'A sardinha está com'}</span>${jd ? avatar(jd.cor, 72) : ''}<strong style="font-size:1.4em">${esc(nomeDe(dono))}</strong>${SARDINHA}</div>`;
  }
  if (e.partida && !resultado) {
    lado += `<div class="cartao"><span class="rotulo">Partida em curso</span><span>${esc(nomeDe(e.partida.vitima))} tem ${e.partida.modo === 'trocar' ? 'os botões trocados' : 'uma opção tapada'}.</span></div>`;
  }
  if (escuro) enunciado = `<h2 class="pergunta">Faltou a luz!</h2><div><button class="botao secundario" data-acao="repetir">Repetir a pergunta</button></div>`;
  else if (e.formato === 'musica') enunciado = `<div class="baile"><div class="disco ${resultado ? '' : 'a-tocar'}"></div><h2 class="pergunta">${resultado ? 'Era esta!' : 'Que música é esta?'}</h2></div>`;
  else if (e.formato === 'desenho') enunciado = `<div class="folha">${desenhoSvg(resultado)}</div>`;
  else if (e.tipo === 'diz_que_diz' && !resultado) enunciado = `<h2 class="pergunta" id="dqd">${esc(palavrasDQD(p.texto, t).mostrado)}</h2>`;
  else enunciado = `<h2 class="pergunta">${esc(p.texto)}</h2>`;

  const botaoSeguinte = resultado ? `<button class="botao" data-acao="seguinte">Seguinte</button>` : '';
  app.innerHTML = `<div class="tv ${escuro ? 'apagao' : ''}">${bandeiras()}${topo}
    <div class="meio">
      <div class="esq">
        <span class="tema">${escuro ? '' : esc(p.tema)}</span>
        ${enunciado}
        ${resultado ? '' : `<div class="tempo"><div class="trilho"><div class="enchimento" id="barra"></div></div><span class="seg" id="seg"></span></div>`}
        <div class="opcoes">${opcoes}</div>
      </div>
      <div class="dir">
        <div class="cartao"><div class="galo">${GALO}<div class="balao" id="galo-frase">${esc(fraseGalo())}</div></div></div>
        ${lado}
        ${botaoSeguinte}
      </div>
    </div>
    ${rodape}</div>`;
  atualizarTempos();
}

function tvFim() {
  const ord = ordenar(jogadores);
  const final = ord.some((j) => j.altura != null);
  const alturas = ['13vw', '10vw', '8vw'];
  const ordemPodio = [1, 0, 2].filter((i) => ord[i]);
  app.innerHTML = `<div class="tv">${bandeiras()}
    <div class="ecra-centro">
      <h2>${ord[0] ? esc(ord[0].nome) + ' ganhou!' : 'Fim'}</h2>
      <div class="galo">${GALO}<div class="balao">Prémios da quermesse: ${ord.slice(0, 3).map((j, i) => `${esc(j.nome)} leva ${PREMIOS[i]}`).join('; ')}.</div></div>
      <div class="podio">${ordemPodio.map((i) => `<div class="lugar">${avatar(ord[i].cor, 64)}<strong>${esc(ord[i].nome)}</strong><span class="suave">${final ? (ord[i].altura > 0 ? Math.round(ord[i].altura) + ' m no mastro' : 'caiu do mastro') : ord[i].pontos + ' pontos'}</span>
        <div class="bloco" style="height:${alturas[i]}">${i + 1}.º<span class="premio">${PREMIOS[i]}</span></div></div>`).join('')}</div>
      ${ord.length > 3 ? `<p class="suave">${ord.slice(3).map((j, i) => `${i + 4}.º ${esc(j.nome)}`).join(' · ')}</p>` : ''}
      ${souHost() ? '<button class="botao" data-acao="outra">Jogar outra vez</button>' : ''}
    </div></div>`;
}

function atualizarTempos() {
  if (!sala) return;
  const t = agora();
  const e = sala.estado || {};
  const barra = document.getElementById('barra');
  const seg = document.getElementById('seg');
  if (barra && sala.fase === 'pergunta') {
    let fim = sala.fecha_em, ini = sala.abre_em;
    if (e.respondente && e.resposta_ate) { fim = e.resposta_ate; ini = e.resposta_ate - 8000; }
    const resto = Math.max(0, fim - t);
    barra.style.width = `${Math.min(100, (resto / Math.max(1, fim - ini)) * 100)}%`;
    if (seg) seg.textContent = `${Math.ceil(resto / 1000)} s`;
  }
  const contR = document.getElementById('contagem-rifa');
  if (contR && e.pergunta_em) contR.textContent = Math.max(0, Math.ceil((e.pergunta_em - t) / 1000)) || '';
  const cont = document.getElementById('contagem');
  if (cont && sala.abre_em) cont.textContent = Math.max(0, Math.ceil((sala.abre_em - t) / 1000)) || '';
  const contTel = document.getElementById('conta-resposta');
  if (contTel && e.resposta_ate) contTel.textContent = `${Math.max(0, Math.ceil((e.resposta_ate - t) / 1000))} s`;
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
    const frase = document.getElementById('galo-frase');
    if (frase && (e.tipo === 'diz_que_diz' || e.tipo === 'desfolhada')) {
      const f = fraseGalo();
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
  if (sala.fase === 'pergunta') {
    if (t < sala.abre_em) return;
    if (e.tipo === 'sardinha') {
      if (Date.now() - (local.verSardinha || 0) > 900) { local.verSardinha = Date.now(); chamar('cr_sardinha_ver'); return; }
    }
    if (CAMP(e.tipo)) {
      if (e.tipo === 'baile' && local.semMusica === sala.seq && !e.respondente) { chamar('cr_fechar'); return; }
      if (e.respondente) { if (t > e.resposta_ate) chamar('cr_tempo_resposta'); }
      else if (e.janela_ate && t >= e.janela_ate) chamar('cr_decidir');
      else if (t > sala.fecha_em) chamar('cr_fechar');
      else if (jogadores.length && (e.bloqueados || []).length >= jogadores.length) chamar('cr_fechar');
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
      if (Date.now() - local.resultadoDesde > 3500) chamar('cr_proxima');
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
    if (Date.now() - local.resultadoDesde > 6500) chamar('cr_proxima');
  }
}

// ---------- Telemóvel ----------
function cabecaTel(me, etiqueta) {
  const ord = ordenar(jogadores);
  const pos = ord.findIndex((j) => j.id === eu) + 1;
  const extra = me.altura != null ? ` · ${me.altura > 0 ? Math.round(me.altura) + ' m no mastro' : 'caíste'}` : '';
  return `${bandeiras()}<div class="cabeca">${avatar(me.cor, 48)}
    <div class="info"><span class="nome">${esc(me.nome)}</span><span class="sub">${me.pontos} pontos${pos ? ` · ${pos}.º lugar` : ''}${extra}</span></div>
    ${etiqueta ? `<span class="etiqueta">${esc(etiqueta)}</span>` : ''}</div>`;
}

function rodapeTel() {
  return `<div class="rodape-tel"><span class="ponto"></span><span>Sala ${esc(code)} · relógio acertado</span></div>`;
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
  if (sala.seq !== local.seq) { local.seq = sala.seq; local.escolha = null; local.toquei = false; local.ordem = []; local.modoPartida = null; }
  const e = sala.estado || {};
  const tipo = TIPOS[e.tipo];
  const t = agora();
  let corpo = '';

  if (sala.fase === 'espera') {
    corpo = `<div class="palco">${avatar(me.cor, 120)}<h2>Estás dentro!</h2><p>Olha para a TV. O jogo começa quando o anfitrião carregar em Começar.</p>
      <p>${jogadores.length} no arraial</p></div>`;
  } else if (sala.fase === 'fim') {
    const ord = ordenar(jogadores);
    const pos = ord.findIndex((j) => j.id === eu) + 1;
    corpo = `<div class="palco"><div class="grande">${pos}.º</div><h2>${pos === 1 ? 'Ganhaste!' : pos <= 3 ? 'Pódio!' : 'Fica para a próxima'}</h2>
      <p>${me.pontos} pontos${pos <= 3 ? ` · levas ${PREMIOS[pos - 1]}` : ''}</p></div>`;
  } else if (sala.fase === 'pergunta' && t < sala.abre_em) {
    corpo = `<div class="palco">${e.intro ? `<p>Ronda ${sala.ronda + 1}</p><h2>${tipo?.nome || ''}</h2><p>${esc(tipo?.regra || '')}</p>` : `<h2>Pergunta ${sala.pergunta_n}</h2><p>Prepara-te…</p>`}</div>`;
    agendar(sala.abre_em - t);
  } else if (sala.fase === 'resultado') {
    corpo = telResultado(me, e);
  } else if (e.tipo === 'sardinha') {
    const p = sala.pergunta;
    if (e.portador === eu) corpo = `<div class="palco">${SARDINHA}<h2>A sardinha está contigo!</h2><div class="pergunta-tel">${esc(p.texto)}</div></div>${botoesResp(p, e)}`;
    else corpo = `<div class="palco">${SARDINHA}<h2>A sardinha está com ${esc(nomeDe(e.portador))}</h2><p>Reza para que não ta atire a ti.</p></div>`;
  } else if (e.tipo === 'rifa' && t < e.pergunta_em) {
    const minha = (e.apostas || {})[eu];
    const lim = Math.max(me.pontos, 100);
    agendar(e.pergunta_em - t);
    corpo = `<div class="palco"><p>Tema</p><h2>${esc(sala.pergunta?.tema || '')}</h2><p>${minha != null ? `Compraste ${minha} em rifas. Podes mudar até a pergunta aparecer.` : 'Quanto arriscas?'}</p></div>
      <div class="botoes-resp">${[0, 100, 200, 300, 500].map((v, i) => `<button class="resp ${minha === v ? 'escolhida' : ''}" data-acao="apostar" data-v="${v}" style="background:${['#BDB8E6', ...OPCORES][i]}" ${v > lim ? 'disabled' : ''} ><span class="letra">${v}</span><span>${v ? 'pontos' : 'não jogo'}</span></button>`).join('')}</div>`;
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
      <div class="botoes-resp" style="grid-template-columns:1fr">${p.opcoes.map((o, i) => { const k = local.ordem.indexOf(i); return `<button class="resp" data-toque="ordem" data-i="${i}" style="background:${OPCORES[i]};min-height:64px" ${k >= 0 ? 'disabled' : ''}><span class="letra">${k >= 0 ? k + 1 : '·'}</span><span>${esc(o)}</span></button>`; }).join('')}</div>`;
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
      if (e.tipo === 'falta_de_luz') topoTel = `<h2>Faltou a luz!</h2><p>Ouve o Galo e escolhe a letra.</p>`;
      else if (e.tipo === 'diz_que_diz') topoTel = `<h2>Diz que diz…</h2><p>A pergunta está a sair na TV. Arrisca quando souberes.</p>`;
      else topoTel = `<div class="pergunta-tel">${esc(p.texto)}</div>`;
      corpo = `<div class="palco">${topoTel}</div>${botoesResp(p, e)}`;
    }
  } else {
    const bloqueado = (e.bloqueados || []).includes(eu);
    const p = sala.pergunta;
    if (bloqueado) {
      corpo = `<div class="palco"><h2>Erraste!</h2><p>Ficas de fora desta pergunta.</p></div>`;
    } else if (e.respondente === eu) {
      corpo = `<div class="palco"><div class="campainha" style="background:var(--amarelo)">1.º!<small>responde já</small></div>
        <p>Tens <strong id="conta-resposta"></strong></p></div>${botoesResp(p, e)}`;
    } else if (e.respondente) {
      corpo = `<div class="palco"><h2>${esc(nomeDe(e.respondente))} está a responder…</h2><p>Se errar, a campainha volta a abrir para quem carregou a seguir.</p></div>`;
    } else if (local.toquei) {
      corpo = `<div class="palco"><div class="campainha" style="background:${esc(me.cor)};opacity:.7">Já está!<small>a ver quem foi primeiro…</small></div></div>`;
    } else if (t > sala.fecha_em) {
      corpo = `<div class="palco"><h2>Tempo esgotado</h2></div>`;
    } else {
      corpo = `<div class="palco"><button class="campainha" data-toque="campainha" style="background:${esc(me.cor)}" aria-label="Carregar na campainha">CARREGA!<small>quem souber, carrega</small></button>
        <p>${e.tipo === 'baile' ? 'Ouve a música na TV' : e.tipo === 'risca' ? 'Olha para o desenho na TV' : 'Olha para a pergunta na TV'}</p></div>`;
    }
  }
  app.innerHTML = `<div class="tel">${cabecaTel(me, tipo && sala.fase !== 'espera' && sala.fase !== 'fim' ? tipo.nome : '')}${corpo}${rodapeTel()}</div>`;
  atualizarTempos();
}

function telResultado(me, e) {
  const p = sala.pergunta || { opcoes: [] };
  if (!p.opcoes) p.opcoes = [];
  const certaTxt = `<p>A resposta certa era</p><h2 style="color:${OPCORES[e.certa] || 'inherit'}">${esc(p.opcoes[e.certa] ?? '')}</h2>`;
  if (e.tipo === 'sardinha') {
    if (e.queimou) return `<div class="palco">${SARDINHA}<h2>${e.queimou === eu ? 'Queimou-se na tua mão!' : `Queimou-se na mão de ${esc(nomeDe(e.queimou))}!`}</h2><div class="grande" style="color:var(--vermelho)">${e.queimou === eu ? '−300' : ''}</div></div>`;
    if (e.portador === eu && e.acertou && !e.passado_a) {
      return `<div class="palco"><h2>Acertaste! +100</h2><p>A quem atiras a sardinha?</p></div>
        <div class="botoes-resp">${jogadores.filter((j) => j.id !== eu).map((j) => `<button class="resp" data-acao="passar" data-v="${j.id}" style="background:${esc(j.cor)}">${esc(j.nome)}</button>`).join('')}</div>`;
    }
    if (e.passado_a === eu) return `<div class="palco">${SARDINHA}<h2>${esc(nomeDe(e.portador))} atirou-te a sardinha!</h2><p>Prepara-te para responder.</p></div>`;
    return `<div class="palco">${certaTxt}<p>${esc(fraseGalo())}</p></div>`;
  }
  if (e.tipo === 'partida' && e.pregador === eu && !e.pregou) {
    if (!local.modoPartida) {
      return `<div class="palco"><h2>Acertaste primeiro!</h2><p>Que partida queres pregar?</p></div>
        <div class="botoes-resp" style="grid-template-columns:1fr"><button class="resp" data-acao="modo-partida" data-v="trocar" style="background:var(--azul)">Trocar-lhe os botões de sítio</button>
        <button class="resp" data-acao="modo-partida" data-v="tapar" style="background:var(--rosa)">Tapar-lhe uma opção</button></div>`;
    }
    return `<div class="palco"><h2>A quem?</h2><p>${local.modoPartida === 'trocar' ? 'Botões trocados' : 'Uma opção tapada'} na próxima pergunta.</p></div>
      <div class="botoes-resp">${jogadores.filter((j) => j.id !== eu).map((j) => `<button class="resp" data-acao="pregar" data-v="${j.id}" style="background:${esc(j.cor)}">${esc(j.nome)}</button>`).join('')}</div>`;
  }
  if (e.formato === 'numero') {
    const g = (e.ganhos || {})[eu] || 0;
    return `<div class="palco"><p>A resposta certa era</p><h2>${fmtNum(e.valor_certo)} ${esc(p.unidade || '')}</h2><div class="grande" style="color:${g ? 'var(--verde)' : 'inherit'}">${g ? '+' + g : '—'}</div></div>`;
  }
  if (e.formato === 'ordem') {
    const g = (e.ganhos || {})[eu] || 0;
    return `<div class="palco"><p>A ordem certa era</p><p style="color:var(--texto);font-weight:600">${(e.ordem_certa || []).map((i) => esc(p.opcoes[i])).join(' → ')}</p><div class="grande" style="color:${g ? 'var(--verde)' : 'inherit'}">${g ? '+' + g : '—'}</div></div>`;
  }
  if (e.tipo === 'carteirista' && e.ladrao === eu && !e.roubo) {
    return `<div class="palco"><h2>És o carteirista!</h2><p>A quem roubas 200 pontos?</p></div>
      <div class="botoes-resp">${jogadores.filter((j) => j.id !== eu).map((j) => `<button class="resp" data-acao="roubar" data-v="${j.id}" style="background:${esc(j.cor)}">${esc(j.nome)}<br>${j.pontos}</button>`).join('')}</div>`;
  }
  if (e.tipo === 'pau_de_sebo') {
    const d = (e.alturas || {})[eu];
    if (d == null) return `<div class="palco">${certaTxt}<p>Já estavas fora do mastro.</p></div>`;
    return `<div class="palco">${certaTxt}<div class="grande" style="color:${d > 0 ? 'var(--verde)' : 'var(--vermelho)'}">${d > 0 ? '+' : ''}${d} m</div>
      <p>${me.altura > 0 ? (d > 0 ? 'Subiste no mastro!' : d > -10 ? 'Escorregaste um bocadinho.' : 'Escorregaste a valer!') : 'Caíste do mastro!'}</p></div>`;
  }
  let ganhou = (e.ganhos || {})[eu] || 0;
  let extra = '';
  if (e.roubo) {
    if (e.roubo.de === eu) { extra = `<p>${esc(nomeDe(e.roubo.para))} roubou-te 200 pontos!</p>`; }
    else if (e.roubo.para === eu) { extra = `<p>Roubaste 200 pontos a ${esc(nomeDe(e.roubo.de))}.</p>`; }
  } else if (e.tipo === 'carteirista' && e.ladrao) {
    extra = `<p>${esc(nomeDe(e.ladrao))} está a escolher a quem roubar…</p>`;
  }
  if (e.pregou && e.pregou.vitima === eu) extra += `<p><strong>${esc(nomeDe(e.pregou.de))} pregou-te uma partida para a próxima!</strong></p>`;
  const msg = ganhou > 0 ? 'Boa!' : ganhou < 0 ? 'Ai! Erraste.' : e.vencedor ? `${esc(nomeDe(e.vencedor))} foi mais rápido.` : 'Desta vez não.';
  return `<div class="palco">${certaTxt}<div class="grande" style="color:${ganhou > 0 ? 'var(--verde)' : ganhou < 0 ? 'var(--vermelho)' : 'inherit'}">${ganhou ? (ganhou > 0 ? '+' : '') + ganhou : '—'}</div><p>${msg}</p>${extra}</div>`;
}

function botoesResp(p, e) {
  const removidas = e.removidas || [];
  const soLetras = e.tipo === 'falta_de_luz';
  const partida = e.partida && e.partida.vitima === eu ? e.partida : null;
  let ordem = [0, 1, 2, 3];
  if (partida?.modo === 'trocar') ordem = [2, 0, 3, 1];
  const aviso = partida ? `<p class="erro" style="text-align:center;width:100%">${esc(nomeDe(partida.de))} ${partida.modo === 'trocar' ? 'trocou-te os botões!' : 'tapou-te uma opção!'}</p>` : '';
  return `${aviso}<div class="botoes-resp">${ordem.map((i) => {
    const o = p.opcoes[i];
    const caiu = removidas.includes(i);
    const tapada = partida?.modo === 'tapar' && partida.tapada === i;
    const cor = partida?.modo === 'trocar' ? '#BDB8E6' : OPCORES[i];
    return `<button class="resp" data-toque="resp" data-i="${i}" style="background:${cor}" ${caiu || tapada ? 'disabled' : ''}>
    <span class="letra">${LETRAS[i]}</span><span>${tapada ? 'tapada' : caiu ? 'caiu' : soLetras ? '' : esc(o)}</span></button>`;
  }).join('')}</div>`;
}

function desenhoSvg(completo) {
  const tracos = DESENHOS[local.extraSeq === sala.seq ? local.extra : ''] || [];
  if (!tracos.length) return `<p class="suave">O Galo está a afiar o lápis…</p>`;
  return `<svg id="desenho" viewBox="0 0 200 200" role="img" aria-label="Desenho do Galo">${tracos.map((d, i) => `<path d="${d}" pathLength="1" data-i="${i}" style="stroke-dasharray:1;stroke-dashoffset:${completo ? 0 : 1}"/>`).join('')}</svg>`;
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
  if (sala.fase === 'pergunta' && agora() >= sala.abre_em && a.paused && !a.ended && !local.audioTentou) {
    local.audioTentou = true;
    a.play().catch(() => { local.semMusica = sala.seq; render(); });
  }
  if (sala.fase === 'pergunta' && agora() < sala.abre_em) local.audioTentou = false;
}

const fmtNum = (v) => (v == null ? '' : Number(v).toLocaleString('pt-PT', { maximumFractionDigits: 3 }));
const SARDINHA = `<svg viewBox="0 0 120 48" width="120" height="48" role="img" aria-label="Sardinha">
  <path d="M8 24c18-16 58-18 84-6l18-12-6 18 6 18-18-12c-26 12-66 10-84-6z" fill="#B9C6D8" stroke="#16133A" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M30 18q6 6 0 12M44 16q6 8 0 16M58 16q6 8 0 16" fill="none" stroke="#16133A" stroke-width="2" stroke-linecap="round"/>
  <circle cx="18" cy="22" r="2.6" fill="#16133A"/><path d="M40 6q4-6 8 0M56 4q4-6 8 0M72 6q4-6 8 0" fill="none" stroke="#FF6B5E" stroke-width="2.5" stroke-linecap="round"/></svg>`;

function telEntrar() {
  const nome = ler('carrega.nome') || '';
  const cor = local.corEscolhida || ler('carrega.cor') || CORES[jogadores.length % CORES.length];
  local.corEscolhida = cor;
  const usadas = jogadores.map((j) => j.cor);
  app.innerHTML = `<div class="tel">${bandeiras()}
    <div class="palco"><div style="width:90px;height:90px">${GALO}</div><h2>Entrar na sala ${esc(code)}</h2>
      <div class="form-tel">
        <input class="campo" id="nome" maxlength="16" placeholder="O teu nome" value="${esc(nome)}" autocomplete="nickname">
        <div class="rotulo" style="text-align:left">A tua cor</div>
        <div class="cores">${CORES.map((c) => `<button class="cor ${c === cor ? 'ativa' : ''}" data-acao="cor" data-v="${c}" style="background:${c};${usadas.includes(c) && c !== cor ? 'opacity:.35' : ''}" aria-label="Cor"></button>`).join('')}</div>
        <button class="botao" data-acao="entrar">Entrar no arraial</button>
        <p class="erro">${esc(local.erro)}</p>
      </div></div></div>`;
}

// ---------- Eventos ----------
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
    bip(880); navigator.vibrate?.(40);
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
      await sessao();
      const { data, error } = await sb.rpc('cr_criar_sala', { p_duracao: 'normal' });
      if (error) throw error;
      guardar('carrega.tv', data);
      location.search = '?tv=' + data;
    } else if (acao === 'ir') {
      const c = document.getElementById('codigo').value.toUpperCase().replace(/[^A-Z]/g, '');
      if (c.length !== 4) { local.erro = 'O código tem 4 letras.'; return render(true); }
      location.search = '?sala=' + c;
    } else if (acao === 'cor') {
      local.corEscolhida = b.dataset.v;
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
      bip(520); manterAceso();
      document.activeElement?.blur?.();
      await recarregarJogadores();
      render(true);
    } else if (acao === 'duracao') {
      await sb.rpc('cr_config', { p_code: code, p_duracao: b.dataset.v });
    } else if (acao === 'comecar' || acao === 'seguinte') {
      b.disabled = true;
      manterAceso();
      await sb.rpc('cr_proxima', { p_code: code });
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
    } else if (acao === 'repetir') {
      if (sala?.pergunta) falar(textoFalado(sala.pergunta));
    } else if (acao === 'outra') {
      await sb.rpc('cr_reiniciar', { p_code: code });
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
    if (ultima) {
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
  if (modo === 'tv') manterAceso();
  setInterval(() => { tvConduzir(); atualizarTempos(); prepararExtra(); controlarAudio(); }, 100);
  setInterval(() => { if (document.visibilityState === 'visible') recarregar(); }, 4000);
  setInterval(sincronizar, 60000);
}

arrancar();
console.log('Carrega! versão', VERSAO);
