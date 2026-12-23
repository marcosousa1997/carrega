// Versão simples (sem 3D) dos minijogos, para ecrãs que não aguentem a cena 3D. Desenha num canvas de 960×540.
import { J } from './regras.js?v=34';
import { PETISCOS, desenhaPetisco, desenhaFaca } from './petiscos.js?v=34';

let c; const IMG = {}; const limita = (v, a, b) => Math.max(a, Math.min(b, v)); const acaso = (a, b) => a + Math.random() * (b - a);
const img = (n) => { if (!IMG[n]) { IMG[n] = new Image(); IMG[n].src = `img/${n}.webp`; } return IMG[n]; };
const corpo = (p, e = '') => 'cab-' + (J.cabDe(p.cor) || 'azul') + (p.festa > 0 ? '-vitoria' : e);
function txt(t, x, y, tam, cor = '#F7F4FF', { alinha = 'center', contorno = 0 } = {}) { c.font = `800 ${tam}px "Bricolage Grotesque", system-ui, sans-serif`; c.textAlign = alinha; c.textBaseline = 'middle'; if (contorno) { c.lineJoin = 'round'; c.lineWidth = contorno; c.strokeStyle = '#16133A'; c.strokeText(t, x, y); } c.fillStyle = cor; c.fillText(t, x, y); }
function caixa(x, y, w, h, r, cor, borda) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = cor; c.fill(); if (borda) { c.strokeStyle = borda; c.lineWidth = 4; c.stroke(); } }
function fig(n, x, base, h, { rot = 0, sx = 1, sy = 1, alfa = 1 } = {}) { let i = img(n); if (!i.complete || !i.naturalWidth) i = img(n.replace(/-(feliz|triste|surpresa|vitoria)$/, '')); if (!i.complete || !i.naturalWidth) return; const w = h * i.naturalWidth / i.naturalHeight; c.save(); c.translate(x, base); c.rotate(rot); c.scale(sx, sy); c.globalAlpha = alfa; c.drawImage(i, -w / 2, -h, w, h); c.restore(); }
function cara(p, x, y, r) { c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = p.cor; c.fill(); c.clip(); const i = img('cab-' + (J.cabDe(p.cor) || 'azul') + '-cara' + (p.festa > 0 ? '-feliz' : p.cai > 0 ? '-surpresa' : '')); if (i.complete && i.naturalWidth) c.drawImage(i, x - r, y - r, r * 2, r * 2); c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = '#16133A'; c.lineWidth = 3; c.stroke(); }
function fundo(escuro) { const i = img('fundo-feira'); c.fillStyle = '#1E1B50'; c.fillRect(0, 0, 960, 540); if (i.complete && i.naturalWidth) c.drawImage(i, 0, 0, 960, 540); c.fillStyle = `rgba(22,19,58,${escuro})`; c.fillRect(0, 0, 960, 540); }
function chama(x, base, h, t, tons = ['#FF6B5E', '#FF9F4A', '#FFD45A']) { tons.forEach((cor, k) => { const e = 1 - k * 0.29; const H = h * e * (1 + 0.1 * Math.sin(t * 17 + x * 0.05 + k * 2)); const W = h * 0.34 * e; const v = W * 0.4 * Math.sin(t * 13 + k); c.beginPath(); c.moveTo(x - W, base); c.bezierCurveTo(x - W * 1.25, base - H * 0.5, x - W * 0.2 + v, base - H * 0.52, x + v * 1.4, base - H); c.bezierCurveTo(x + W * 0.35 + v, base - H * 0.6, x + W * 1.3, base - H * 0.45, x + W, base); c.closePath(); c.fillStyle = cor; c.fill(); }); }

const D = {
  carrinhos(j, t) {
    fundo(0.7); const Y = 306; const ky = 0.68; const rx = j.RX * j.esc; const ry = j.RY * j.esc * ky; const E = (dy, k) => { c.beginPath(); c.ellipse(480, Y + dy, rx + k, ry + k, 0, 0, 7); }; E(24, 10); c.fillStyle = '#0E0C28'; c.fill(); E(12, 10); c.fillStyle = '#7A4A2B'; c.fill(); E(0, 10); c.fillStyle = '#C98B55'; c.fill();
    c.save(); E(0, 0); c.clip(); c.fillStyle = '#423C9B'; c.fillRect(0, 60, 960, 480); c.fillStyle = '#4C46AE'; for (let i = 0; i < 20; i++) for (let k = 0; k < 11; k++) if ((i + k) % 2) c.fillRect(i * 48, 50 + k * 48, 48, 48); c.restore();
    for (const p of [...J.gente].sort((a, b) => a.y - b.y)) {
      const R = j.R * 0.92; const e = p.cai > 0 ? limita(p.cai / 1.6, 0, 1) ** 1.6 : 1; if (e < 0.05) continue; c.save(); c.translate(480 + p.x, Y + p.y * ky + (p.cai > 0 ? (1 - e) * 60 : 0)); c.scale(e, e); c.globalAlpha = p.prot > 0 ? 0.55 + 0.35 * Math.sin(t * 22) : 1; c.save(); c.scale(1, 0.85); c.rotate(p.ang + (p.cai > 0 ? (1 - e) * 5 : 0));
      c.beginPath(); c.moveTo(R + 22, 0); c.lineTo(R + 6, -11); c.lineTo(R + 6, 11); c.closePath(); c.fillStyle = '#FFD45A'; c.fill(); c.beginPath(); c.roundRect(-R, -R * 0.86, R * 2, R * 1.72, 22); c.fillStyle = '#16133A'; c.fill(); c.beginPath(); c.roundRect(-R + 6, -R * 0.86 + 6, R * 2 - 12, R * 1.72 - 12, 16); c.fillStyle = p.cor; c.fill(); c.restore(); cara(p, 0, 0, R * 0.62); c.restore();
    }
    c.fillStyle = '#FFE9A8'; for (const f of j.choques) for (let k = 0; k < 7; k++) { const a = k * 0.9; const r = (0.25 - f.t) * 200; c.fillRect(480 + f.x + Math.cos(a) * r - 3, Y + f.y * ky + Math.sin(a) * r - 3, 6, 6); }
  },
  estrado(j, t) {
    fundo(0.8); const T = Math.min(850 / j.COLS, 440 / j.LINS); const X0 = 480 - (j.COLS * T) / 2; const Y0 = 86; caixa(X0 - 10, Y0 - 10, j.COLS * T + 20, j.LINS * T + 20, 16, '#0E0C28', '#38337A');
    j.tab.forEach((k, i) => { if (k.q >= 1) return; const l = Math.floor(i / j.COLS); const e = 1 - k.q; const tr = k.t > 0 && !k.foi ? Math.sin(t * 60 + i) * 2 : 0; c.save(); c.translate(X0 + (i % j.COLS + 0.5) * T + tr, Y0 + (l + 0.5) * T + k.q * 30); c.scale(e, e); c.rotate(k.q * (i % 2 ? 0.7 : -0.7)); const L = T - 4; c.beginPath(); c.roundRect(-L / 2, -L / 2, L, L, 7); c.fillStyle = k.v <= 0 ? '#A8492F' : k.v < j.vidas ? '#A9743F' : (i + l) % 2 ? '#D9A066' : '#CF9458'; c.fill(); if (k.v < j.vidas) { c.beginPath(); c.moveTo(-L / 2 + 6, -L / 2 + 10); c.lineTo(-6, -4); c.lineTo(L / 2 - 8, L / 2 - 6); c.strokeStyle = '#5E3820'; c.lineWidth = 4; c.stroke(); } c.restore(); });
    for (const p of [...J.gente].sort((a, b) => a.cy - b.cy)) { const e = 1 - p.caiu; if (e > 0) fig(corpo(p, p.vivo ? '' : '-surpresa'), X0 + (p.cx + p.dx * p.f + 0.5) * T, Y0 + (p.cy + p.dy * p.f + 0.5) * T + T * 0.3 + p.caiu * 40, T * 1.6 * e, { rot: p.vivo ? 0.07 * Math.sin(t * 15 + p.i) : p.caiu * 3 }); }
  },
  grelha(j, t) {
    const LUG = { 1: [[0, 0]], 2: [[-46, -14], [46, 14]], 3: [[-62, 16], [0, -24], [62, 16]], 4: [[-50, -30], [50, -30], [-50, 30], [50, 30]] }; const seis = j.pratos.length > 4; const z = seis ? 0.8 : 1; const rx = seis ? 104 : 150;
    fundo(0.72); caixa(150, 84, 660, 440, 34, '#2B2740', '#16133A'); c.fillStyle = '#4B4668'; for (let k = 0; k < 13; k++) c.fillRect(178, 106 + k * 32, 604, 8); c.fillStyle = `rgba(255,107,60,${0.17 + 0.06 * Math.sin(t * 3)})`; c.fillRect(170, 100, 620, 408);
    j.pratos.forEach((p, i) => { const x = seis ? 266 + (i % 3) * 214 : i % 2 ? 640 : 320; const y = i < (seis ? 3 : 2) ? 196 : 408; c.beginPath(); c.ellipse(x, y, rx, 92, 0, 0, 7); const b = p && j.pausa > 0 && j.tipo === p.k; c.fillStyle = b ? '#FFE9A8' : '#F7F4FF'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#6FA8FF'; c.stroke(); if (!p) return; const e = 0.6 + 0.4 * p.t; const A = { sardinha: 52, bifana: 80, fartura: 80, manjerico: 92 }[p.k] * (p.n > 3 ? 0.84 : 1) * z; for (const [dx, dy] of LUG[p.n]) fig(p.k, x + dx * e * z, y + dy * e + (A * e) / 2, A * e); });
  },
  corte(j) {
    fundo(0.74); const n = J.gente.length; const dois = n > 4; const cols = dois ? Math.ceil(n / 2) : n; const col = 960 / cols; const alt = dois ? 226 : 452; const W = Math.min(280, col * 0.84, dois ? 190 : 280);
    J.gente.forEach((p, i) => { const l = dois && i >= cols ? 1 : 0; const x = col * ((i % cols) + 0.5); const y0 = 76 + l * (alt + 6); const y = y0 + (dois ? 104 : 226); caixa(x - col / 2 + 6, y0, col - 12, alt, 18, 'rgba(35,31,87,.7)'); caixa(x - W * 0.55, y + W * 0.32, W * 1.1, dois ? 10 : 20, 8, '#8A5532', '#16133A'); cara(p, x - col / 2 + 34, y0 + 28, 18);
      if (j.estado === 'cortar') { if (p.corte == null) { desenhaPetisco(c, j.k, x, y, W); desenhaFaca(c, x + (j.faca() - 0.5) * W, y, W * 0.75); } else { caixa(x - W * 0.52, y - W * 0.4, W * 1.04, W * 0.72, 20, '#FF6B5E', '#16133A'); txt('Cortou!', x, y - W * 0.04, W * 0.18, '#F7F4FF', { contorno: 8 }); } }
      else { const a = limita(j.t * 3, 0, 1); if (p.corte == null) desenhaPetisco(c, j.k, x, y, W); else { desenhaPetisco(c, j.k, x, y, W, 0, p.corte, -W * 0.05 * a, -0.06 * a); desenhaPetisco(c, j.k, x, y, W, p.corte, 1, W * 0.05 * a, 0.06 * a); const e = Math.round(p.esq); txt(`${e} | ${100 - e}`, x, y0 + alt - (dois ? 26 : 60), dois ? 32 : 46, p === j.melhor ? '#5ED39A' : '#F7F4FF', { contorno: 9 }); } } });
  },
  foguete(j, t) {
    fundo(0.6); caixa(-20, 470, 1000, 120, 10, '#2B2740', '#16133A'); const n = J.gente.length; const passo = Math.min(300, 900 / n); const H = Math.min(218, passo * 1.05); const verm = j.estado === 'arde' && j.f < j.VERM;
    J.gente.forEach((p, i) => { const x = 480 + (i - (n - 1) / 2) * passo; const tr = p.largou == null && j.estado === 'arde' ? (verm ? 5 : 1.6) * Math.sin(t * 46 + i * 2) : 0; fig(corpo(p, p.rebentou ? '-triste' : p.largou != null ? '-feliz' : verm ? '-surpresa' : ''), x - H * 0.1 + tr * 0.5, 505, H, { alfa: p.rebentou ? 0.4 : 1 }); if (p.largou == null && !p.rebentou) fig('foguete', x + H * 0.32 + tr, 470, H * 0.8);
      if (p.largou != null) { const v = j.t - p.largou; if (v < 0.75) fig('foguete', x + H * 0.32, 470 - v * v * 520 - v * 160, H * 0.8); else if (v < 1.5) fig('foguete-pum', x + H * 0.2, 260 + 60 * (v - 0.75), 140 * Math.min(1, (v - 0.75) * 6), { alfa: limita((1.5 - v) * 3, 0, 1) }); } if (p.rebentou) { const v = j.t - j.t0; if (v < 1) fig('foguete-pum', x + H * 0.2, 500 + 60 * v, H * 1.1 * Math.min(1, v * 9), { alfa: limita((1 - v) * 2.4, 0, 1) }); } if (j.estado === 'fim') txt(p.rebentou ? 'PUM!' : `+${p.ganhou}`, x, 505 - H - 26, Math.min(46, passo * 0.3), p.rebentou ? '#FF6B5E' : p.ganhou ? '#5ED39A' : '#C6C1EC', { contorno: 9 }); });
  },
  fogueira(j, t) {
    fundo(0.7); const n = J.gente.length; const h = 440 / n; const alt = Math.min(180, h * 1.12); const k = Math.min(1.5, alt / 118);
    J.gente.forEach((p, i) => { const y = 72 + (i + 1) * h - 8; const fora = p.vidas <= 0; caixa(20, y - h + 14, 920, h - 6, 14, 'rgba(35,31,87,.66)'); c.fillStyle = p.cor; c.fillRect(36, y, 888, 4); for (const f of j.chamas) if (f.x > 20 && f.x < 930) chama(f.x, y, f.h * 1.35 * k, t + i * 0.7, f.tipo === 'alta' ? ['#6FA8FF', '#B79CFF', '#F7F4FF'] : f.tipo === 'para' && f.estado < 0.55 && f.x < 442 ? ['#D84437', '#FF6B5E', '#FF9F4A'] : undefined); fig(corpo(p, fora ? '-triste' : p.susto > 0 ? '-surpresa' : j.altura(p) > 0.02 ? '-feliz' : ''), j.X + (p.susto > 0 ? Math.sin(t * 60) * 6 : 0), y + 4 - j.altura(p) * k, alt * 0.94, { alfa: fora ? 0.35 : 1 }); cara(p, 58, y - h / 2 + 6, Math.min(22, h * 0.3)); });
  },
  malha(j, t) {
    const proj = (x, z, y = 0) => { const s = 1040 / (z + 8); return { x: 480 + x * s, y: 505 - 781.6 + 6253 / (z + 8) - y * s * 0.8, s, v: 6253 / (z + 8) ** 2 }; };
    fundo(0.78); c.beginPath(); for (const [x, z] of [[-2.9, -0.25], [-2.9, 6.6], [2.9, 6.6], [2.9, -0.25]]) { const q = proj(x, z); c.lineTo(q.x, q.y); } c.closePath(); c.fillStyle = '#C98B55'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#7A4A2B'; c.stroke(); const b = proj(j.PINO.x, j.PINO.z); for (const r of [1.5, 0.9, 0.4]) { c.beginPath(); c.ellipse(b.x, b.y, r * b.s, r * b.v, 0, 0, 7); c.fillStyle = 'rgba(255,240,214,.24)'; c.fill(); }
    const pino = () => { c.save(); c.translate(b.x, b.y); c.rotate(j.pino.rot); caixa(-8, -62, 16, 64, 6, '#FF6B5E', '#16133A'); c.restore(); }; let feito = false; for (const d of j.discos.filter((x) => !x.fora).sort((x, y) => y.z - x.z)) { if (!feito && d.z < j.PINO.z) { pino(); feito = true; } const a = proj(d.x, d.z, d.y); const rx = j.R * a.s; const ry = j.R * a.v; c.beginPath(); c.ellipse(a.x, a.y, rx, ry, 0, 0, 7); c.fillStyle = '#16133A'; c.fill(); c.beginPath(); c.ellipse(a.x, a.y - 7, rx, ry, 0, 0, 7); c.fillStyle = d.p.cor; c.fill(); c.lineWidth = 4; c.strokeStyle = '#16133A'; c.stroke(); } if (!feito) pino();
    J.gente.forEach((p) => fig(corpo(p), proj(p.x, -0.15).x, 548, 118, { sy: 1 + 0.015 * Math.sin(t * 5 + p.i) }));
  },
};
export function criar2D(canvas) {
  c = canvas.getContext('2d');
  return { modo: '2d', abre() {}, afasta() {}, medida(w) { canvas.width = Math.min(1280, Math.round(w)); canvas.height = Math.round(canvas.width * 9 / 16); }, quadro(id, t) { c.setTransform(canvas.width / 960, 0, 0, canvas.height / 540, 0, 0); D[id]?.(J.jogo, t); }, larga() {} };
}
