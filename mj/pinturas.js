// Pinturas dos adereços e do chão dos minijogos: madeira, terra, calçada, panos, brasas, pratos… Usadas pela cena 3D e pela versão simples.
const ac = (a, b) => a + Math.random() * (b - a); const TAU = Math.PI * 2;
const bola = (c, x, y, r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const tom = (h, k) => `rgb(${rgb(h).map((v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join()})`;
const linear = (c, x0, y0, x1, y1, ...p) => { const g = c.createLinearGradient(x0, y0, x1, y1); p.forEach(([o, cor]) => g.addColorStop(o, cor)); return g; };
const radial = (c, x, y, r0, r1, ...p) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); p.forEach(([o, cor]) => g.addColorStop(o, cor)); return g; };

// n tábuas ao comprido, com veios, nós e pregos
export const tabuas = (base, n = 3, pregos = true) => (c, w, h) => {
  const H = h / n; const u = w / 512;
  for (let i = 0; i < n; i++) {
    const y0 = i * H; c.save(); c.beginPath(); c.rect(0, y0, w, H); c.clip(); c.fillStyle = tom(base, [0.05, -0.05, 0.1][i % 3]); c.fillRect(0, y0, w, H);
    const nx = ac(0.25, 0.75) * w; const ny = y0 + ac(0.3, 0.7) * H; const nr = H * ac(0.07, 0.11); // o nó desvia os veios
    for (let k = 0; k < 30; k++) { const y = y0 + ((k + ac(0.1, 0.9)) / 30) * H; const f = y < ny ? -1 : 1; const d = Math.abs(y - ny); const s = f * nr * 1.7 * Math.exp(-((d / (H * 0.2)) ** 2)); c.strokeStyle = tom(base, k % 3 ? -0.34 : 0.3); c.globalAlpha = ac(0.12, 0.42); c.lineWidth = ac(0.7, 2.6) * u; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(nx * 0.6, y, nx * 0.75, y + s, nx, y + s); c.bezierCurveTo(nx + (w - nx) * 0.25, y + s, nx + (w - nx) * 0.4, y, w, y); c.stroke(); }
    c.globalAlpha = 0.75; for (const [r, k] of [[1, -0.45], [0.72, -0.25], [0.42, -0.6]]) { c.fillStyle = tom(base, k); c.beginPath(); c.ellipse(nx, ny, nr * 1.5 * r, nr * r, 0, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = linear(c, 0, y0, 0, y0 + H, [0, 'rgba(255,240,210,.42)'], [0.06, 'rgba(255,240,210,0)'], [0.86, 'rgba(50,24,8,0)'], [0.97, 'rgba(50,24,8,.5)'], [1, 'rgba(30,14,6,.95)']); c.fillRect(0, y0, w, H);
    if (pregos) for (const x of [w * 0.055, w * 0.945]) { const r = 7 * u; bola(c, x, y0 + H * 0.5 + r * 0.25, r * 1.25, 'rgba(40,18,6,.55)'); bola(c, x, y0 + H * 0.5, r, radial(c, x - r * 0.35, y0 + H * 0.5 - r * 0.4, 0, r * 1.3, [0, '#E9E4F2'], [0.45, '#8F88A6'], [1, '#48415F'])); }
    c.restore();
  }
};
// terra batida, com pedrinhas e marcas; emenda consigo própria nos lados
export function terra(c, w, h) {
  const u = w / 1024; c.fillStyle = '#C08550'; c.fillRect(0, 0, w, h); const volta = (x, y, r, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (x + dx > -r && x + dx < w + r && y + dy > -r && y + dy < h + r) f(x + dx, y + dy); };
  for (let i = 0; i < 46; i++) { const r = ac(60, 190) * u; const cor = i % 2 ? '120,72,36' : '232,180,124'; volta(ac(0, w), ac(0, h), r, (x, y) => { c.fillStyle = radial(c, x, y, 0, r, [0, `rgba(${cor},.24)`], [1, `rgba(${cor},0)`]); c.fillRect(x - r, y - r, r * 2, r * 2); }); }
  for (let i = 0; i < 9000; i++) { c.fillStyle = ['rgba(84,46,20,.28)', 'rgba(255,226,182,.26)', 'rgba(140,86,44,.35)'][i % 3]; const s = ac(1, 3.4) * u; c.fillRect(ac(0, w), ac(0, h), s * ac(1, 1.8), s); }
  for (let i = 0; i < 60; i++) { const x = ac(0, w); const y = ac(0, h); const a = ac(-0.4, 0.4); const l = ac(20, 90) * u; c.strokeStyle = i % 2 ? 'rgba(96,54,26,.22)' : 'rgba(255,228,186,.2)'; c.lineWidth = ac(1.5, 4) * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.5, y + l * a, x + l, y + l * a * 0.4); c.stroke(); }
  for (let i = 0; i < 130; i++) { const x = ac(0, w); const y = ac(0, h); const r = ac(2.5, 7.5) * u; const e = ac(0.65, 0.95); c.fillStyle = 'rgba(70,36,16,.5)'; c.beginPath(); c.ellipse(x + r * 0.3, y + r * 0.45, r * 1.08, r * e, 0, 0, TAU); c.fill(); c.fillStyle = radial(c, x - r * 0.35, y - r * 0.4, 0, r * 1.4, [0, '#F4DDBE'], [0.6, ['#C79C74', '#B3A299', '#D6AE82'][i % 3]], [1, '#8A6244']); c.beginPath(); c.ellipse(x, y, r, r * e, 0, 0, TAU); c.fill(); }
}
// calçada portuguesa: pedras uma a uma, com as ondas escuras
export function calcada(c, w, h) {
  const n = 32; const t = w / n; c.fillStyle = '#2C2660'; c.fillRect(0, 0, w, h);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n; const y = (j + 0.5) / n; const onda = [0.25, 0.75].some((k) => Math.abs(y - k - 0.1 * Math.sin(x * TAU)) < 0.068); const b = onda ? '#383079' : '#5A529C'; const k = ac(-0.1, 0.09); const s = t * ac(0.8, 0.9); const r = t * ac(0.12, 0.26);
    c.save(); c.translate((i + 0.5) * t + ac(-1, 1) * t * 0.04, (j + 0.5) * t + ac(-1, 1) * t * 0.04); c.rotate(ac(-0.09, 0.09)); c.fillStyle = tom(b, k - 0.3); c.beginPath(); c.roundRect(-s / 2, -s / 2 + t * 0.05, s, s, r); c.fill(); c.fillStyle = linear(c, -s / 2, -s / 2, s / 2, s / 2, [0, tom(b, k + 0.2)], [0.45, tom(b, k)], [1, tom(b, k - 0.12)]); c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s * 0.95, r); c.fill(); c.restore();
  }
}
// chão da pista dos carrinhos
export function pista(c, w) {
  const n = 12; const t = w / n; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const b = (i + k) % 2 ? '#463FAC' : '#6058CF'; c.fillStyle = linear(c, i * t, k * t, (i + 1) * t, (k + 1) * t, [0, tom(b, 0.12)], [0.5, b], [1, tom(b, -0.14)]); c.fillRect(i * t, k * t, t + 1, t + 1); c.strokeStyle = 'rgba(20,16,70,.55)'; c.lineWidth = w / 420; c.strokeRect(i * t, k * t, t, t); for (const [a, b2] of [[0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]]) bola(c, (i + a) * t, (k + b2) * t, t * 0.028, '#A9A2F0'); }
  c.lineCap = 'round'; for (let i = 0; i < 70; i++) { const r = ac(0.06, 0.42) * w; const a = ac(0, TAU); c.strokeStyle = `rgba(16,12,56,${ac(0.06, 0.2)})`; c.lineWidth = w * ac(0.004, 0.012); c.beginPath(); c.arc(w / 2 + ac(-0.1, 0.1) * w, w / 2 + ac(-0.1, 0.1) * w, r, a, a + ac(0.2, 0.9)); c.stroke(); }
  for (const r of [0.46, 0.15]) { c.strokeStyle = '#8A5A12'; c.lineWidth = w * 0.02; c.beginPath(); c.arc(w / 2, w / 2 + w * 0.002, w * r, 0, TAU); c.stroke(); c.strokeStyle = linear(c, 0, 0, w, w, [0, '#FFF0B0'], [0.5, '#FFC94D'], [1, '#D98F1E']); c.lineWidth = w * 0.013; c.stroke(); }
  const x = w / 2; c.fillStyle = '#FFD45A'; c.beginPath(); for (let i = 0; i < 16; i++) { const r = w * (i % 2 ? 0.045 : 0.115); const a = (i / 16) * TAU; c.lineTo(x + r * Math.cos(a), x + r * Math.sin(a)); } c.closePath(); c.fill(); bola(c, x, x, w * 0.032, '#FF6B5E');
}
// pano às riscas, com dobras; com franja, cada risca acaba redonda
export const pano = (a, b, n = 8, franja = false) => (c, w, h) => {
  const t = w / n; c.clearRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const cor = i % 2 ? a : b; c.fillStyle = linear(c, i * t, 0, (i + 1) * t, 0, [0, tom(cor, -0.2)], [0.3, tom(cor, 0.06)], [0.55, cor], [1, tom(cor, -0.16)]);
    if (franja) { c.beginPath(); c.moveTo(i * t, 0); c.lineTo((i + 1) * t + 0.6, 0); c.lineTo((i + 1) * t + 0.6, h * 0.5); c.arc((i + 0.5) * t, h * 0.5, t / 2, 0, Math.PI); c.closePath(); c.save(); c.scale(1, 1); c.fill(); c.restore(); } else c.fillRect(i * t, 0, t + 1, h);
  }
  if (!franja) { c.fillStyle = linear(c, 0, 0, 0, h, [0, 'rgba(255,255,255,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(30,10,40,.24)']); c.fillRect(0, 0, w, h); }
};
// carvões em brasa
export function brasas(c, w, h) {
  c.fillStyle = '#1C0A0E'; c.fillRect(0, 0, w, h); const u = w / 512; for (let i = 0; i < 70; i++) { const x = ac(0, w); const y = ac(0, h); const r = ac(20, 60) * u; c.fillStyle = radial(c, x, y, 0, r, [0, 'rgba(255,96,20,.55)'], [1, 'rgba(255,60,10,0)']); c.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 230; i++) {
    const x = ac(0, w); const y = ac(0, h); const r = ac(11, 24) * u; const q = Math.random(); const [m, f, b] = q < 0.4 ? ['#FFD27A', '#FF7A1E', '#A82A10'] : q < 0.75 ? ['#FF9A3C', '#D9430F', '#5E1710'] : ['#6E5A60', '#3E2A32', '#1E1116'];
    c.beginPath(); const n = 7; const a0 = ac(0, 6); for (let k = 0; k < n; k++) { const a = a0 + (k / n) * TAU; const d = r * ac(0.78, 1.1); c.lineTo(x + d * Math.cos(a), y + d * Math.sin(a)); } c.closePath(); c.fillStyle = radial(c, x - r * 0.15, y - r * 0.15, 0, r * 1.15, [0, m], [0.45, f], [1, b]); c.fill(); c.strokeStyle = 'rgba(20,6,8,.7)'; c.lineWidth = 2.4 * u; c.stroke();
    if (q < 0.75 && i % 3 === 0) { c.strokeStyle = 'rgba(225,215,215,.4)'; c.lineWidth = 2.6 * u; c.beginPath(); c.arc(x, y, r * 0.75, 3.4, 4.9); c.stroke(); }
  }
}
// prato de barro pintado, visto de cima
export function prato(c, w) {
  const m = w / 2; const R = m * 0.985; c.fillStyle = '#2F63C9'; c.fillRect(0, 0, w, w); bola(c, m, m, R * 0.975, radial(c, m * 0.8, m * 0.75, 0, w * 0.7, [0, '#FFFFFF'], [0.7, '#F6F2FB'], [1, '#DAD5EC'])); const aro = (r, l, cor) => { c.strokeStyle = cor; c.lineWidth = l * w; c.beginPath(); c.arc(m, m, R * r, 0, TAU); c.stroke(); };
  aro(0.9, 0.012, '#3E74E8'); aro(0.735, 0.008, '#3E74E8'); aro(0.7, 0.02, 'rgba(110,100,160,.2)');
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const x = m + R * 0.818 * Math.cos(a); const y = m + R * 0.818 * Math.sin(a); if (i % 2) { c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.fillStyle = '#5ED39A'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * w * 0.024, 0, w * 0.026, w * 0.0115, s * 0.5, 0, TAU); c.fill(); } c.restore(); bola(c, x, y, w * 0.009, '#FFC94D'); } else { for (let k = 0; k < 5; k++) bola(c, x + w * 0.018 * Math.cos(a + (k / 5) * TAU), y + w * 0.018 * Math.sin(a + (k / 5) * TAU), w * 0.0135, '#3E74E8'); bola(c, x, y, w * 0.011, '#FFD45A'); } }
}
// pele do foguete, desenrolada: em cima o bico, em baixo o tubo (as riscas dão a volta certa)
export function foguete(c, w, h) {
  const y1 = h * 0.36; c.fillStyle = '#EE3B34'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFC93F'; const H = h - y1; const p = H * 0.5; for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(0, y1 + i * p + p); c.lineTo(w, y1 + i * p); c.lineTo(w, y1 + i * p + p * 0.48); c.lineTo(0, y1 + i * p + p * 1.48); c.closePath(); c.fill(); }
  c.fillStyle = '#EE3B34'; c.fillRect(0, 0, w, y1); for (let i = 0; i < 10; i++) for (const [q, r] of [[0.8, 1], [0.52, 0.8]]) { const x = ((i + (q < 0.6 ? 0.5 : 0)) / 10) * w; const y = y1 * q; c.fillStyle = '#FFD45A'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k / 10) * TAU; const d = r * w * (k % 2 ? 0.014 : 0.034); c.lineTo(x + d * Math.cos(a), y + d * 1.3 * Math.sin(a)); } c.closePath(); c.fill(); }
  const ouro = (y, a) => { c.fillStyle = linear(c, 0, y, 0, y + a, [0, '#A86A12'], [0.25, '#FFF0B0'], [0.6, '#F5B22E'], [1, '#8A5210']); c.fillRect(0, y, w, a); }; ouro(y1 - h * 0.012, h * 0.05); ouro(h * 0.945, h * 0.055);
}
// tampo do disco da malha, com a cara de quem o lança
export const disco = (cor, cara) => (c, w) => {
  const m = w / 2; const R = m * 0.99; c.fillStyle = tom(cor, -0.12); c.fillRect(0, 0, w, w); bola(c, m, m, R * 0.97, radial(c, m * 0.7, m * 0.65, 0, w * 0.75, [0, tom(cor, 0.34)], [0.5, cor], [1, tom(cor, -0.18)])); bola(c, m, m, R * 0.84, '#120E33'); bola(c, m, m, R * 0.815, radial(c, m * 0.75, m * 0.7, 0, w * 0.6, [0, '#3A3480'], [1, '#1A1548'])); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; bola(c, m + R * 0.735 * Math.cos(a), m + R * 0.735 * Math.sin(a), R * 0.026, i % 2 ? '#FFD45A' : tom(cor, 0.3)); }
  bola(c, m, m, R * 0.655, '#9A6414'); bola(c, m, m, R * 0.645, linear(c, 0, 0, w, w, [0, '#FFF0B0'], [0.5, '#FFC94D'], [1, '#C9821C'])); const r = R * 0.59; bola(c, m, m, r, radial(c, m, m * 0.85, 0, r * 1.2, [0, '#FFFDF6'], [1, tom(cor, 0.62)])); if (cara) { c.save(); c.beginPath(); c.arc(m, m, r, 0, TAU); c.clip(); c.drawImage(cara, m - r * 1.02, m - r * 0.98, r * 2.04, r * 2.04); c.restore(); }
};
// riscas do pino, por altura
export function pino(c, w, h) { c.fillStyle = '#F2493B'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFF3DC'; c.fillRect(0, h * 0.62, w, h * 0.12); c.fillRect(0, h * 0.42, w, h * 0.09); c.fillStyle = linear(c, 0, h * 0.23, 0, h * 0.3, [0, '#A86A12'], [0.3, '#FFF0B0'], [0.6, '#F5B22E'], [1, '#8A5210']); c.fillRect(0, h * 0.235, w, h * 0.06); }
// reflexos de metal polido (esfera iluminada)
export function prata(c, w) { const m = w / 2; c.fillStyle = '#4A4470'; c.fillRect(0, 0, w, w); c.fillStyle = linear(c, 0, 0, 0, w, [0, '#FFF6E2'], [0.28, '#D6D8EE'], [0.46, '#F7F6FF'], [0.53, '#6E6898'], [0.66, '#A5A0C8'], [0.85, '#8A6E86'], [1, '#4A3F66']); c.beginPath(); c.arc(m, m, m, 0, TAU); c.fill(); c.fillStyle = radial(c, m * 0.62, m * 0.5, 0, m * 0.42, [0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']); c.fillRect(0, 0, w, w); c.fillStyle = radial(c, m * 1.55, m * 1.1, 0, m * 0.4, [0, 'rgba(255,196,120,.6)'], [1, 'rgba(255,196,120,0)']); c.fillRect(0, 0, w, w); }
