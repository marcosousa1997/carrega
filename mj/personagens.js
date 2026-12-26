// As personagens nos minijogos 3D: o desenho de cada expressão cheio de volume (relevo em mj/pers/relevo.bin), a mexer-se como um boneco
import * as T from './three.module.min.js';

// altura de cada um em pé, para o nome ficar mesmo por cima da cabeça
export const ALTURA = { azul: 0.95, laranja: 0.95, verde: 0.77, rosa: 0.92, lilas: 0.84, amarelo: 0.9, turquesa: 0.92, vermelho: 0.92 };
const cache = {}; let relevo;
const lerRelevo = () => (relevo ||= fetch('mj/pers/relevo.bin?v=40').then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => { const n = new DataView(b).getUint32(0, true); return { ...JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), z: new Uint8Array(b, 4 + n) }; }).catch((e) => { relevo = null; throw e; }));

// uma geometria por expressão: o desenho em relevo, só nos quadrados onde há tinta
function insufla(R, folha, c) {
  const { passo: P, alt: A } = R; const { nx, ny } = c; const z = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? 0 : R.z[c.o + j * nx + i] / 1000); const pos = []; const uv = []; const I = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = Math.min(i * P, c.w); const y = Math.min(j * P, A); pos.push((x - c.w / 2) / A, 1 - y / A, z(i, j) * 0.62); uv.push((c.x + x) / folha.w, 1 - y / A); }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let ha = false; for (let a = -1; a < 3 && !ha; a++) for (let b = -1; b < 3; b++) if (z(i + a, j + b) > 0) { ha = true; break; } if (!ha) continue;
    const a = j * nx + i; const b = a + 1; const d = a + nx; const e = d + 1; I.push(a, d, b, b, d, e);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); g.userData.fica = true; return g;
}
export function buscar(n) {
  return (cache[n] ||= Promise.all([lerRelevo(), new T.TextureLoader().loadAsync(`mj/pers/${n}.webp?v=40`)]).then(([R, tex]) => {
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; const folha = R.p[n]; const geo = {}; folha.c.forEach((c) => { geo[c.e] = insufla(R, folha, c); }); return { geo, tex };
  }).catch((e) => { delete cache[n]; throw e; }));
}

// O corpo dobra-se no vértice: os pés andam, a cintura baloiça e o tronco inclina-se. Assim a sombra acompanha
const DOBRA = `
  float yy = position.y; float baixo = smoothstep(0.42, 0.04, yy); float lado = smoothstep(-0.035, 0.035, position.x); float pe = mix(-uPe, uPe, lado);
  transformed.y += baixo * max(0.0, pe) * 0.075; transformed.z += baixo * pe * 0.12; transformed.x += uOnda * yy * yy + uGinga * sin(yy * 3.1416) ; transformed.z += uCurva * yy * yy;`;
const junta = (m, u) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPe, uOnda, uCurva, uGinga;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${DOBRA}`); m.userData.mais?.(s); }; return m; };
function pele(tex, u) {
  const m = new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide, alphaTest: 0.5, alphaToCoverage: true, emissive: '#fff', emissiveIntensity: 0.5 });
  // o desenho já traz a sua luz: a da cena só o molda, e um contorno claro destaca-o da noite
  // lê o desenho uma só vez, puxado para o mais nítido (-0.5), e usa-o na cor e na luz própria
  m.userData.mais = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec4 sampledDiffuseColor = texture2D(map, vMapUv, -0.5); diffuseColor *= sampledDiffuseColor;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= sampledDiffuseColor.rgb;').replace('#include <opaque_fragment>', 'float aroL = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 2.6); outgoingLight += vec3(0.75, 0.68, 0.95) * aroL * 0.16;\n#include <opaque_fragment>'); };
  return junta(m, u);
}
export function criar(n, h) {
  const raiz = new T.Group(); raiz.scale.setScalar(h); const u = { uPe: { value: 0 }, uOnda: { value: 0 }, uCurva: { value: 0 }, uGinga: { value: 0 } };
  const b = { nome: n, raiz, u, pronto: false, mat: null, cor: '#fff', expr: '', yaw: 0, estica: 0, vista: 'frente', espelho: 1, j: { ...REPOUSO }, fase: Math.random() * 6 };
  buscar(n).then(({ geo, tex }) => {
    b.geo = geo; b.mat = pele(tex, u); tingir(b, b.cor); b.corpo = new T.Mesh(geo.normal, b.mat); b.corpo.castShadow = true; b.corpo.customDepthMaterial = junta(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide, map: tex, alphaTest: 0.5 }), u); raiz.add(b.corpo); b.pronto = true; const e = b.expr; b.expr = ''; cara(b, e || 'normal'); b.estica = 0;
  }).catch((e) => { console.warn('Boneco', n, e); b.falhou = true; });
  return b;
}
function cara(b, e, salto = 1) { if (b.expr === e) return; b.expr = e; if (!b.corpo) return; b.corpo.geometry = b.geo[e] || b.geo.normal; b.estica = salto; }
export function tingir(b, c) { b.cor = c; if (!b.mat) return; b.mat.color.set(c); b.mat.emissive.set(c); }

const S = Math.sin; const REPOUSO = { y: 0, rz: 0, rx: 0, pe: 0, onda: 0, curva: 0, ginga: 0, cresce: 0 }; const vez = (t, a, b, s = 0.45) => (Math.floor(t / s) % 2 ? a : b);
// y: salto; rz, rx: inclinação; pe: passo; onda: baloiço; curva: dobrar para a frente; ginga: anca; cresce: esticar e encolher. e: expressão. f: fase do passo ou do gesto
const MODOS = {
  parado: (t) => ({ onda: 0.02 * S(t * 1.3), ginga: 0.006 * S(t * 2.1), cresce: 0.012 * S(t * 3.4) }),
  atento: (t) => ({ curva: 0.05, onda: 0.02 * S(t * 1.7), pe: 0.35 * S(t * 7), cresce: -0.02 + 0.012 * S(t * 7) }),
  anda: (t, f) => ({ pe: 0.9 * S(f), rz: 0.05 * S(f), ginga: 0.014 * S(f), y: 0.03 * Math.abs(S(f)), cresce: 0.02 * Math.cos(f * 2) }),
  corre: (t, f) => ({ pe: 1.25 * S(f), rz: -0.09 + 0.05 * S(f), curva: 0.04, ginga: 0.016 * S(f), y: 0.05 * Math.abs(S(f)), cresce: 0.03 * Math.cos(f * 2) }),
  salta: () => ({ rz: -0.1, pe: 0.8, cresce: 0.07, e: 'feliz' }),
  festa: (t) => ({ rz: 0.09 * S(t * 8), ginga: 0.025 * S(t * 16), cresce: 0.05 * S(t * 16), e: vez(t, 'vitoria', 'feliz') }),
  triste: (t) => ({ curva: 0.07, onda: 0.018 * S(t * 1.4), cresce: -0.03 + 0.012 * S(t * 2.2), e: 'triste' }),
  segura: (t, f) => ({ rz: f * 0.02 * S(t * 51), onda: 0.015 * S(t * 2) + f * 0.012 * S(t * 47), y: f * 0.008 * Math.abs(S(t * 40)), curva: -0.02 * f, e: f > 0.5 ? 'surpresa' : 'normal' }),
  olha: (t) => ({ curva: -0.07, y: 0.02 * Math.abs(S(t * 5)), cresce: 0.03, e: 'feliz' }),
  lanca: (t, f) => ({ curva: f < 0.35 ? -0.1 * (f / 0.35) : 0.1, rz: f < 0.35 ? 0.16 * (f / 0.35) : -0.12, y: f > 0.3 && f < 0.7 ? 0.06 : 0, cresce: f < 0.35 ? -0.05 : 0.06, e: 'vitoria' }),
  corta: (t, f) => ({ curva: 0.12 * Math.min(1, f * 3), rz: -0.06, cresce: f < 0.3 ? 0.08 : -0.07, e: f < 0.3 ? 'vitoria' : 'normal' }),
  conduz: (t) => ({ rz: 0.03 * S(t * 3), ginga: 0.006 * S(t * 23) }),
  cai: (t) => ({ rz: 0.12 * S(t * 24), pe: 1.2 * S(t * 21), onda: 0.05 * S(t * 19), cresce: 0.05, e: 'surpresa' }),
};
// Quem tem folha de costas e de perfil vira-se a sério: de frente, de lado (o esquerdo é o direito ao espelho) ou de costas.
// Quem ainda não tem fica de frente e só roda um pouco para o lado para onde vai
const VIRA = 0.46; const UM_LADO = new Set(['laranja']); /* a concertina não pode saltar de um lado para o outro */ const VISTAS = new Set(['parado', 'anda', 'corre', 'salta', 'lanca', 'conduz']);
function vista(b, modo, yaw) {
  if (!b.geo.costas || !VISTAS.has(modo)) return 'frente';
  if (modo === 'corre' || modo === 'salta') return 'lado';
  const c = Math.cos(yaw); const folga = 0.14; const v = b.vista; // a folga evita que hesite entre duas vistas
  if (c > 0.5 + (v === 'frente' ? -folga : folga)) return 'frente'; if (c < -0.5 + (v === 'costas' ? folga : -folga)) return 'costas'; return 'lado';
}
// devolve [desenho, espelho, rotação que falta, quanto mexem as pernas]
function pose(b, modo, yaw, f, expr) {
  const v = b.vista = vista(b, modo, yaw); const s = S(yaw);
  if (v === 'frente') return [expr, 1, VIRA * s, 1];
  if (v === 'costas') { const passo = modo === 'anda' && S(f) < 0; const fixo = UM_LADO.has(b.nome); return [modo === 'anda' && !(passo && fixo) ? 'costas-anda' : modo === 'lanca' && f > 0.35 ? 'costas-lanca' : 'costas', passo && !fixo ? -1 : 1, -VIRA * s, modo === 'anda' ? 0.35 : 1]; }
  const l = s < 0 ? -1 : 1; if (modo === 'parado' || modo === 'conduz') return [expr, 1, VIRA * s, 1];
  return [modo === 'salta' ? 'salta' : 'corre', l, -VIRA * Math.cos(yaw) * l, 0.5];
}
export function mexer(b, t, dt, { modo = 'parado', f = 0, yaw = 0, rapido = 15 } = {}) {
  if (!b.pronto) return; const a = { ...REPOUSO, ...MODOS[modo](t + b.fase, f) }; const k = 1 - Math.exp(-dt * rapido); const j = b.j; for (const n in REPOUSO) j[n] += (a[n] - j[n]) * k;
  const antes = b.vista; const [desenho, lado, roda, pernas] = pose(b, modo, yaw, f, a.e || 'normal'); cara(b, desenho, antes === b.vista && b.vista === 'frente' ? 1 : 0.3); if (lado !== b.espelho) { b.espelho = lado; b.yaw = roda; } if (antes !== b.vista) b.yaw = roda;
  b.estica *= Math.exp(-dt * 11); b.yaw += (roda - b.yaw) * (1 - Math.exp(-dt * 13)); const alto = 1 + j.cresce + 0.13 * S(b.estica * Math.PI); const largo = 1 / Math.sqrt(alto); b.raiz.rotation.set(j.rx, b.yaw, j.rz * lado, 'YXZ'); b.corpo.position.y = j.y; b.corpo.scale.set(largo * lado, alto, largo); b.u.uPe.value = j.pe * pernas; b.u.uOnda.value = j.onda; b.u.uCurva.value = j.curva; b.u.uGinga.value = j.ginga;
}
