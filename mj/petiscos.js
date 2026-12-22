// Petiscos do Corta ao Meio: forma, área e pintura. Partilhado pela TV e pelos telemóveis.
const bola = (u, c, r, h) => h * Math.sqrt(Math.max(0, 1 - ((u - c) / r) ** 2));
const perna = (h) => (u) => (u < 0.66 ? bola(u, 0.33, 0.335, h) : 0) + (u > 0.56 ? 0.085 * (u > 0.93 ? 1.5 : 1) : 0.085 * Math.min(1, u * 12));
const peixe = (u) => (u < 0.84 ? 0.05 + 0.4 * Math.sin(Math.PI * Math.min(1, (u + 0.09) / 0.62) * 0.5) * (1 - u / 0.9) ** 0.75 : 0.03 + (u - 0.84) * 1.7);
// a: altura acima da linha, b: abaixo, ao longo do comprimento (0 a 1); per: segundos de ida e volta da faca
export const PETISCOS = [
  { nome: 'Broa', per: 2.2, a: (u) => bola(u, 0.5, 0.5, 0.46), b: (u) => 0.22 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 4)), cor: '#F0B765' },
  { nome: 'Presunto', per: 1.8, a: perna(0.36), b: perna(0.3), cor: '#D9806A' },
  { nome: 'Queijo', per: 1.8, a: (u) => 0.4 - 0.34 * u, b: () => 0.16, cor: '#F6D26B' },
  { nome: 'Bacalhau', per: 1.5, a: peixe, b: peixe, cor: '#EFE3C4' },
];
export function area(k, u) {
  const x = PETISCOS[k];
  x.ac ||= (() => { const l = [0]; for (let i = 0; i < 400; i++) { const v = (i + 0.5) / 400; l.push(l[i] + x.a(v) + x.b(v)); } return l.map((v) => v / l[400]); })();
  const p = Math.max(0, Math.min(1, u)) * 400; const i = Math.min(399, Math.floor(p)); return x.ac[i] + (x.ac[i + 1] - x.ac[i]) * (p - i);
}
export function meio(k) { let a = 0; let b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (area(k, m) < 0.5) a = m; else b = m; } return a; }
// Posição da faca (0 a 1) t segundos depois de começar a ronda
export function faca(k, t, fz) { const f = (((t / PETISCOS[k].per + fz) % 1) + 1) % 1; return 0.03 + 0.94 * (f < 0.5 ? f * 2 : 2 - f * 2); }
export function contorno(k, u0 = 0, u1 = 1, N = 48) {
  const o = PETISCOS[k]; const l = []; for (let i = 0; i <= N; i++) { const u = u0 + ((u1 - u0) * i) / N; l.push([u - 0.5, -o.a(u)]); } for (let i = N; i >= 0; i--) { const u = u0 + ((u1 - u0) * i) / N; l.push([u - 0.5, o.b(u)]); } return l;
}
// Pinta o interior, com o petisco centrado e largura W
export function pinta(c, k, W) {
  const o = PETISCOS[k]; c.fillStyle = o.cor; c.fillRect(-W, -W, W * 2, W * 2);
  if (k === 0) { c.fillStyle = '#D98A3D'; c.fillRect(-W, -W, W * 2, W * 0.86); c.strokeStyle = '#FBE3B2'; c.lineWidth = W * 0.028; for (const u of [0.26, 0.5, 0.74]) { c.beginPath(); c.moveTo((u - 0.56) * W, -W * 0.34); c.lineTo((u - 0.44) * W, -W * 0.18); c.stroke(); } }
  if (k === 1) { const e = (x, y, a, b, cor) => { c.fillStyle = cor; c.beginPath(); c.ellipse(x * W, y * W, a * W, b * W, 0, 0, 7); c.fill(); }; e(-0.17, 0, 0.27, 0.235, '#F6D9C2'); e(-0.17, 0, 0.215, 0.18, '#B5533C'); e(-0.2, 0, 0.045, 0.045, '#F6E7D3'); c.fillStyle = '#F1E2C8'; c.fillRect(W * 0.2, -W, W, W * 2); c.fillStyle = '#E3CDA6'; c.fillRect(W * 0.2, 0, W, W * 0.2); }
  if (k === 2) { c.fillStyle = '#E5B33F'; c.fillRect(-W, W * 0.1, W * 2, W); for (const [x, y, r] of [[-0.36, -0.2, 0.07], [-0.2, -0.02, 0.05], [-0.06, -0.17, 0.045], [0.12, -0.02, 0.06], [0.3, 0.02, 0.035], [-0.4, 0.03, 0.035]]) { c.fillStyle = '#DDA935'; c.beginPath(); c.arc(x * W, y * W, r * W, 0, 7); c.fill(); } }
  if (k === 3) { c.strokeStyle = '#CDBB93'; c.lineWidth = W * 0.016; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-W * 0.5, (-0.4 + i * 0.1) * W); c.quadraticCurveTo(0, (-0.25 + i * 0.0625) * W, W * 0.36, (-0.04 + i * 0.01) * W); c.stroke(); } }
}
export function desenhaPetisco(c, k, x, y, W, u0 = 0, u1 = 1, dx = 0, rot = 0) {
  c.save(); c.translate(x + dx, y); c.rotate(rot); const p = new Path2D(); contorno(k, u0, u1).forEach(([a, b], i) => (i ? p.lineTo(a * W, b * W) : p.moveTo(a * W, b * W))); p.closePath();
  c.save(); c.clip(p); pinta(c, k, W); c.restore(); c.lineWidth = Math.max(4, W * 0.022); c.lineJoin = 'round'; c.strokeStyle = '#16133A'; c.stroke(p); c.restore();
}
export function desenhaFaca(c, x, y, W) { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-W * 0.035, -W * 0.62); c.lineTo(W * 0.035, -W * 0.62); c.lineTo(W * 0.035, W * 0.1); c.quadraticCurveTo(W * 0.03, W * 0.3, -W * 0.035, W * 0.34); c.closePath(); c.fillStyle = '#E8ECF8'; c.fill(); c.lineWidth = Math.max(3, W * 0.016); c.strokeStyle = '#16133A'; c.stroke(); c.beginPath(); c.roundRect(-W * 0.045, -W * 0.8, W * 0.09, W * 0.2, W * 0.03); c.fillStyle = '#FF6B5E'; c.fill(); c.stroke(); c.restore(); }
