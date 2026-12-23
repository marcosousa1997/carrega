// Cabeçudos em 3D: seis partes articuladas (cabeça, tronco, braços, pernas) e três caras. Modelados no Blender, ver README.
import * as T from './three.module.min.js';

const ALT = 5.1; const cache = {}; const lin = Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
export function buscar(n) {
  return (cache[n] ||= Promise.all([fetch(`mj/pers/${n}.bin?v=32`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }), new T.TextureLoader().loadAsync(`mj/pers/${n}.webp?v=32`)]).then(([b, tex]) => {
    tex.colorSpace = T.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4; const nj = new DataView(b).getUint32(0, true); const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, nj))); const ini = 4 + nj; const geo = {};
    for (const p of cab.p) {
      let o = ini + p.o; const P = new Int16Array(b, o, p.v * 4); o += p.v * 8; const N = new Int8Array(b, o, p.v * 4); o += p.v * 4; const C = new Uint8Array(b, o, p.v * 4); o += p.v * 4; const U = new Uint16Array(b, o, p.v * 2); o += p.v * 4; const I = new Uint16Array(b, o, p.i);
      const pos = new Float32Array(p.v * 3); const nor = new Float32Array(p.v * 3); const cor = new Float32Array(p.v * 3); const uv = new Float32Array(p.v * 2); for (let i = 0; i < p.v; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = P[i * 4 + k] / 4096; nor[i * 3 + k] = N[i * 4 + k] / 127; cor[i * 3 + k] = lin[C[i * 4 + k]]; } uv[i * 2] = U[i * 2] / 65535; uv[i * 2 + 1] = U[i * 2 + 1] / 65535; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(cor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(I.slice(), 1)); g.userData.fica = true; g.userData.pivo = p.p; geo[p.n] = g;
      if (p.n === 'face') for (const [e, d] of Object.entries(cab.d)) { const q = new T.BufferGeometry(); for (const a of ['position', 'normal', 'color']) q.setAttribute(a, g.attributes[a]); q.setIndex(g.index); const u = uv.slice(); for (let i = 0; i < p.v; i++) { u[i * 2] += d[0]; u[i * 2 + 1] += d[1]; } q.setAttribute('uv', new T.BufferAttribute(u, 2)); q.userData.fica = true; geo[`face_${e}`] = q; }
    }
    return { geo, tex };
  }));
}
// plástico com um contorno de luz, para o cabelo preto não se perder na noite
function plastico(tex) {
  const m = new T.MeshPhongMaterial({ map: tex, vertexColors: true, shininess: 48, specular: '#33303f' });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float aroL = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.8); outgoingLight += vec3(0.60, 0.58, 0.92) * aroL * 0.42 * diffuse;\n#include <opaque_fragment>'); }; return m;
}
export function criar(n, h) {
  const raiz = new T.Group(); raiz.scale.setScalar(h / ALT); const b = { raiz, pronto: false, mat: null, cor: '#fff', expr: '', yaw: 0, j: { eX: 0, eZ: 0, dX: 0, dZ: 0, pE: 0, pD: 0, cX: 0, cY: 0, cZ: 0, tX: 0, tZ: 0, y: 0 }, fase: Math.random() * 6 };
  buscar(n).then(({ geo, tex }) => {
    b.mat = plastico(tex); tingir(b, b.cor); const parte = (nome, ...gs) => { const g = new T.Group(); g.position.set(...geo[nome].userData.pivo); for (const x of gs) { const m = new T.Mesh(geo[x], b.mat); m.castShadow = true; g.add(m); b[`m_${x}`] = m; } b[nome] = g; return g; };
    b.cima = new T.Group(); b.cima.position.y = 1.2; b.cima.add(parte('tronco', 'tronco'), parte('cabeca', 'cabeca', 'face', 'face_feliz', 'face_triste', 'olhos'), parte('bracoE', 'bracoE'), parte('bracoD', 'bracoD')); for (const g of b.cima.children) g.position.y -= 1.2; raiz.add(b.cima, parte('pernaE', 'pernaE'), parte('pernaD', 'pernaD')); b.pronto = true; const e = b.expr; b.expr = '?'; cara(b, e || 'normal');
  }).catch((e) => { console.warn('Boneco', n, e); b.falhou = true; });
  return b;
}
function cara(b, e) { if (b.expr === e) return; b.expr = e; if (!b.m_face) return; b.m_face.visible = e === 'normal'; b.m_face_feliz.visible = e === 'feliz'; b.m_face_triste.visible = e === 'triste'; b.m_olhos.visible = e !== 'feliz'; }
export function tingir(b, c) { b.cor = c; b.mat?.color.set(c).multiplyScalar(1.27); }

const S = Math.sin; const REPOUSO = { eX: 0, eZ: 0, dX: 0, dZ: 0, pE: 0, pD: 0, cX: 0, cY: 0, cZ: 0, tX: 0, tZ: 0, y: 0 };
// f: fase do passo ou do gesto. Cada modo diz para onde vai cada articulação
const MODOS = {
  parado: (t) => ({ eZ: -0.05 + 0.07 * S(t * 2.1), dZ: 0.05 - 0.07 * S(t * 2.1), cZ: 0.05 * S(t * 1.3), tZ: 0.025 * S(t * 1.3), y: 0.03 * S(t * 4.2) }),
  atento: (t) => ({ eX: -0.5, dX: -0.5 + 0.06 * S(t * 7), cX: 0.26, cZ: 0.05 * S(t * 1.7), tX: 0.08, y: 0.03 * S(t * 4.2) }),
  anda: (t, f) => ({ pE: 0.8 * S(f), pD: -0.8 * S(f), eX: -0.9 * S(f), dX: 0.9 * S(f), eZ: -0.15, dZ: 0.15, cZ: 0.06 * S(f), tZ: 0.06 * S(f), y: 0.16 * Math.abs(S(f)) }),
  corre: (t, f) => ({ pE: 1.05 * S(f), pD: -1.05 * S(f), eX: -1.2 * S(f), dX: 1.2 * S(f), eZ: -0.3, dZ: 0.3, tX: 0.16, cX: -0.08, cZ: 0.06 * S(f), y: 0.2 * Math.abs(S(f)) }),
  salta: () => ({ eX: -0.6, dX: -0.6, eZ: -1.35, dZ: 1.35, pE: -1.0, pD: 0.55, cX: -0.12, tX: 0.05, e: 'feliz' }),
  festa: (t) => ({ eX: -0.75, dX: -0.75, eZ: -1.32 + 0.26 * S(t * 13), dZ: 1.32 + 0.26 * S(t * 13), pE: 0.22 * S(t * 13), pD: -0.22 * S(t * 13), cZ: 0.12 * S(t * 6.5), e: 'feliz' }),
  triste: (t) => ({ eX: -0.12, dX: -0.12, eZ: 0.10, dZ: -0.10, cX: 0.30, cZ: 0.07 * S(t * 1.6), tX: 0.12, e: 'triste' }),
  segura: (t, f) => ({ dZ: 0.98 + f * 0.05 * S(t * 47), eZ: -0.12, cY: 0.42, cZ: 0.03 * S(t * 2) + f * 0.03 * S(t * 53), tZ: f * 0.02 * S(t * 51), y: f * 0.03 * S(t * 40) }),
  olha: (t) => ({ dX: -0.8, dZ: 1.5, eZ: -0.25, cX: -0.34, cY: 0.2, tX: -0.05, y: 0.04 * S(t * 5), e: 'feliz' }),
  lanca: (t, f) => ({ dX: f < 0.35 ? 1.5 * (f / 0.35) : 1.5 - 3.6 * Math.min(1, (f - 0.35) / 0.3), dZ: 0.1, eZ: -0.3, tX: f < 0.35 ? -0.12 : 0.28, pE: -0.35, pD: 0.35 }),
  corta: (t, f) => ({ dX: -2.6 + 2.0 * Math.min(1, f * 3), eX: -0.7, tX: 0.16, cX: 0.2 }),
  conduz: (t) => ({ eX: -1.25, dX: -1.25 + 0.05 * S(t * 9), eZ: 0.35, dZ: -0.35, pE: -1.35, pD: -1.35, cZ: 0.05 * S(t * 3) }),
  cai: (t) => ({ eX: -0.5, dX: -0.5, eZ: -1.4 + 0.5 * S(t * 24), dZ: 1.4 + 0.5 * S(t * 24 + 1), pE: 0.9 * S(t * 21), pD: -0.9 * S(t * 21), cX: -0.2, e: 'triste' }),
};
const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function mexer(b, t, dt, { modo = 'parado', f = 0, yaw = 0, olhar = null, rapido = 15 } = {}) {
  if (!b.pronto) { b.yaw = yaw; return; } const a = { ...REPOUSO, ...MODOS[modo](t + b.fase, f) }; const k = 1 - Math.exp(-dt * rapido); const j = b.j; if (olhar != null) a.cY = Math.max(-1.15, Math.min(1.15, volta(olhar - yaw)));
  for (const n in REPOUSO) j[n] += (a[n] - j[n]) * k; b.yaw += volta(yaw - b.yaw) * (1 - Math.exp(-dt * 13)); b.raiz.rotation.y = b.yaw;
  b.bracoE.rotation.set(j.eX, 0, j.eZ); b.bracoD.rotation.set(j.dX, 0, j.dZ); b.pernaE.rotation.x = j.pE; b.pernaD.rotation.x = j.pD; b.cabeca.rotation.set(j.cX, j.cY, j.cZ, 'YXZ'); b.cima.rotation.set(j.tX, 0, j.tZ); b.cima.position.y = 1.2 + j.y; cara(b, a.e || 'normal');
}
