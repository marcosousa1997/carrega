// Voz do apresentador: falas gravadas em voz/*.mp3 (Carlos - Radio Narrator, ElevenLabs), encadeadas numa fila
const V = '?v=42'; let lista = null; let a = null; let saida = null; const sons = {}; let fila = []; let toca = null; let ate = 0; let vez = 0;
fetch(`voz/lista.json${V}`).then((r) => r.json()).then((l) => { lista = l; }, () => {});

export const pronta = () => !!lista;
export const ha = (k) => !!lista?.[k];
export const dura = (k) => lista?.[k] || 0;
// avô e avó ficavam iguais sem acento; os outros são grafias do mesmo nome
const IGUAL = { luiz: 'luis', tereza: 'teresa', lourdes: 'lurdes', victor: 'vitor', mama: 'mae', papa: 'pai', thiago: 'tiago', matheus: 'mateus', raphael: 'rafael' };
const slug = (t) => { const x = String(t || '').toLowerCase().normalize('NFC').replace(/avô/g, 'avoh').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''); return IGUAL[x] || x; };
// chama a pessoa pelo nome (o completo ou o primeiro), se foi gravado; senão pela personagem
export const nomeGravado = (nome) => [slug(nome), slug(String(nome || '').trim().split(/\s+/)[0])].map((x) => `n-${x}`).find(ha) || '';
const abre = (b) => new Promise((ok, nao) => { const p = a.decodeAudioData(b, ok, nao); if (p?.catch) p.catch(nao); });
const busca = (k) => (sons[k] ||= fetch(`voz/${k}.mp3${V}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(abre).catch(() => { delete sons[k]; return null; }));
export function prepara(ctx, chaves) { a = ctx; for (const k of chaves) if (ha(k)) busca(k); }
export const fala = () => !!toca && a.currentTime < ate;
export function cala(dur = 0.12) {
  vez += 1; fila = []; if (!toca) return; const t = a.currentTime; toca.g.gain.cancelScheduledValues(t); toca.g.gain.setValueAtTime(toca.g.gain.value, t); toca.g.gain.linearRampToValueAtTime(0, t + dur); for (const f of toca.fs) try { f.stop(t + dur + 0.02); } catch {} toca = null; ate = 0;
}
// chaves: falas seguidas (as que ainda não foram gravadas são saltadas). ja: interrompe o que estiver a ser dito. espera: ms até começar. prazo: ms em que ainda faz sentido dizer
export function diz(ctx, chaves, { ja = false, espera = 0, prazo = 4000 } = {}) {
  a = ctx; const ks = chaves.flat().filter(ha); if (!ks.length || a?.state !== 'running') return false; if (ja) cala(); ks.forEach(busca);
  fila.push({ ks, desde: performance.now() + espera, morre: performance.now() + espera + prazo }); if (fila.length > 4) fila.splice(0, fila.length - 4); anda(); return true;
}
async function anda() {
  if (toca) return; const n = performance.now(); fila = fila.filter((x) => x.morre > n); const x = fila[0]; if (!x) return;
  if (x.desde > n) { const v = vez; setTimeout(() => { if (v === vez) anda(); }, x.desde - n + 5); return; }
  fila.shift(); const v = vez; toca = { fs: [], g: a.createGain() }; const eu = toca; ate = Infinity; const bs = (await Promise.all(x.ks.map(busca))).filter(Boolean); if (v !== vez || toca !== eu) return;
  if (!saida) { saida = a.createGain(); saida.gain.value = 1.15; saida.connect(a.destination); } eu.g.connect(saida); let t = a.currentTime + 0.03;
  for (const b of bs) { const f = a.createBufferSource(); f.buffer = b; f.connect(eu.g); f.start(t); eu.fs.push(f); t += b.duration + 0.07; }
  window.__VOZ?.push([Date.now(), x.ks, +(t - a.currentTime).toFixed(1)]); ate = t; setTimeout(() => { if (toca === eu) { toca = null; ate = 0; for (const k of x.ks) if (/^[rmj]-/.test(k)) delete sons[k]; anda(); } }, (t - a.currentTime) * 1000);
}
