// Buscador de imágenes de la app de hábitos (Supabase Edge Function "habitos-imagenes").
//
// - POST { accion: 'buscar', consultas: ['gatos', 'cats'] }
//     → { fuente: 'brave', resultados: [...] } buscando en toda la web con Brave Search,
//       sin filtro de contenido. Si falta la clave BRAVE_API_KEY → { fuente: 'ninguna' }
//       y la app usa su buscador de respaldo.
// - POST { accion: 'descargar', url } → la imagen, para guardar una copia en el celular
//   (muchos sitios no dejan que el navegador la descargue directo).
//
// Hay un tope diario de búsquedas y descargas para que nadie gaste los créditos de Brave.
import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const MAX_BUSQUEDAS_DIA = 60
const MAX_DESCARGAS_DIA = 300
const MAX_BYTES = 8 * 1024 * 1024

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

/** Suma `n` al contador del día y dice si todavía está dentro del tope. */
async function dentroDelTope(tipo: string, n: number, tope: number) {
  const clave = `${tipo}:${new Date().toISOString().slice(0, 10)}`
  const { data } = await db.from('habitos_config').select('valor').eq('clave', clave).maybeSingle()
  const usado = Number(data?.valor ?? 0)
  if (usado + n > tope) return false
  await db.from('habitos_config').upsert({ clave, valor: String(usado + n) })
  return true
}

type Resultado = { id: string; thumb: string; full: string; title: string; source: string; landing: string }

async function buscarBrave(q: string, key: string): Promise<Resultado[]> {
  const params = new URLSearchParams({ q, count: '100', safesearch: 'off', spellcheck: '0' })
  const res = await fetch(`https://api.search.brave.com/res/v1/images/search?${params}`, {
    headers: { Accept: 'application/json', 'X-Subscription-Token': key },
  })
  if (!res.ok) throw new Error(`brave ${res.status}`)
  const body = await res.json()
  return (body.results ?? [])
    .filter((r: any) => r?.thumbnail?.src)
    .map((r: any) => ({
      id: r.properties?.url || r.thumbnail.src,
      thumb: r.thumbnail.src,
      full: r.properties?.url || r.thumbnail.src,
      title: r.title || '',
      source: r.source || (r.url ? new URL(r.url).hostname : ''),
      landing: r.url || '',
    }))
}

/** Mezcla los resultados de cada consulta (uno de cada una) sin repetir. */
function intercalar(listas: Resultado[][]) {
  const vistos = new Set<string>()
  const out: Resultado[] = []
  const largo = Math.max(0, ...listas.map((l) => l.length))
  for (let i = 0; i < largo; i++) {
    for (const l of listas) {
      const r = l[i]
      if (r && !vistos.has(r.id)) {
        vistos.add(r.id)
        out.push(r)
      }
    }
  }
  return out
}

async function buscar(consultas: unknown) {
  const key = Deno.env.get('BRAVE_API_KEY')
  if (!key) return json({ fuente: 'ninguna' })
  const qs = [...new Set((Array.isArray(consultas) ? consultas : []).map((q) => String(q).trim().slice(0, 80)))]
    .filter(Boolean)
    .slice(0, 2)
  if (!qs.length) return json({ error: 'falta el tema' }, 400)
  if (!(await dentroDelTope('busquedas', qs.length, MAX_BUSQUEDAS_DIA))) {
    return json({ error: 'tope', mensaje: 'Llegaste al límite de búsquedas de hoy. Mañana puedes seguir.' }, 429)
  }
  const listas = await Promise.all(qs.map((q) => buscarBrave(q, key).catch(() => [] as Resultado[])))
  return json({ fuente: 'brave', resultados: intercalar(listas) })
}

function urlPermitida(texto: unknown) {
  try {
    const u = new URL(String(texto))
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
    const h = u.hostname
    if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || /^[\d.]+$/.test(h) || h.includes(':')) {
      return null
    }
    return u
  } catch {
    return null
  }
}

async function descargar(url: unknown) {
  const u = urlPermitida(url)
  if (!u) return json({ error: 'dirección no válida' }, 400)
  if (!(await dentroDelTope('descargas', 1, MAX_DESCARGAS_DIA))) return json({ error: 'tope' }, 429)
  const res = await fetch(u, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36', Accept: 'image/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(12000),
  }).catch(() => null)
  const tipo = res?.headers.get('content-type') ?? ''
  if (!res || !res.ok || !tipo.startsWith('image/')) return json({ error: 'no se pudo descargar' }, 502)
  const largo = Number(res.headers.get('content-length') ?? 0)
  if (largo > MAX_BYTES) return json({ error: 'imagen muy grande' }, 413)
  const bytes = new Uint8Array(await res.arrayBuffer())
  if (bytes.length > MAX_BYTES) return json({ error: 'imagen muy grande' }, 413)
  return new Response(bytes, { headers: { ...CORS, 'Content-Type': tipo, 'Cache-Control': 'no-store' } })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'método no permitido' }, 405)
  try {
    const body = await req.json().catch(() => ({}))
    if (body.accion === 'buscar') return await buscar(body.consultas)
    if (body.accion === 'descargar') return await descargar(body.url)
    return json({ error: 'acción desconocida' }, 400)
  } catch (e) {
    console.error(e)
    return json({ error: 'error interno' }, 500)
  }
})
