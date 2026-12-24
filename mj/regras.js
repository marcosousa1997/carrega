// Regras dos sete minijogos. Correm só no ecrã principal; os toques chegam dos telemóveis com a hora a que foram dados.
// Não desenha nada: a cena 3D (cena3d.js) e a versão simples (cena2d.js) leem daqui o que se passa.
import { PETISCOS, area, meio, faca } from './petiscos.js?v=38';

export const J = { gente: [], demo: false, jogo: null, som: () => {}, relogio: () => Date.now() / 1000 };
export const JOGOS = {};
const acaso = (a, b) => a + Math.random() * (b - a);
const sorteio = (l) => l[Math.floor(Math.random() * l.length)];
const normal = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / 0.71; };
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const bot = (p) => J.demo || p.bot;
const som = (...a) => { if (!J.demo) J.som(...a); };
const somBom = () => [523, 659, 784].forEach((f, i) => setTimeout(() => som(f, 0.18), i * 90));
const somMau = () => som(220, 0.35, 'sawtooth', 0.09, 90);
const virg = (n, c = 1) => n.toFixed(c).replace('.', ',');
const pts = (n) => `${n} ${Math.abs(n) === 1 ? 'ponto' : 'pontos'}`;
const seg = (t) => `${Math.max(0, Math.ceil(t))} s`;
// À espera de quem está ausente não vale a pena
const cá = () => J.gente.filter((p) => !p.fora);

// ---------- Carrinhos de Choque ----------
JOGOS.carrinhos = {
  DURA: 40, RX: 400, RY: 290,
  comeca() {
    const n = J.gente.length; const base = n > 4 ? 1.08 : n > 2 ? 0.96 : 0.8; Object.assign(this, { tempo: this.DURA, base, esc: base, R: n > 4 ? 38 : 42, msg: '', msgT: 0, cor: 'bom', choques: [] });
    J.gente.forEach((p, i) => { const a = Math.PI + (i * 2 * Math.PI) / n; Object.assign(p, { x: Math.cos(a) * this.RX * 0.62 * base, y: Math.sin(a) * this.RY * 0.62 * base, vx: 0, vy: 0, ang: a + Math.PI + 0.7, gira: 1, preme: false, premeT: 0, cai: 0, prot: 0, por: null, porT: 0, saldo: 0, pensa: acaso(0, 0.3), torto: 0 }); this.refere(p); });
  },
  // ângulo, sentido e hora: o telemóvel faz a conta e mostra o carrinho a rodar sem atraso
  refere(p, at = 0) { p.g = [+(p.ang % (2 * Math.PI)).toFixed(3), p.gira, Math.round((J.relogio() - at) * 1000)]; },
  evento(p, k, v, at) { if (p.cai > 0) { p.preme = false; return; } if (k === 'segura' && !p.preme) { p.ang -= p.gira * 3.1 * at; p.preme = true; p.premeT = 0; } else if (k === 'larga' && p.preme) { this.larga(p); this.refere(p, at); p.ang += p.gira * 3.1 * at; } },
  larga(p) { if (p.preme) { p.preme = false; p.gira *= -1; } },
  longe(x, y) { return Math.hypot(x / (this.RX * this.esc), y / (this.RY * this.esc)); },
  pensar(p, dt) {
    p.pensa -= dt; if (p.pensa > 0 || p.cai > 0) return; p.pensa = acaso(0.08, 0.19); let ax = 0; let ay = 0; let ataca = false;
    if (this.longe(p.x + p.vx * 0.4, p.y + p.vy * 0.4) < 0.72) { const v = J.gente.filter((q) => q !== p && q.cai <= 0 && q.prot <= 0).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (v) { ax = v.x + v.vx * 0.25; ay = v.y + v.vy * 0.25; ataca = true; } }
    if (Math.random() < 0.2) p.torto = normal() * 0.16; let d = Math.atan2(ay - p.y, ax - p.x) + p.torto - p.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (p.preme) { if (Math.abs(d) > 0.8 || (ataca && this.longe(p.x + p.vx * 0.45, p.y + p.vy * 0.45) > 0.93)) this.larga(p); } else if (Math.abs(d) < 0.27) { p.preme = true; p.premeT = 0; }
  },
  passo(dt) {
    this.tempo -= dt; this.esc = this.base - 0.26 * limita((this.DURA - this.tempo - 14) / 20, 0, 1); this.msgT -= dt; this.choques = this.choques.filter((c) => (c.t -= dt) > 0);
    for (const p of J.gente) {
      if (bot(p)) this.pensar(p, dt); p.prot = Math.max(0, p.prot - dt); p.porT = Math.max(0, p.porT - dt);
      if (p.cai > 0) { p.cai -= dt; p.x += p.vx * dt * 0.4; p.y += p.vy * dt * 0.4; if (p.cai <= 0) this.renasce(p); continue; }
      if (p.preme) { p.vx += Math.cos(p.ang) * 620 * dt; p.vy += Math.sin(p.ang) * 620 * dt; p.premeT += dt; if (p.premeT > 5) { this.larga(p); this.refere(p); } } else p.ang += p.gira * 3.1 * dt;
      const at = Math.exp(-(p.preme ? 1.15 : 2.1) * dt); p.vx *= at; p.vy *= at; p.x += p.vx * dt; p.y += p.vy * dt; if (this.longe(p.x, p.y) > 1) this.cair(p);
    }
    const g = J.gente;
    for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
      const a = g[i]; const b = g[j]; if (a.cai > 0 || b.cai > 0) continue; const dx = b.x - a.x; const dy = b.y - a.y; const n = Math.hypot(dx, dy) || 0.01; const q = this.R * 2 - n; if (q <= 0) continue;
      const ux = dx / n; const uy = dy / n; a.x -= ux * q / 2; a.y -= uy * q / 2; b.x += ux * q / 2; b.y += uy * q / 2; const va = a.vx * ux + a.vy * uy; const vb = -(b.vx * ux + b.vy * uy); const rel = va + vb; if (rel <= 0) continue;
      const s = Math.max(0, va) + Math.max(0, vb) || 1; const ka = rel * (0.72 + 0.72 * Math.max(0, vb) / s) * (a.prot > 0 ? 0.2 : 1); const kb = rel * (0.72 + 0.72 * Math.max(0, va) / s) * (b.prot > 0 ? 0.2 : 1);
      a.vx -= ux * ka; a.vy -= uy * ka; b.vx += ux * kb; b.vy += uy * kb; a.por = b; b.por = a; a.porT = b.porT = 2.2; if (rel > 90) { this.choques.push({ x: a.x + ux * this.R, y: a.y + uy * this.R, f: rel, t: 0.25, novo: true }); som(90 + rel * 0.2, 0.14, 'square', limita(rel / 3200, 0.03, 0.11), 60); }
    }
  },
  fim() { return this.tempo <= 0; },
  diz(t, cor) { this.msg = t; this.msgT = 1.6; this.cor = cor; },
  cair(p) { p.cai = 1.6; p.preme = false; if (p.porT > 0 && p.por) { p.por.saldo += 1; this.diz(`${p.por.nome} atirou ${p.nome} da pista!`, 'bom'); p.por.festa = 1; som(660, 0.16, 'triangle', 0.12, 990); } else { p.saldo -= 1; this.diz(`${p.nome} caiu sem ajuda! −1`, 'mau'); } som(300, 0.5, 'sine', 0.1, 70); },
  renasce(p) {
    let m = -1; for (let k = 0; k < 10; k++) { const a = Math.random() * 6.28; const r = Math.random() * 0.5; const x = Math.cos(a) * this.RX * this.esc * r; const y = Math.sin(a) * this.RY * this.esc * r; const d = Math.min(...J.gente.filter((q) => q !== p && q.cai <= 0).map((q) => Math.hypot(q.x - x, q.y - y)), 999); if (d > m) { m = d; p.x = x; p.y = y; } }
    Object.assign(p, { cai: 0, vx: 0, vy: 0, prot: 1.4, por: null, porT: 0, preme: false }); this.refere(p);
  },
  hud() { return { v: J.gente.map((p) => p.saldo), t: seg(this.tempo), msg: this.msgT > 0 ? this.msg : '', cor: this.cor }; },
  painel(p) { return p.cai > 0 ? { m: 'Caíste!', s: 'Já voltas à pista.', h: 'mau' } : { b: 'segura', t: 'ACELERA!', s: 'Segura para acelerar, larga para rodar.', g: p.g }; },
  resultado: () => J.gente.map((p) => ({ id: p.id, v: p.saldo, d: pts(p.saldo) })),
};

// ---------- Estrado a Cair ----------
JOGOS.estrado = {
  comeca() { const m = J.gente.length > 4; Object.assign(this, { COLS: m ? 15 : 13, LINS: m ? 9 : 7, ronda: 0, estado: 'nada', pausa: 0, msg: '', t: 0 }); for (const p of J.gente) Object.assign(p, { saldo: 0, melhor: 0 }); this.nova(); },
  monta() {
    const n = J.gente.length; this.vidas = n > 2 ? 2 : 1; this.tab = Array.from({ length: this.COLS * this.LINS }, () => ({ v: this.vidas, t: 0, foi: false, q: 0 }));
    J.gente.forEach((p, i) => { const a = Math.PI + (i * 2 * Math.PI) / n + (n > 2 ? 0.6 : 0); const cx = Math.round((this.COLS - 1) * (0.5 + 0.38 * Math.cos(a))); const cy = Math.round((this.LINS - 1) * (0.5 + 0.36 * Math.sin(a))); const tx = -Math.sin(a); const ty = Math.cos(a); const h = Math.abs(tx) > Math.abs(ty); Object.assign(p, { cx, cy, f: 0, dx: h ? Math.sign(tx) : 0, dy: h ? 0 : Math.sign(ty) || 1, quer: null, vivo: true, caiu: 0, quando: 999 }); });
  },
  nova() { this.ronda += 1; this.monta(); this.estado = 'pronto'; this.pausa = this.ronda === 1 ? 0.6 : 1.2; this.t = 0; this.msg = ''; },
  em(x, y) { return x < 0 || y < 0 || x >= this.COLS || y >= this.LINS ? null : this.tab[y * this.COLS + x]; },
  solido(x, y) { const k = this.em(x, y); return !!k && !k.foi && k.v > 0; },
  pisa(p) { const k = this.em(p.cx, p.cy); if (!k || k.foi) return; k.v -= 1; if (k.v <= 0 && !k.t) k.t = 0.55; },
  evento(p, k, v, at) {
    if (k !== 'vira' || !p.vivo || this.estado === 'fim') return; const d = { dx: Math.sign(v?.[0] || 0), dy: Math.sign(v?.[1] || 0) }; if (Math.abs(d.dx) + Math.abs(d.dy) !== 1) return; if (d.dx === p.dx && d.dy === p.dy) { p.quer = null; return; }
    // quem virou logo a seguir ao centro da tábua (contando o atraso da rede) ainda vai a tempo
    if (this.estado === 'pronto' || (p.f - this.vel() * at < 0.34 && p.f < 0.5 && (d.dx !== -p.dx || d.dy !== -p.dy))) { p.dx = d.dx; p.dy = d.dy; p.quer = null; } else p.quer = d;
  },
  vel() { return Math.min(4.9, 3 + this.t * 0.11); },
  espaco(x, y, max = 34) { if (!this.solido(x, y)) return 0; const vis = new Set([y * 20 + x]); const fila = [[x, y]]; let n = 0; while (fila.length && n < max) { const [a, b] = fila.shift(); n += this.em(a, b).v; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (b + j) * 20 + a + i; if (!vis.has(k) && this.solido(a + i, b + j)) { vis.add(k); fila.push([a + i, b + j]); } } } return n; },
  escolhe(p) { const ops = [[p.dx, p.dy], [p.dy, -p.dx], [-p.dy, p.dx]].filter(([a, b]) => this.solido(p.cx + a, p.cy + b)); if (!ops.length) return; [p.dx, p.dy] = ops.map(([a, b], i) => [this.espaco(p.cx + a, p.cy + b, 18) + (i ? 0 : 2.5) + normal() * 3, [a, b]]).sort((a, b) => b[0] - a[0])[0][1]; },
  passo(dt) {
    if (this.estado === 'pronto') { this.pausa -= dt; if (this.pausa <= 0) { this.estado = 'jogar'; for (const p of J.gente) this.pisa(p); som(880, 0.14); } return; }
    for (const k of this.tab) { if (k.t > 0 && !k.foi) { k.t -= dt; if (k.t <= 0) k.foi = true; } if (k.foi && k.q < 1) k.q = Math.min(1, k.q + dt * 1.6); } for (const p of J.gente) if (!p.vivo) p.caiu = Math.min(1, p.caiu + dt * 1.4);
    if (this.estado === 'jogar') {
      this.t += dt; const v = this.vel();
      for (const p of J.gente) {
        if (!p.vivo) continue; const f0 = p.f; p.f += v * dt; if (f0 < 0.5 && p.f >= 0.5) { const k = this.em(p.cx + p.dx, p.cy + p.dy); if (!k || k.foi) { this.cai(p); continue; } }
        if (p.f >= 1) {
          p.f -= 1; p.cx += p.dx; p.cy += p.dy; this.pisa(p); if (p.quer) { p.dx = p.quer.dx; p.dy = p.quer.dy; p.quer = null; } else if (bot(p)) this.escolhe(p);
          if (!this.em(p.cx + p.dx, p.cy + p.dy)) { const l = [[p.dy, -p.dx], [-p.dy, p.dx]].map(([a, b]) => [this.espaco(p.cx + a, p.cy + b), a, b]).sort((a, b) => b[0] - a[0])[0]; if (l[0] > 0) { p.dx = l[1]; p.dy = l[2]; } } // na borda vira sozinho
        }
      }
      if (J.gente.filter((p) => p.vivo).length <= (J.gente.length > 1 ? 1 : 0)) {
        this.estado = 'fim'; this.pausa = 1.7; for (const p of J.gente) p.saldo += J.gente.filter((q) => q.quando < p.quando - 0.03).length; const g = J.gente.filter((p) => p.quando === Math.max(...J.gente.map((q) => q.quando))); for (const p of g) { p.melhor = Math.max(p.melhor, this.t); p.festa = 1; } this.msg = g.length === 1 ? `${g[0].nome} aguentou-se!` : 'Caíram ao mesmo tempo!'; somBom();
      }
    } else if (this.estado === 'fim') { this.pausa -= dt; if (this.pausa <= 0) { if (this.ronda >= 3 || (J.gente.length === 2 && J.gente.some((p) => p.saldo > 1))) this.estado = 'acabou'; else this.nova(); } }
  },
  cai(p) { p.vivo = false; p.quando = this.t; p.melhor = Math.max(p.melhor, this.t); som(180, 0.4, 'sine', 0.12, 60); },
  fim() { return this.estado === 'acabou'; },
  hud() { return { v: J.gente.map((p) => p.saldo), t: `Ronda ${this.ronda}`, msg: this.estado === 'fim' ? this.msg : '', cor: 'bom' }; },
  painel(p) { return p.vivo ? { b: 'volante', s: 'Arrasta para onde queres virar.' } : { m: 'Caíste!', s: this.ronda < 3 ? 'Espera pela próxima ronda.' : 'Foi a última ronda.', h: 'mau' }; },
  resultado: () => J.gente.map((p) => ({ id: p.id, v: p.saldo, d: pts(p.saldo) })),
};

// ---------- Cinco na Grelha ----------
JOGOS.grelha = {
  DURA: 45, TIPOS: ['sardinha', 'bifana', 'fartura', 'manjerico'], NOMES: { sardinha: 'sardinhas', bifana: 'bifanas', fartura: 'farturas', manjerico: 'manjericos' },
  comeca() { Object.assign(this, { tempo: this.DURA, z: 0, pratos: [null, null, null, null], i: -1, prox: 0.5, cinco: null, c0: 0, pend: null, pausa: 0, sem: 0, msg: '', cor: 'bom', n: 0, nivel: 1, novo: 0, erro: null, ganhou: null, reage: [] }); for (const p of J.gente) Object.assign(p, { saldo: 0, preso: 0 }); },
  soma(k, sem = -1) { return this.pratos.reduce((s, p, i) => s + (p && i !== sem && p.k === k ? p.n : 0), 0); },
  temCinco() { return this.TIPOS.find((k) => this.soma(k) === 5) || null; },
  ritmo() { return 1.2 - 0.5 * limita((this.DURA - this.tempo) / this.DURA, 0, 1); },
  poe(i, x) { this.pratos[i] = { ...x, t: 0 }; som(400 + i * 34, 0.05, 'triangle', 0.07); },
  sorteia(i, serve) { const antes = this.pratos[i]; let r = null; for (let v = 0; !r && v < 60; v++) { const k = sorteio(this.TIPOS); const n = sorteio([1, 1, 2, 2, 2, 3, 3, 4]); if (antes && antes.k === k && antes.n === n) continue; this.pratos[i] = { k, n, t: 0 }; if (serve()) r = { k, n }; } this.pratos[i] = antes; return r; },
  vira() {
    const N = this.pratos.length; this.prox = this.ritmo();
    // com 5 na mesa os outros pratos continuam a mudar: o ritmo nunca denuncia
    if (this.cinco) { const k5 = this.cinco; const l = this.pratos.map((p, j) => j).filter((j) => !this.pratos[j] || this.pratos[j].k !== k5); if (!l.length) return; const i = sorteio(l); const x = this.sorteia(i, () => this.TIPOS.every((k) => (this.soma(k) === 5) === (k === k5))); if (x) this.poe(i, x); return; }
    const vazio = this.pratos.indexOf(null); this.i = vazio >= 0 ? vazio : this.nivel === 3 ? (this.i + 1 + Math.floor(Math.random() * (N - 1))) % N : (this.i + 1) % N; const i = this.i;
    const falta = this.TIPOS.map((k) => [k, 5 - this.soma(k, i)]).filter(([, n]) => n >= 1 && n <= 4); const forca = this.pratos.some((p, j) => !p && j !== i) ? 0 : [0.12, 0.22, 0.36, 0.55, 0.8][Math.min(4, this.sem)]; let x = null;
    if (falta.length && Math.random() < forca) { const [k, n] = sorteio(falta); x = { k, n }; } x ||= this.sorteia(i, () => !this.temCinco()) || { k: 'fartura', n: 1 }; this.poe(i, x); this.n += 1; this.cinco = this.temCinco(); this.sem = this.cinco || this.pratos.includes(null) ? 0 : this.sem + 1; if (this.cinco) this.c0 = this.z;
    this.reage = J.gente.filter(bot).map((p) => ({ p, t: this.cinco && Math.random() < 0.9 ? Math.max(0.6, 1.3 + normal() * 0.35) : 99 }));
  },
  evento(p, k, v, at) { if (k === 'toca') this.carrega(p, this.z - at); },
  carrega(p, ts) {
    if (p.preso > 0) return; if (this.pausa > 0) { if (!this.ganhou && this.pausa > 1 && ts < this.expirou && ts >= this.c0) this.ganha(p); return; }
    if (this.cinco && ts >= this.c0 - 0.04) { if (!this.pend) this.pend = { p, ts, t: 0.18 }; else if (ts < this.pend.ts) Object.assign(this.pend, { p, ts }); return; }
    p.saldo -= 1; p.preso = 1.7; this.erro = { p, t: 1.4 }; som(200, 0.25, 'sawtooth', 0.09, 110);
  },
  ganha(p) { p.saldo += 1; p.festa = 1; this.pend = null; this.ganhou = p; this.tipo = this.cinco || this.tipo; this.msg = `${p.nome}: 5 ${this.NOMES[this.tipo]}!`; this.cor = 'bom'; this.pausa = 1.5; somBom(); },
  limpa() {
    const ido = this.DURA - this.tempo; const nv = ido > 28 ? 3 : ido > 10 ? 2 : 1; if (nv !== this.nivel) { this.nivel = nv; this.novo = 1.4; som(660, 0.25, 'triangle', 0.12, 990); }
    this.pratos = this.pratos.map((p) => (p && p.k === this.tipo ? null : p)); while (nv > 1 && this.pratos.length < 6) this.pratos.push(null); this.cinco = null; this.reage = []; this.prox = 0.35; this.msg = ''; this.ganhou = null;
  },
  passo(dt) {
    this.z += dt; this.tempo -= dt; this.novo = Math.max(0, this.novo - dt); for (const p of J.gente) p.preso = Math.max(0, p.preso - dt); if (this.erro && (this.erro.t -= dt) <= 0) this.erro = null; for (const p of this.pratos) if (p) p.t = Math.min(1, p.t + dt * 6);
    if (this.pend && (this.pend.t -= dt) <= 0) this.ganha(this.pend.p); if (this.pausa > 0) { this.pausa -= dt; if (this.pausa <= 0) { if (this.tempo <= 0) this.acabou = true; this.limpa(); } return; } if (this.pend) return;
    if (this.cinco) { const d = this.z - this.c0; for (const r of this.reage) if (d >= r.t) { r.t = 99; this.carrega(r.p, this.z); } if (!this.pend && d >= [0, 2.4, 2.2, 1.95][this.nivel]) { this.msg = `Havia 5 ${this.NOMES[this.cinco]} e ninguém viu!`; this.tipo = this.cinco; this.ganhou = null; this.expirou = this.z; this.cor = 'mau'; this.pausa = 1.5; som(240, 0.25, 'sine', 0.1, 150); return; } }
    this.prox -= dt * (this.pratos.includes(null) ? 2.2 : 1); if (this.prox > 0) return; if (this.tempo <= 0 && !this.cinco) { this.acabou = true; return; } this.vira();
  },
  fim() { return !!this.acabou || this.tempo < -5; },
  hud() { const m = this.pausa > 0 ? this.msg : this.novo > 0 ? (this.nivel === 2 ? 'Mais pratos!' : 'Mais depressa!') : this.erro ? `${this.erro.p.nome}: não eram 5! −1` : ''; return { v: J.gente.map((p) => p.saldo), t: seg(this.tempo), msg: m, cor: this.pausa > 0 ? this.cor : 'mau' }; },
  painel(p) { return p.preso > 0 ? { b: 'toca', t: 'CALMA…', s: 'Não eram 5. Perdeste 1 ponto.', c: 'quente', off: 1 } : { b: 'toca', t: 'CINCO!', s: 'Carrega quando houver exatamente 5 iguais.' }; },
  resultado: () => J.gente.map((p) => ({ id: p.id, v: p.saldo, d: pts(p.saldo) })),
};

// ---------- Corta ao Meio ----------
JOGOS.corte = {
  comeca() { Object.assign(this, { ronda: 0, estado: 'nada', t: 0, pausa: 0, lista: [0, sorteio([1, 2]), 3], melhor: null }); for (const p of J.gente) Object.assign(p, { erro: 0, corte: null, falha: 0, esq: 50 }); this.nova(); },
  nova() { this.ronda += 1; this.k = this.lista[this.ronda - 1]; this.estado = 'cortar'; this.t = 0; this.z0 = J.relogio(); this.fz = Math.random(); const m = meio(this.k); for (const p of J.gente) Object.assign(p, { corte: null, quer: limita(m + (0.5 - m) * acaso(0, 0.5) + normal() * 0.04, 0.1, 0.9), volta: Math.floor(acaso(1, 4)), ult: null }); },
  faca(z = J.relogio()) { return faca(this.k, z - this.z0, this.fz); },
  evento(p, k, v, at) { if (k === 'toca') this.corta(p, J.relogio() - at); },
  corta(p, z) { if (this.estado !== 'cortar' || p.corte != null || z - this.z0 < 0.2) return; p.corte = this.faca(z); som(760, 0.09, 'square', 0.07, 200); },
  passo(dt) {
    this.t += dt;
    if (this.estado === 'cortar') {
      const u = this.faca(); for (const p of J.gente) if (bot(p) && p.corte == null) { if (p.ult != null && (p.ult - p.quer) * (u - p.quer) <= 0 && --p.volta <= 0) this.corta(p, J.relogio()); p.ult = u; }
      if (cá().every((p) => p.corte != null) || this.t > 8) { this.estado = 'mostrar'; this.pausa = 3.4; this.t = 0; for (const p of J.gente) { p.esq = p.corte == null ? 100 : area(this.k, p.corte) * 100; p.falha = Math.abs(50 - p.esq); p.erro += p.falha; } this.melhor = [...J.gente].sort((a, b) => a.falha - b.falha)[0]; if (this.melhor) this.melhor.festa = 1; setTimeout(somBom, 350); }
    } else if (this.estado === 'mostrar') { this.pausa -= dt; if (this.pausa <= 0) { if (this.ronda < 3) this.nova(); else this.estado = 'acabou'; } }
  },
  fim() { return this.estado === 'acabou'; },
  hud() { return { v: J.gente.map((p) => virg(p.erro)), t: this.estado === 'cortar' && this.t > 4 ? seg(8 - this.t) : `Corte ${this.ronda} de 3`, msg: this.estado === 'mostrar' && this.t > 0.5 && this.melhor ? `Melhor corte: ${this.melhor.nome}!` : '', cor: 'bom' }; },
  painel(p) { if (this.estado !== 'cortar') { const e = Math.round(p.esq); return p.corte == null ? { m: 'Não cortaste!', s: 'Conta como se tivesses falhado tudo.', h: 'mau' } : { b: 'corte', off: 1, k: this.k, u: +p.corte.toFixed(4), r: `${e} | ${100 - e}`, s: p === this.melhor ? 'Foi o melhor corte!' : `Falhaste por ${virg(p.falha)}.`, h: p === this.melhor ? 'bom' : '' }; } return p.corte == null ? { b: 'corte', t: 'CORTA!', k: this.k, z0: Math.round(this.z0 * 1000), fz: this.fz, s: `${PETISCOS[this.k].nome}: corta em metades iguais.` } : { b: 'corte', off: 1, k: this.k, u: +p.corte.toFixed(4), t: 'FEITO!', s: 'Já cortaste. Vamos ver como ficou…' }; },
  resultado: () => J.gente.map((p) => ({ id: p.id, v: -Math.round(p.erro * 10) / 10, d: `falhou ${virg(p.erro)} ao todo` })),
};

// ---------- Foguete na Mão ----------
JOGOS.foguete = {
  RONDAS: 4, VERM: 0.34,
  comeca() { Object.assign(this, { ronda: 0, estado: 'nada', msg: '' }); for (const p of J.gente) Object.assign(p, { saldo: 0 }); this.nova(); },
  nova() { this.ronda += 1; Object.assign(this, { estado: 'arde', t: 0, f: 1, dura: acaso(3.4, 5.4), pum: this.VERM * (1 - Math.random() ** 0.62), ritmo: 1, troca: 0.4, msg: '', pausa: 0, tique: 0 }); for (const p of J.gente) Object.assign(p, { largou: null, ganhou: 0, rebentou: false, ja: 0, nervo: limita(this.VERM * (0.55 + normal() * 0.28), 0.03, 0.5) }); },
  evento(p, k, v, at) { if (k === 'toca') this.larga(p, this.t - at); },
  larga(p, ts) { if (p.largou != null || p.rebentou || ts < 0.25 || !(this.estado === 'arde' || (this.estado === 'pum' && ts < this.tPum))) return; p.largou = ts; som(500, 0.4, 'sine', 0.1, 1500); },
  passo(dt) {
    this.t += dt;
    if (this.estado === 'arde') {
      this.troca -= dt; if (this.troca <= 0) { this.troca = acaso(0.25, 0.6); this.ritmo = this.f < this.VERM ? acaso(0.25, 1.1) : acaso(0.5, 1.7); } this.f -= (dt / this.dura) * this.ritmo; const v = J.gente.filter((p) => p.largou == null);
      for (const p of v) if (bot(p)) { if (v.length === 1) { p.ja += dt; if (p.ja > 0.35) this.larga(p, this.t); } else if (this.f < p.nervo) this.larga(p, this.t); }
      const q = Math.floor(this.t * (this.f < this.VERM ? 14 : 7)); if (q !== this.tique) { this.tique = q; som(this.f < this.VERM ? 1100 : 800, 0.025, 'square', 0.03); }
      if (this.f <= this.pum) { this.estado = 'pum'; this.tPum = this.t; this.pausa = 0.24; som(120, 0.3, 'square', 0.16, 45); } else if (J.gente.every((p) => p.largou != null)) this.fecha();
    } else if (this.estado === 'pum') { this.pausa -= dt; if (this.pausa <= 0) this.fecha(); } else if (this.estado === 'fim') { this.pausa -= dt; if (this.pausa <= 0) { if (this.ronda < this.RONDAS) this.nova(); else this.estado = 'acabou'; } }
  },
  fecha() {
    this.estado = 'fim'; this.pausa = 2.6; this.t0 = this.t; const mao = J.gente.filter((p) => p.largou == null); for (const p of mao) p.rebentou = true; if (mao.length) som(90, 0.6, 'square', 0.2, 35);
    const o = J.gente.filter((p) => p.largou != null); for (const p of o) { p.ganhou = J.gente.filter((q) => q !== p && (q.rebentou || q.largou < p.largou - 0.001)).length; } const m = Math.max(...o.map((p) => p.largou), -1); // quem aguentou mais leva o máximo; quem rebentou leva zero
    for (const p of o) { p.ganhou = J.gente.length === 2 && p.largou < m ? 0 : Math.max(0, p.ganhou); p.saldo += p.ganhou; } const g = o.find((p) => p.largou === m); this.msg = !g ? 'Rebentou na mão de todos!' : `${g.nome} aguentou mais!`; if (g) { g.festa = 1; setTimeout(somBom, 250); }
  },
  fim() { return this.estado === 'acabou'; },
  hud() { return { v: J.gente.map((p) => p.saldo), t: `${this.ronda} de ${this.RONDAS}`, msg: this.estado === 'fim' ? this.msg : '', cor: 'bom', pavio: { f: Math.max(0, this.f), verm: this.VERM, arde: this.estado === 'arde' } }; },
  painel(p) { if (p.rebentou) return { m: 'PUM! Na mão…', s: 'Zero pontos neste foguete.', h: 'mau' }; if (this.estado === 'fim') return { m: p.ganhou ? `+${p.ganhou}` : 'Cedo demais', s: this.msg, h: p.ganhou ? 'bom' : '' }; return p.largou == null ? { b: 'toca', t: 'ATIRA!', s: 'Aguenta… mas não demais.' } : { b: 'toca', off: 1, t: 'JÁ FOI!', e: 'foi', s: 'Agora torce para que alguém se queime.' }; },
  resultado: () => J.gente.map((p) => ({ id: p.id, v: p.saldo, d: pts(p.saldo) })),
};

// ---------- Salto à Fogueira ----------
JOGOS.fogueira = {
  X: 215, DUR: 0.62, ALT: 78, ATRASO: 0.22, // julga-se um pouco depois, para o salto de quem tem a rede mais lenta ainda contar
  comeca() { Object.assign(this, { z: 0, chamas: [], n: 0, espera: 0.8, v: 370, sopro: 0, quem: '', msg: '', msgT: 0, cor: 'bom', fimT: 0, acabou: false }); for (const p of J.gente) Object.assign(p, { vidas: 2, saltos: [], susto: 0, feitos: 0, saiu: null, sopra: acaso(1, 3) }); },
  altura(p, z = this.z) { let a = 0; for (const s of p.saltos) { const k = (z - s) / this.DUR; if (k > 0 && k < 1) a = Math.max(a, this.ALT * 4 * k * (1 - k)); } return a; },
  evento(p, k, v, at) { if (k !== 'toca') return; if (p.vidas > 0) this.salta(p, this.z - at); else this.soprar(p, 0.12); },
  salta(p, ts) { const u = p.saltos[p.saltos.length - 1] ?? -9; if (ts < u + this.DUR) { if (ts > u + this.DUR - 0.12) ts = u + this.DUR; else return; } p.saltos.push(ts); if (p.saltos.length > 3) p.saltos.shift(); som(300, 0.16, 'triangle', 0.07, 560); },
  soprar(p, q) { this.sopro = Math.min(1, this.sopro + q); this.quem = p.nome; },
  diz(t, cor = 'bom') { this.msg = t; this.msgT = 1.4; this.cor = cor; },
  lanca() {
    this.n += 1; const k = this.n; this.v = Math.min(900, 370 + k * 22); let tipo = 'normal'; if (k > 3) tipo = sorteio(['normal', 'normal', 'para', 'dupla', k > 6 ? 'alta' : 'normal', k > 6 ? 'para' : 'normal', k > 8 ? 'falsa' : 'dupla']);
    const v = this.v * (1 + this.sopro * 0.4); if (this.sopro > 0.25) this.diz(`${this.quem} soprou: lá vai ela!`, 'mau'); this.sopro = 0;
    const nova = (x, tp) => ({ x, v, n: k, tipo: tp, estado: 0, h: tp === 'alta' ? 74 : 50, viu: new Set(), hist: [], plano: J.gente.map((p) => ({ t: 0.27 + normal() * (0.032 + k * 0.004), feito: false })) });
    this.chamas.push(nova(1010, tipo === 'dupla' ? 'normal' : tipo)); if (tipo === 'dupla') this.chamas.push(nova(1010 + v * acaso(0.7, 0.82), 'normal')); this.espera = tipo === 'dupla' ? 1.9 : tipo === 'para' ? 2 : acaso(0.95, 1.7) * (400 / this.v + 0.45);
  },
  passo(dt) {
    this.z += dt; this.msgT -= dt; if (this.fimT > 0) { this.fimT -= dt; if (this.fimT <= 0) this.acabou = true; } else { this.espera -= dt; if (this.espera <= 0 && this.chamas.every((f) => f.x < 760)) this.lanca(); }
    const zj = this.z - this.ATRASO;
    for (const f of this.chamas) {
      let v = f.v; if (f.tipo === 'para') { if (f.x < 440 && f.estado < 0.55) { f.estado += dt; v = 26; } else if (f.estado >= 0.55) v = f.v * 1.45; } if (f.tipo === 'falsa' && f.x < 430) f.h -= 130 * dt; f.x -= v * dt; f.hist.push([this.z, f.x, f.h]); while (f.hist.length > 1 && f.hist[1][0] <= zj) f.hist.shift();
      const chega = (f.x - this.X) / v; J.gente.forEach((p, i) => { if (!bot(p) || p.vidas <= 0) return; const q = f.plano[i]; if (!q.feito && f.h > 8 && chega < q.t && chega > 0 && !(f.tipo === 'para' && f.estado < 0.55)) { q.feito = true; this.salta(p, this.z); } });
      const [z, x, h] = f.hist[0]; if (z > zj) continue; for (const p of J.gente) { if (p.vidas <= 0 || f.viu.has(p.id)) continue; if (h > 14 && Math.abs(x - this.X) < 23 && this.altura(p, zj) < h * 0.6) { f.viu.add(p.id); this.queima(p, f); } else if (x < this.X - 30) { f.viu.add(p.id); p.feitos += 1; } }
    }
    this.chamas = this.chamas.filter((f) => f.x > -420 && f.h > 0); const vivos = J.gente.filter((p) => p.vidas > 0); if (vivos.length <= (J.gente.length > 1 ? 1 : 0) && !this.fimT && !this.acabou) { this.fimT = 1.6; if (vivos[0]) { vivos[0].festa = 1; this.diz(`${vivos[0].nome} ficou de pé!`); somBom(); } }
    if (this.n > 70 && !this.fimT) this.fimT = 1; for (const p of J.gente) { p.susto = Math.max(0, p.susto - dt); if (bot(p) && p.vidas <= 0) { p.sopra -= dt; if (p.sopra <= 0) { p.sopra = acaso(2.5, 5); this.soprar(p, acaso(0.3, 0.7)); } } }
  },
  queima(p, f) { p.vidas -= 1; p.susto = 0.7; som(160, 0.2, 'square', 0.08, 80); if (p.vidas === 0) { p.saiu = f.n; this.diz(`${p.nome} foi ao lume!`, 'mau'); somMau(); } },
  fim() { return this.acabou; },
  hud() { return { v: J.gente.map((p) => (p.vidas > 0 ? '●'.repeat(p.vidas) : '×')), t: `×${virg(this.v / 370)}`, msg: this.msgT > 0 ? this.msg : this.chamas.some((f) => f.tipo === 'alta' && f.x > 300) ? 'Chama alta: salta mesmo a meio!' : '', cor: this.msgT > 0 ? this.cor : 'aviso' }; },
  painel(p) { return p.vidas > 0 ? { b: 'toca', t: 'SALTA!', s: p.vidas === 2 ? 'Salta quando a chama chegar aos pés.' : 'Cuidado! Mais uma e estás fora.' } : { b: 'toca', t: 'SOPRA!', c: 'quente', e: 'fora', s: 'Estás fora. Sopra para acelerar a chama dos outros!' }; },
  resultado: () => J.gente.map((p) => ({ id: p.id, v: p.vidas > 0 ? 1000 : p.saiu, d: `${p.feitos} ${p.feitos === 1 ? 'chama' : 'chamas'}` })),
};

// ---------- Malha ----------
JOGOS.malha = {
  PINO: { x: 0, z: 4.6 }, MU: 2.2, FMAX: 6.1,
  comeca() { const n = J.gente.length; Object.assign(this, { R: n > 4 ? 0.24 : 0.3, discos: [], ronda: 0, tempo: 0, estado: 'nada', pino: { ...this.PINO, caiu: false, rot: 0 }, pausa: 0, msg: '', msgT: 0 }); const L = Math.min(3.7, 1.02 * (n - 1)); J.gente.forEach((p, i) => Object.assign(p, { x: n === 1 ? 0 : -L / 2 + (i * L) / (n - 1), lancou: false, bonus: 0 })); this.nova(); },
  nova() { this.ronda += 1; this.estado = 'lancar'; this.tempo = 10; for (const p of J.gente) { p.lancou = false; p.quando = acaso(0.6, 3.5); } },
  evento(p, k, v) { if (k === 'lanca' && v && this.estado === 'lancar' && !p.lancou) this.lanca(p, limita(Number(v[0]) || 0, -1.2, 1.2), limita(Number(v[1]) || 0, 0.1, 1) * this.FMAX); },
  lanca(p, ang, forca) { p.lancou = true; const total = (forca * forca) / (2 * this.MU); const voo = total * 0.62; const vs = Math.sqrt(2 * this.MU * total * 0.38); this.discos.push({ p, x: p.x, z: 0, y: 0, ar: 0.62, durAr: 0.62, vx: Math.sin(ang) * (voo / 0.62), vz: Math.cos(ang) * (voo / 0.62), sx: Math.sin(ang) * vs, sz: Math.cos(ang) * vs, rot: 0, po: 0 }); som(240, 0.3, 'sine', 0.1, 520); },
  dist(d) { return Math.max(0, Math.hypot(d.x - this.PINO.x, d.z - this.PINO.z) - this.R); },
  melhorDe(p) { return this.discos.reduce((m, d) => (d.p === p && d.ar <= 0 && !d.fora ? Math.min(m, this.dist(d)) : m), 99); },
  passo(dt) {
    this.msgT -= dt;
    if (this.estado === 'lancar') {
      this.tempo -= dt; for (const p of J.gente) if (bot(p) && !p.lancou && 10 - this.tempo > p.quando) { const dx = -p.x; this.lanca(p, Math.atan2(dx, this.PINO.z) + normal() * 0.05, Math.sqrt(2 * this.MU * Math.hypot(dx, this.PINO.z)) + normal() * 0.28); }
      if (this.tempo <= 0) for (const p of J.gente) p.lancou = true; if (cá().every((p) => p.lancou) && this.discos.every((d) => d.ar <= 0 && !d.vx && !d.vz)) { this.estado = 'pausa'; this.pausa = 1.6; }
    } else if (this.estado === 'pausa') { this.pausa -= dt; if (this.pausa <= 0) { if (this.ronda < 3) this.nova(); else { this.estado = 'fim'; this.pausa = 1.4; const o = [...J.gente].sort((a, b) => this.melhorDe(a) - this.melhorDe(b))[0]; if (o) { o.festa = 1; this.msg = `${o.nome} ficou mais perto!`; this.msgT = 2; somBom(); } } } } else if (this.estado === 'fim') { this.pausa -= dt; if (this.pausa <= 0) this.estado = 'acabou'; }
    const h = dt / 3;
    for (let s = 0; s < 3; s++) {
      for (const d of this.discos) {
        d.rot += h * (d.ar > 0 ? 9 : Math.hypot(d.vx, d.vz) * 3);
        if (d.ar > 0) { d.ar -= h; const k = 1 - d.ar / d.durAr; d.y = 1.5 * 4 * k * (1 - k); d.x += d.vx * h; d.z += d.vz * h; if (d.ar <= 0) { d.y = 0; d.vx = d.sx; d.vz = d.sz; som(130, 0.12, 'square', 0.07); d.po = 0.35; } continue; }
        const v = Math.hypot(d.vx, d.vz); if (v > 0) { const nv = Math.max(0, v - this.MU * h); d.vx *= nv / v; d.vz *= nv / v; d.x += d.vx * h; d.z += d.vz * h; if (nv < 0.02) d.vx = d.vz = 0; } if (d.po > 0) d.po -= h; if (Math.abs(d.x) > 3 || d.z > 6.9) d.fora = true;
        if (!this.pino.caiu && !d.fora && Math.hypot(d.x - this.PINO.x, d.z - this.PINO.z) < this.R + 0.07) { this.pino.caiu = true; this.pino.ang = Math.atan2(d.vx, d.vz || 0.01); d.vx *= 0.25; d.vz *= 0.25; d.p.bonus = 100; d.p.festa = 1; this.msg = `${d.p.nome} derrubou o pino! +100`; this.msgT = 2.2; som(900, 0.25, 'triangle', 0.15, 300); }
      }
      for (let i = 0; i < this.discos.length; i++) for (let j = i + 1; j < this.discos.length; j++) {
        const a = this.discos[i]; const b = this.discos[j]; if (a.ar > 0 || b.ar > 0) continue; const dx = b.x - a.x; const dz = b.z - a.z; const n = Math.hypot(dx, dz) || 0.001; const q = this.R * 2 - n; if (q <= 0) continue; const ux = dx / n; const uz = dz / n; a.x -= ux * q / 2; a.z -= uz * q / 2; b.x += ux * q / 2; b.z += uz * q / 2; const rel = (a.vx - b.vx) * ux + (a.vz - b.vz) * uz; if (rel > 0) { const m = rel * 0.9; a.vx -= ux * m; a.vz -= uz * m; b.vx += ux * m; b.vz += uz * m; if (rel > 0.4) som(640, 0.09, 'square', 0.08); }
      }
    }
    if (this.pino.caiu) this.pino.rot = Math.min(1.5, this.pino.rot + dt * 7);
  },
  fim() { return this.estado === 'acabou'; },
  hud() { return { v: J.gente.map((p) => { const m = this.melhorDe(p); return m < 90 ? virg(m, 2) : '—'; }), t: this.estado === 'lancar' ? seg(this.tempo) : `Malha ${this.ronda} de 3`, msg: this.msgT > 0 ? this.msg : '', cor: 'bom' }; },
  painel(p) { return this.estado === 'lancar' && !p.lancou ? { b: 'pista', s: `Malha ${this.ronda} de 3. Puxa para trás e larga.` } : { b: 'pista', off: 1, e: 'foi', s: 'Lançada! Olha para a TV.' }; },
  resultado() { return J.gente.map((p) => { const m = this.melhorDe(p); return { id: p.id, v: m < 90 ? -Math.round(m * 1000) / 1000 : -99, b: p.bonus, d: m < 90 ? `a ${virg(m, 2)} m do pino` : 'fora do terreiro' }; }); },
};

// ---------- Motor ----------
// jogadores: [{id, nome, cor}]; demo: joga tudo sozinho, para mostrar como é
export function comecar(mj, jogadores, demo) { J.demo = demo; J.gente = jogadores.map((p, i) => ({ id: p.id, nome: p.nome, cor: p.cor, fora: !!p.fora, i, festa: 0 })); J.jogo = JOGOS[mj]; J.jogo.acabou = false; J.jogo.comeca(); }
let resto = 0;
export function avanca(dt) {
  if (!J.jogo) return; resto = Math.min(0.5, resto + dt); const h = 1 / 60;
  while (resto >= h) { resto -= h; if (J.jogo.fim()) break; J.jogo.passo(h); for (const p of J.gente) p.festa = Math.max(0, p.festa - h * 0.8); }
}
export function toque(id, k, v, atraso) { const p = J.gente.find((q) => q.id === id); if (!p || J.demo || !J.jogo || J.jogo.fim()) return; p.fora = false; J.jogo.evento(p, k, v, limita(atraso, 0, 0.45)); }
