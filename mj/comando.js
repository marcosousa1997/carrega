// Comandos dos minijogos no telemóvel: uma peça própria para cada jogo, sempre com o mesmo esqueleto (mostrador, cena, comando, dica).
// Tudo o que mexe aqui é imediato e só do telemóvel; quem manda no jogo é a TV.
import { desenhaPetisco, faca, fotoDe } from './petiscos.js?v=41';

const GIRO = 3.1; // voltas do carrinho, igual a regras.js
const IMG = {}; const img = (n) => { if (!IMG[n]) { IMG[n] = new Image(); IMG[n].src = `img/${n}.webp`; } return IMG[n]; };
const $ = (id) => document.getElementById(id); const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const LEGENDA = { carrinhos: 'pontos', estrado: 'pontos', grelha: 'pontos', corte: 'de falha', foguete: 'pontos', fogueira: 'vidas', malha: 'm do pino' };
const POSES = ['c', 'd', 'b', 'e', 't'];
// o que o dedo fez por último: quando, e se está premido
export const dedo = { t: -9999, preme: false, dir: 'c', dirT: 0, puxa: null, lanca: null, max: 150 };
let carro = null; let ultimoG = ''; let chaoX = 0; let chaoY = 0; let antes = 0; let vivo = false; let ler = () => null;

export function preparar(cab) { for (const n of [`botao-${cab}`, `manipulo-${cab}`, `carro-${cab}`, `disco-${cab}`, `cab-${cab}-feliz`, `cab-${cab}-triste`, `cab-${cab}-corre`, `cab-${cab}-salta`, 'botao-amarelo', 'botao-vermelho', 'pedal', 'foguete3d', 'tabua', 'faca3d', 'balcao']) img(n); for (let k = 0; k < 4; k++) fotoDe(k); }

const CENA = {
  carrinhos: (p, c) => `<div class="cmd-cena cmd-chao" id="cmd-chao"><div class="cmd-carro" id="cmd-carro"><i></i><img src="img/carro-${c}.webp" alt=""></div><img class="cmd-cara" src="img/cab-${c}-cara.webp" alt=""></div>`,
  estrado: () => '',
  grelha: () => `<div class="cmd-cena cmd-pedido"><div class="cmd-talao"><small>Pedido</small><b>5 iguais</b><span>${['sardinha', 'bifana', 'fartura', 'manjerico'].map((n) => `<img src="img/${n}.webp" alt="">`).join('')}</span></div></div>`,
  corte: (p) => (p.cego ? '' : '<canvas class="cmd-cena cmd-tela" id="cmd-corte"></canvas>'),
  foguete: (p) => `<div class="cmd-cena cmd-fog ${p.e || ''}" id="cmd-fog"><div class="cmd-fogo"><img src="img/foguete3d.webp" alt=""><i></i></div></div>`,
  fogueira: (p, c) => `<div class="cmd-cena cmd-salto ${p.e || ''}"><i></i><img id="cmd-boneco" src="img/cab-${c}-${p.e === 'fora' ? 'triste' : 'corre'}.webp" alt=""></div>`,
  malha: () => '',
};
// u: { esc, cor, cab, campainha(txt, cor, classe), treino, nome, regra, gesto }
export function htmlComando(mj, p, u) {
  const c = u.cab; const e = u.esc; let peca = '';
  if (p.b === 'volante') peca = `<div class="cmd-manipulo" id="cmd-man" data-p="c" style="--img:url(img/manipulo-${c}.webp)"></div>`;
  else if (p.b === 'pista') peca = `<div class="cmd-pista ${p.e || ''}"><canvas id="cmd-mira"></canvas></div>`;
  else if (p.b === 'segura') peca = `<div class="cmd-pedal"><span></span><b>${e(p.t)}</b></div>`;
  else if (p.r) peca = `<div class="cmd-res ${p.h || ''}">${e(p.r)}</div>`;
  else peca = u.campainha(p.t, p.c === 'quente' ? '#FF6B5E' : u.cor, p.off ? 'premido apagado' : '');
  const topo = u.treino ? `<div class="cmd-regra"><h2>${e(u.nome)}</h2>${u.espera || `<p>${e(u.regra)}</p>`}</div>` : `<div class="cmd-visor"><b id="cmd-val"></b><span>${LEGENDA[mj] || ''}</span></div>`;
  const tipo = p.off ? 'nada' : p.b === 'corte' ? 'toca' : p.b;
  return `<div class="palco cmd cmd-j-${mj} ${u.treino ? 'treino' : ''}" data-mjt="${tipo}">${topo}${(CENA[mj] || (() => ''))(p, c)}${peca}<p class="cmd-dica">${u.treino ? `<em>Experimenta!</em> ${e(u.gesto)}` : e(p.s)}</p></div>`;
}

// ---------- movimento ----------
// f() devolve { mj, p, treino, agora, cab, cor } ou null
export function ligar(f) { ler = f; dedo.preme = false; dedo.dir = 'c'; const tr = !!f()?.treino; if (dedo.treino && !tr) dedo.t = -9999; dedo.treino = tr; // o que se fez a experimentar não conta
  if (!vivo) { vivo = true; antes = performance.now(); requestAnimationFrame(passo); } }
function passo(ms) {
  const x = document.querySelector('.cmd') ? ler() : null; if (!x) { vivo = false; carro = null; ultimoG = ''; return; }
  requestAnimationFrame(passo); const dt = Math.min(0.1, (ms - antes) / 1000); antes = ms;
  const v = $('cmd-val'); if (v) { const n = x.p.v ?? (x.mj === 'fogueira' ? '●●' : x.mj === 'malha' ? '—' : '0'); const h = x.mj === 'fogueira' ? '♥'.repeat((String(n).match(/●/g) || []).length) || '✕' : String(n); if (v.textContent !== h) { const muda = v.textContent !== ''; v.textContent = h; if (muda) { v.classList.remove('bate'); void v.offsetWidth; v.classList.add('bate'); } } }
  VIVE[x.mj]?.(x, dt, ms);
}
const desde = () => (performance.now() - dedo.t) / 1000;
const VIVE = {
  // o carrinho do telemóvel roda como o da TV: a TV diz o ângulo quando se larga o pedal, o resto é conta
  carrinhos(x, dt) {
    const t = x.agora; const g = x.p.g; carro ||= { a: 0, g: 1, t, p: 0, vis: null };
    if (g && `${g}` !== ultimoG) { ultimoG = `${g}`; if (g[2] >= carro.t - 40) Object.assign(carro, { a: g[0], g: g[1], t: g[2], p: 0 }); }
    if (dedo.preme && !carro.p) { carro.a += carro.g * GIRO * ((t - carro.t) / 1000); carro.t = t; carro.p = 1; } else if (!dedo.preme && carro.p) { carro.g *= -1; carro.t = t; carro.p = 0; }
    const a = carro.p ? carro.a : carro.a + carro.g * GIRO * ((t - carro.t) / 1000); if (carro.vis == null) carro.vis = a; let d = a - carro.vis; d = Math.atan2(Math.sin(d), Math.cos(d)); carro.vis += Math.abs(d) > 1.2 ? d : d * Math.min(1, dt * 24);
    const el = $('cmd-carro'); if (el) { const tr = carro.p ? Math.sin(performance.now() / 18) * 0.7 : 0; el.style.transform = `rotate(${carro.vis}rad) translate(${tr}px, ${-tr}px)`; el.classList.toggle('anda', !!carro.p); }
    const ch = $('cmd-chao'); if (ch && carro.p) { const v = 340 * dt; chaoX -= Math.cos(carro.vis) * v; chaoY -= Math.sin(carro.vis) * v; ch.style.backgroundPosition = `${chaoX.toFixed(1)}px ${chaoY.toFixed(1)}px`; }
  },
  estrado() { const el = $('cmd-man'); if (!el) return; const d = !dedo.preme && performance.now() - dedo.dirT > 420 ? 'c' : dedo.dir; if (el.dataset.p !== d) { el.dataset.p = d; el.style.backgroundPosition = `${POSES.indexOf(d) * 25}% 0`; } },
  corte(x) {
    const cv = $('cmd-corte'); if (!cv) return; const c = tela(cv); if (!c) return; const { w, h } = c; const g = c.g; const p = x.p; const k = p.k ?? 0; const W = Math.min(w * 0.66, h * 0.9); const X = w / 2; const Y = h * 0.64;
    const tb = img('tabua'); if (tb.naturalWidth) { const bw = W * 1.42; const bh = bw * tb.naturalHeight / tb.naturalWidth; g.drawImage(tb, X - bw * 0.485, Y + W * 0.17 - bh * 0.38, bw, bh); }
    const z = (x.agora - (p.z0 ?? 0)) / 1000; const s = desde(); let u = p.u; if (u == null && s < (x.treino ? 1.1 : 1.6) && dedo.u != null && dedo.k === `${k}:${p.z0 ?? 0}`) u = dedo.u;
    if (u != null) {
      const cai = lim(s / 0.09, 0, 1); const ab = lim((s - 0.09) / 0.22, 0, 1); const e = W * 0.035 * ab; desenhaPetisco(g, k, X, Y, W, 0, u, -e, -0.05 * ab); if (!desenhaPetisco(g, k, X, Y, W, u, 1, e, 0.05 * ab)) brilho(g, X, Y, W);
      if (s < 0.75) lamina(g, X + (u - 0.5) * W, Y - W * 0.06 + W * 0.26 * cai - (s > 0.3 ? (s - 0.3) * W * 2.6 : 0), W);
    } else { if (!desenhaPetisco(g, k, X, Y, W)) brilho(g, X, Y, W); lamina(g, X + (faca(k, z, p.fz ?? 0) - 0.5) * W, Y - W * 0.06, W); }
  },
  foguete(x) { const el = $('cmd-fog'); if (!el || x.p.off) return; const foi = desde() < (x.treino ? 1.3 : 1.6); if (el.classList.contains('foi') !== foi) el.classList.toggle('foi', foi); },
  fogueira(x) { const el = $('cmd-boneco'); if (!el || x.p.e === 'fora') return; const k = desde() / 0.62; const a = k > 0 && k < 1 ? 4 * k * (1 - k) : 0; el.style.transform = `translateY(${-a * 22}%) rotate(${a ? -5 : 2.5 * Math.sin(performance.now() / 70)}deg)`; const src = `img/cab-${x.cab}-${a ? 'salta' : 'corre'}.webp`; if (el.getAttribute('src') !== src) el.setAttribute('src', src); },
  malha(x) {
    const cv = $('cmd-mira'); if (!cv) return; const c = tela(cv); if (!c) return; const { w, h, g } = c; const d = dedo.puxa; const S = { x: w / 2, y: h * 0.36 }; const R = Math.min(46, h * 0.16); const L = dedo.lanca; const s = desde(); const foi = L && s < (x.treino ? 1 : 99) && (x.treino || x.p.off || s < 1);
    dedo.max = lim(h * 0.4, 90, 150); const dx = d ? d.x : 0; const dy = d ? d.y : 0; const f = Math.min(1, Math.hypot(dx, dy) / dedo.max);
    if (d && f > 0.12) { const n = Math.hypot(dx, dy); const ux = -dx / n; const uy = -dy / n; const qt = 3 + Math.round(f * 5); for (let i = 1; i <= qt; i++) { const q = R + i * 21; const t = 11 - i * 0.7; g.save(); g.translate(S.x + ux * q, S.y + uy * q); g.rotate(Math.atan2(uy, ux)); g.globalAlpha = 1 - i / (qt + 3); g.fillStyle = f > 0.86 ? '#FF6B5E' : '#FFD45A'; g.beginPath(); g.moveTo(t, 0); g.lineTo(-t * 0.6, -t * 0.9); g.lineTo(-t * 0.2, 0); g.lineTo(-t * 0.6, t * 0.9); g.fill(); g.restore(); } g.globalAlpha = 1; }
    for (const m of [-1, 1]) { const px = S.x + m * w * 0.3; const py = S.y - h * 0.1; g.strokeStyle = '#7A2F1C'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(S.x + dx + m * R * 0.75, S.y + dy + R * 0.25); g.stroke(); g.strokeStyle = '#E8573F'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#FFC54A'; g.strokeStyle = '#7A4A18'; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 10, 0, 7); g.fill(); g.stroke(); }
    const D = img(`disco-${x.cab}`); let X = S.x + dx; let Y = S.y + dy; let e = 1; if (foi) { const v = Math.min(1, s / 0.5); X = S.x + Math.sin(L[0]) * h * 0.8 * v; Y = S.y + 40 * (1 - v) - Math.cos(L[0]) * h * 0.95 * v; e = 1 - v * 0.55; if (v >= 1) e = 0; }
    if (D.naturalWidth && e > 0) { const q = R * 2.5 * e; g.save(); g.translate(X, Y); g.rotate(foi ? s * 9 : 0); g.drawImage(D, -q / 2, -q * D.naturalHeight / D.naturalWidth / 2, q, q * D.naturalHeight / D.naturalWidth); g.restore(); }
    const bw = w - 44; g.fillStyle = 'rgba(22,19,58,.55)'; g.beginPath(); g.roundRect(22, h - 30, bw, 14, 7); g.fill(); if (f > 0.03) { const gr = g.createLinearGradient(22, 0, 22 + bw, 0); gr.addColorStop(0, '#5ED39A'); gr.addColorStop(0.6, '#FFD45A'); gr.addColorStop(1, '#FF6B5E'); g.fillStyle = gr; g.beginPath(); g.roundRect(22, h - 30, Math.max(14, bw * f), 14, 7); g.fill(); }
  },
};
function tela(cv) { const k = Math.min(2, devicePixelRatio || 1); const w = cv.clientWidth; const h = cv.clientHeight; if (!w || !h) return null; if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); } const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); return { g, w, h }; }
function brilho(g, X, Y, W) { g.save(); g.globalCompositeOperation = 'source-atop'; const r = g.createLinearGradient(0, Y - W * 0.42, 0, Y + W * 0.24); r.addColorStop(0, 'rgba(255,255,255,.24)'); r.addColorStop(0.45, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(60,20,40,.26)'); g.fillStyle = r; g.fillRect(X - W * 0.55, Y - W * 0.5, W * 1.1, W * 0.68); g.restore(); }
function lamina(g, x, y, W) { const f = img('faca3d'); if (!f.naturalWidth) return; const h = W * 0.8; const w = h * f.naturalWidth / f.naturalHeight; g.save(); g.shadowColor = 'rgba(10,8,30,.4)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.drawImage(f, x - w / 2, Math.max(1, y - h), w, h); g.restore(); }
// marca o corte à hora do toque, com a mesma conta da TV
export function cortou(p, t) { const k = p?.k ?? 0; dedo.u = faca(k, (t - (p?.z0 ?? 0)) / 1000, p?.fz ?? 0); dedo.k = `${k}:${p?.z0 ?? 0}`; }
