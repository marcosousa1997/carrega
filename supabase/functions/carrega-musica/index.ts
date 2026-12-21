// Carrega! · devolve ao ecrã principal o excerto de 30 s do Deezer para a música da pergunta atual.
// Só o anfitrião recebe resposta (cr_extra verifica-o), para os telemóveis não poderem espreitar a música.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const resposta = (corpo: unknown, estado = 200) =>
  new Response(JSON.stringify(corpo), { status: estado, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function procurar(q: string) {
  const r = await fetch('https://api.deezer.com/search?limit=10&q=' + encodeURIComponent(q));
  if (!r.ok) return null;
  const j = await r.json();
  return (j?.data || []).find((x: { preview?: string }) => x.preview) || null;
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
    const t = await procurar(`artist:"${extra.artista}" track:"${extra.titulo}"`) || await procurar(`${extra.artista} ${extra.titulo}`);
    if (!t) return resposta({ erro: 'não encontrada' }, 404);
    return resposta({ preview: t.preview, titulo: t.title, artista: t.artist?.name });
  } catch (e) {
    return resposta({ erro: String(e) }, 500);
  }
});
