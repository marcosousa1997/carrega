// Palco dos minijogos no ecrã principal: escolhe 3D ou versão simples, corre as regras, mostra pontos e fala com os telemóveis.
import { J, comecar, avanca, toque } from './regras.js?v=40';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// o: { agora, som, cabDe, diz(id, painel), acabou(resultado), modo: '3d' | '2d', forte, lento() }
export function criarPalco(o) {
  J.som = o.som; J.cabDe = o.cabDe; J.relogio = () => o.agora() / 1000;
  const el = document.createElement('div'); el.id = 'mj-palco'; el.hidden = true;
  el.innerHTML = '<div class="mj-c"></div><div class="mj-hud"><div class="mj-topo"><div class="mj-placar"></div><div class="mj-tempo"></div></div><div class="mj-pavio" hidden><i></i><b></b></div><div class="mj-msg"></div></div><div class="mj-intro"></div><div class="mj-ja"></div>';
  document.body.appendChild(el); const $ = (s) => el.querySelector(s); const lado = $('.mj-c');
  let cena = null; let modo = o.modo; let vivo = false; let mj = ''; let fase = ''; let t0 = 0; let antes = 0; let ditos = {}; let hud = {}; let quadros = []; let ritmo = 0; let jaT = 0;

  async function preparar() {
    if (cena) return; const cv = document.createElement('canvas');
    try { if (modo !== '3d') throw new Error('2d'); const m = await import('./cena3d.js?v=40'); cena = m.criar3D(cv, o.forte, o.degrau); }
    catch (e) { if (modo === '3d') console.warn('Sem 3D:', e); modo = '2d'; const n = document.createElement('canvas'); const m = await import('./cena2d.js?v=40'); cena = m.criar2D(n); lado.replaceChildren(n); el.dataset.modo = '2d'; medir(); return; }
    lado.replaceChildren(cv); el.dataset.modo = '3d'; medir();
  }
  let aPreparar = null; const pronto = () => (aPreparar ||= preparar());
  async function passaA2D() { modo = '2d'; const velha = cena; cena = null; try { velha?.larga(); } catch {} aPreparar = null; await pronto(); if (vivo) { demo(fase === 'demo'); cena.abre(mj); } }
  function medir() { if (!cena) return; if (cena.modo === '3d') cena.medida(innerWidth, innerHeight); else cena.medida(Math.min(innerWidth, innerHeight * 16 / 9) * Math.min(2, devicePixelRatio || 1)); }
  addEventListener('resize', medir);

  const mostra = (s, txt, cls) => { const k = `${txt}|${cls || ''}`; if (hud[s] === k) return; hud[s] = k; const e = $(s); e.innerHTML = txt; if (cls != null) e.className = `${s.slice(1)} ${cls}`; if (s === '.mj-msg' && txt) { e.classList.remove('bate'); void e.offsetWidth; e.classList.add('bate'); } };
  const demo = (s) => { el.classList.toggle('demo', s); cena?.afasta(s); };
  function pintaHud() {
    const h = J.jogo.hud(); const n = J.gente.length;
    mostra('.mj-placar', J.gente.map((p, i) => `<div class="mj-ficha${p.fora ? ' fora' : ''}" style="--cor:${esc(p.cor)}"><img src="img/cab-${o.cabDe(p.cor) || 'azul'}-cara.webp" alt=""><span class="n">${esc(p.nome)}</span><b>${esc(h.v[i])}</b></div>`).join(''), n > 5 ? `muitos${n > 6 ? ' cheio' : ''}` : '');
    mostra('.mj-tempo', fase === 'demo' ? 'Exemplo' : esc(h.t), fase === 'demo' ? 'demo' : ''); mostra('.mj-msg', h.msg && fase !== 'demo' ? `<span>${esc(h.msg)}</span>` : '', h.cor || '');
    const pv = $('.mj-pavio'); if (!!h.pavio === pv.hidden) pv.hidden = !h.pavio; if (h.pavio) { pv.style.setProperty('--f', h.pavio.f.toFixed(4)); pv.style.setProperty('--v', h.pavio.verm); pv.classList.toggle('arde', h.pavio.arde); }
  }
  function fala() { const hv = J.jogo.hud().v; J.gente.forEach((p, i) => { const x = J.jogo.fim() ? { m: 'Acabou!', s: 'Vamos ver os pontos…' } : { ...J.jogo.painel(p), v: hv[i] }; const k = JSON.stringify(x); const d = ditos[p.id]; if (d && d.k === k && performance.now() - d.t < 2500) return; ditos[p.id] = { k, t: performance.now() }; o.diz(p.id, x); }); }

  // Ecrã lento? Baixa a nitidez um degrau de cada vez e só depois passa à versão simples.
  // Se chegar ao fundo sem ganhar nada, o travão não é o desenho: volta à nitidez com que começou e fica por aí.
  let topo = null; let firme = false;
  function medeRitmo() {
    const m = [...quadros].sort((a, b) => a - b)[quadros.length >> 1]; if (quadros.length < 45 && m < 0.05) return false; // a meio só decide se for mesmo lento
    quadros = []; ritmo = Math.round(1 / m); if (m <= 0.036 || o.fixo) { topo = null; return false; }
    if (cena.modo !== '3d') { cena.menos(); return false; }
    const n = cena.nivel; if (!firme && cena.menos()) { topo ||= { m, n }; o.baixou?.(cena.nivel); return false; }
    if (m > 0.055) { o.baixou?.(4); passaA2D(); return true; }
    if (topo && m > topo.m * 0.85) { cena.vai(topo.n); o.baixou?.(topo.n); firme = true; } topo = null; return false;
  }

  let pedido = 0;
  function quadro(ms) {
    if (!vivo) return; pedido = requestAnimationFrame(quadro); const real = Math.min(1, (ms - antes) / 1000 || 0); antes = ms; if (!cena) return;
    if (cena.morto) { passaA2D(); return; }
    if (real < 0.9) { quadros.push(real); if (quadros.length === 20 || quadros.length >= 45) { if (medeRitmo()) return; } }
    if (fase === 'jogo' || fase === 'demo') { avanca(real); if (J.jogo.fim()) { if (fase === 'demo') { comecar(mj, J.gente, true); cena.abre(mj); } else { fase = 'fim'; pintaHud(); fala(); const r = J.jogo.resultado().map((x) => { const p = J.gente.find((q) => q.id === x.id); return p.fora ? { id: x.id, d: 'foi à bifana' } : { ...x, v: Number.isFinite(x.v) ? x.v : 0 }; }); setTimeout(() => o.acabou(r), 700); } } }
    if (jaT > 0) { jaT -= real; if (jaT <= 0) mostra('.mj-ja', ''); } pintaHud(); if (fase === 'jogo') fala();
    try { cena.quadro(mj, (ms - t0) / 1000, Math.min(0.05, real)); } catch (e) { console.warn(e); if (cena.modo === '3d') passaA2D(); }
  }
  function liga() { if (vivo) return; vivo = true; el.hidden = false; t0 = antes = performance.now(); quadros = []; medir(); pedido = requestAnimationFrame(quadro); }

  return {
    get modo() { return modo; }, get fase() { return fase; }, get ritmo() { return ritmo; }, get nivel() { return cena?.nivel; }, get mj() { return mj; }, get cena() { return cena; },
    preparar: pronto,
    // na sala de espera: vai buscando os bonecos de quem entrou
    aquece(cores) { pronto().then(() => cena?.aquece?.(cores)); },
    // Apresentação: o jogo corre sozinho por trás da regra
    async demo(id, gente, texto) { mj = id; fase = 'demo'; hud = {}; ditos = {}; comecar(id, gente, true); mostra('.mj-intro', `<div class="mj-cartaz"><span class="rotulo">Barraca da feira</span><h2>${esc(texto.nome)}</h2><p>${esc(texto.regra)}</p><p class="gesto">${esc(texto.gesto)}</p></div><div class="mj-num" id="mj-conta"></div>`); await pronto(); if (mj !== id || fase !== 'demo') return; demo(true); cena.abre(id); liga(); },
    async jogar(id, gente) { mj = id; fase = 'jogo'; hud = {}; ditos = {}; mostra('.mj-intro', ''); comecar(id, gente, false); await pronto(); if (mj !== id || fase !== 'jogo') return; comecar(id, gente, false); demo(false); cena.abre(id); liga(); mostra('.mj-ja', '<b>Já!</b>'); jaT = 0.9; },
    conta(n) { const e = $('#mj-conta'); if (e && e.textContent !== String(n)) { e.textContent = n; e.classList.remove('bate'); void e.offsetWidth; e.classList.add('bate'); } },
    toque(id, ev) { if (fase === 'jogo') toque(id, ev.k, ev.v, (o.agora() - ev.t) / 1000); },
    ausentes(ids) { for (const p of J.gente) p.fora = ids.includes(p.id); },
    repete(id) { delete ditos[id]; },
    fecha() { if (!vivo && el.hidden) return; vivo = false; fase = ''; cancelAnimationFrame(pedido); el.hidden = true; mj = ''; try { cena?.larga(); } catch {} },
  };
}
