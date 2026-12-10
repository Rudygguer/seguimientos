// Servicio de avisos de la app de hábitos (Supabase Edge Function "habitos-avisos").
//
// - GET  ?accion=clave            → llave pública para que el celular se suscriba.
// - POST { accion: 'prueba', clave } → envía un aviso de prueba a ese celular.
// - POST { accion: 'enviar' } + cabecera x-cron → lo llama pg_cron cada 5 minutos y
//   envía los recordatorios, el resumen de la noche y el aviso de racha que toquen.
//
// Las llaves VAPID se crean solas la primera vez y se guardan en habitos_config.
import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}
const APP_URL = 'https://rudygguer.github.io/seguimientos/'
const VENTANA = 20 // minutos de margen para enviar un aviso después de su hora

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

async function config(clave: string): Promise<string | null> {
  const { data } = await db.from('habitos_config').select('valor').eq('clave', clave).maybeSingle()
  return data?.valor ?? null
}

async function prepararVapid(): Promise<string> {
  let publica = await config('vapid_publica')
  let privada = await config('vapid_privada')
  if (!publica || !privada) {
    const k = webpush.generateVAPIDKeys()
    const { error } = await db.from('habitos_config').insert([
      { clave: 'vapid_publica', valor: k.publicKey },
      { clave: 'vapid_privada', valor: k.privateKey },
    ])
    if (error) {
      // Otra llamada las creó al mismo tiempo: usar esas.
      publica = await config('vapid_publica')
      privada = await config('vapid_privada')
    } else {
      publica = k.publicKey
      privada = k.privateKey
    }
  }
  webpush.setVapidDetails(APP_URL, publica!, privada!)
  return publica!
}

async function sha256(texto: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const DIAS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Fecha, minuto del día y día de la semana (0 = lunes) en la zona horaria del celular. */
function horaLocal(zona: string, ahora: Date) {
  let partes: Record<string, string>
  try {
    partes = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', {
        timeZone: zona,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short',
        hourCycle: 'h23',
      })
        .formatToParts(ahora)
        .map((p) => [p.type, p.value]),
    )
  } catch {
    return horaLocal('America/Bogota', ahora)
  }
  const fecha = `${partes.year}-${partes.month}-${partes.day}`
  const d = new Date(`${fecha}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() - 1)
  return {
    fecha,
    ayer: d.toISOString().slice(0, 10),
    minutos: Number(partes.hour) * 60 + Number(partes.minute),
    dia: DIAS.indexOf(partes.weekday),
  }
}

type Fila = {
  id: string
  suscripcion: { endpoint: string; keys: { p256dh: string; auth: string } }
  zona: string
  recordatorios: { id: string; nombre: string; hora: string; dias: number[]; meta?: number }[]
  hora_resumen: string | null
  hora_racha: string | null
  estado: { fecha?: string; tocan?: number; faltan?: number; pendientes?: string[]; racha?: number }
  enviados: Record<string, string[]>
}

/** Envía un aviso. Devuelve false si el celular ya no acepta avisos (y lo borra). */
async function enviarA(fila: Pick<Fila, 'id' | 'suscripcion'>, aviso: { title: string; body: string; tag: string }) {
  try {
    await webpush.sendNotification(fila.suscripcion, JSON.stringify({ ...aviso, url: APP_URL }), {
      TTL: 3600,
      urgency: 'high',
    })
    return true
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode
    if (code === 404 || code === 410) await db.from('habitos_avisos').delete().eq('id', fila.id)
    console.error('push', code, (e as Error).message)
    return false
  }
}

function avisosQueTocan(fila: Fila, ahora: Date) {
  const L = horaLocal(fila.zona, ahora)
  const ya = new Set(fila.enviados?.[L.fecha] ?? [])
  const estado = fila.estado ?? {}
  const deHoy = estado.fecha === L.fecha
  const enHora = (hora: string | null) => {
    if (!hora || !/^\d{2}:\d{2}$/.test(hora)) return false
    const [h, m] = hora.split(':').map(Number)
    const t = h * 60 + m
    return L.minutos >= t && L.minutos < t + VENTANA
  }
  const avisos: { title: string; body: string; tag: string }[] = []
  const marcar: string[] = []

  for (const r of fila.recordatorios ?? []) {
    const tag = `r:${r.id}`
    if (ya.has(tag) || !r.dias?.includes(L.dia) || !enHora(r.hora)) continue
    marcar.push(tag)
    if (deHoy && !(estado.pendientes ?? []).includes(r.id)) continue // ya lo hizo
    avisos.push({
      title: `Hora de: ${r.nombre}`,
      body: r.meta && r.meta > 1 ? `Tu meta de hoy: ${r.meta} veces.` : 'Cuando lo hagas, márcalo en la app.',
      tag,
    })
  }

  if (!ya.has('resumen') && enHora(fila.hora_resumen)) {
    marcar.push('resumen')
    if (!deHoy) {
      avisos.push({ title: '¿Ya marcaste tus hábitos?', body: 'Abre la app y revisa cómo va tu día.', tag: 'resumen' })
    } else if ((estado.faltan ?? 0) > 0) {
      const n = estado.faltan!
      avisos.push({
        title: `Te ${n === 1 ? 'falta' : 'faltan'} ${n} para cerrar el día`,
        body: 'Todavía estás a tiempo. ¡Tú puedes!',
        tag: 'resumen',
      })
    }
  }

  if (!ya.has('racha') && enHora(fila.hora_racha)) {
    marcar.push('racha')
    const racha = estado.racha ?? 0
    const vigente = deHoy || estado.fecha === L.ayer
    const completo = deHoy && ((estado.tocan ?? 0) === 0 || (estado.faltan ?? 0) === 0)
    if (vigente && racha >= 2 && !completo) {
      avisos.push({
        title: `Llevas ${racha} días seguidos`,
        body: 'Completa tus hábitos de hoy para no perder tu racha.',
        tag: 'racha',
      })
    }
  }

  return { fecha: L.fecha, avisos, marcar, ya: [...ya] }
}

async function enviarPendientes() {
  const ahora = new Date()
  const { data, error } = await db.from('habitos_avisos').select('*').limit(1000)
  if (error) throw error
  let enviados = 0
  for (const fila of (data ?? []) as Fila[]) {
    const { fecha, avisos, marcar, ya } = avisosQueTocan(fila, ahora)
    if (!marcar.length) continue
    for (const aviso of avisos) if (await enviarA(fila, aviso)) enviados++
    await db
      .from('habitos_avisos')
      .update({ enviados: { [fecha]: [...ya, ...marcar] } })
      .eq('id', fila.id)
  }
  return enviados
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  try {
    const publica = await prepararVapid()
    const url = new URL(req.url)
    if (req.method === 'GET' && url.searchParams.get('accion') === 'clave') return json({ publica })

    const body = await req.json().catch(() => ({}))
    if (body.accion === 'prueba') {
      if (typeof body.clave !== 'string' || body.clave.length < 32) return json({ error: 'clave' }, 400)
      const { data } = await db
        .from('habitos_avisos')
        .select('id, suscripcion')
        .eq('clave_hash', await sha256(body.clave))
        .maybeSingle()
      if (!data) return json({ error: 'no registrado' }, 404)
      const ok = await enviarA(data, {
        title: '¡Avisos activados!',
        body: 'Así te llegarán los recordatorios de tus hábitos.',
        tag: 'prueba',
      })
      return json({ ok })
    }

    if (body.accion === 'enviar') {
      const secreto = await config('cron')
      if (!secreto || req.headers.get('x-cron') !== secreto) return json({ error: 'no autorizado' }, 401)
      return json({ enviados: await enviarPendientes() })
    }

    return json({ error: 'acción desconocida' }, 400)
  } catch (e) {
    console.error(e)
    return json({ error: 'error interno' }, 500)
  }
})
