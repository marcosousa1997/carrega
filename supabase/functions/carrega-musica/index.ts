// Carrega! · devolve ao ecrã principal o excerto de 30 s do Deezer para a música da pergunta atual.
// Só o anfitrião recebe resposta (cr_extra verifica-o), para os telemóveis não poderem espreitar a música.
// Só toca um excerto cujo título e artista batam certo; se não houver, a música fica marcada e o jogo passa à próxima.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { escolher, type Faixa } from './escolher.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const resposta = (corpo: unknown, estado = 200) =>
  new Response(JSON.stringify(corpo), { status: estado, headers: { ...CORS, 'Content-Type': 'application/json' } });

// null quando o Deezer não respondeu como deve ser (não quer dizer que a música não exista)
async function procurar(q: string): Promise<Faixa[] | null> {
  try {
    const r = await fetch('https://api.deezer.com/search?limit=25&q=' + encodeURIComponent(q), { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j?.data) ? j.data : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const { code } = await req.json();
    const auth = req.headers.get('Authorization') || '';
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: auth } },
    });
    const { data: extra, error } = await sb.rpc('cr_extra', { p_code: String(code || '') });
    if (error || !extra?.titulo) return resposta({ erro: 'sem música' }, 404);
    const a = await procurar(`artist:"${extra.artista}" track:"${extra.titulo}"`);
    let t = escolher(a || [], extra.titulo, extra.artista);
    let b: Faixa[] | null = [];
    if (!t) { b = await procurar(`${extra.artista} ${extra.titulo}`); t = escolher(b || [], extra.titulo, extra.artista); }
    if (!t) {
      if (a && b) {
        const dono = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
        await dono.rpc('cr_musica_falhou', { p_code: String(code) });
      }
      return resposta({ erro: 'não encontrada' }, 404);
    }
    return resposta({ preview: t.preview, titulo: t.title, artista: t.artist?.name });
  } catch (e) {
    return resposta({ erro: String(e) }, 500);
  }
});
