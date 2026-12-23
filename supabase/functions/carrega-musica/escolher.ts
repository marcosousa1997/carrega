// Escolhe, entre os resultados do Deezer, a faixa que é mesmo a música pedida.
export type Faixa = { title: string; preview?: string; artist?: { name?: string } };

export const limpa = (s: string) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[([].*?[)\]]/g, ' ').replace(/\s-\s.*$/, ' ').replace(/\b(feat|ft)\b.*$/, ' ')
  .replace(/['’`.]/g, '').replace(/&/g, ' e ').replace(/[^a-z0-9]+/g, ' ').trim();

const FALSAS = /karaok|tribut|cover|made famous|originally|instrumental|in the style|playback/i;
const VERSAO = /live|ao vivo|remix|acoustic|acustic|sped up|slowed|medley|en vivo/i;

// parte das palavras pedidas que aparecem no que foi encontrado
const parte = (quero: string, tenho: string) => {
  const q = quero.split(' ').filter(Boolean); const t = new Set(tenho.split(' '));
  return q.length ? q.filter((p) => t.has(p)).length / q.length : 0;
};

export function escolher(faixas: Faixa[], titulo: string, artista: string): Faixa | null {
  const tq = limpa(titulo); const aq = limpa(artista);
  let melhor: Faixa | null = null; let nota = 0;
  for (const f of faixas) {
    if (!f?.preview) continue;
    const tudo = `${f.title} ${f.artist?.name || ''}`;
    if (FALSAS.test(tudo) && !FALSAS.test(titulo)) continue;
    const t = limpa(f.title); const a = limpa(f.artist?.name || '');
    if (!t || !a) continue;
    if (parte(aq, a) < 0.6 && parte(a, aq) < 1) continue;
    if (parte(tq, t) < 0.75 && parte(t, tq) < 1) continue;
    if (parte(tq, t) < 0.5) continue;
    let n = 1 + parte(tq, t) + parte(t, tq);
    if (t === tq) n += 1;
    if (VERSAO.test(f.title) && !VERSAO.test(titulo)) n -= 1.2;
    if (n > nota) { nota = n; melhor = f; }
  }
  return melhor;
}
