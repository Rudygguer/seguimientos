// Notificaciones (avisos push). El servicio vive en Supabase (proyecto "crochet",
// función "habitos-avisos"). Al servidor solo van: los datos para enviarle avisos a
// este celular, la zona horaria, las horas de recordatorio con el nombre de cada
// hábito, y cuántos faltan hoy con la racha. Lo que marcas sigue en el celular.
import { isDone, isDue, overallStreak } from './logic.js'

const BASE = 'https://pueazivfmzlfmhyqfkij.supabase.co'
const FUNCION = `${BASE}/functions/v1/habitos-avisos`
// Llave pública (publishable) del proyecto: está hecha para ir en la página.
const APIKEY = 'sb_publishable_191dRgcYLSus3Wn800dBUw_BmP8lZZP'
const KEY_STORAGE = 'habitos.avisos.clave.v1'

export const supported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

export const permission = () => (supported() ? Notification.permission : 'unsupported')

/** Clave secreta de este celular (solo su huella se guarda en el servidor). */
function deviceKey() {
  let k = localStorage.getItem(KEY_STORAGE)
  if (!k) {
    const bytes = crypto.getRandomValues(new Uint8Array(32))
    k = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
    localStorage.setItem(KEY_STORAGE, k)
  }
  return k
}

function base64ToBytes(base64) {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
}

async function rpc(name, args) {
  const res = await fetch(`${BASE}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: APIKEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
  if (!res.ok) throw new Error(`No se pudo guardar (${res.status})`)
}

async function registration() {
  if (!supported()) throw new Error('Este navegador no permite notificaciones.')
  const reg = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, no) => setTimeout(() => no(new Error('Abre la app instalada para activar los avisos.')), 8000)),
  ])
  return reg
}

/** Pide permiso y suscribe este celular. Devuelve true si quedó activado. */
export async function enableNotifications() {
  if (!supported()) throw new Error('Este navegador no permite notificaciones.')
  const result = await Notification.requestPermission()
  if (result !== 'granted') throw new Error('No diste permiso para las notificaciones.')
  const reg = await registration()
  let sub = await reg.pushManager.getSubscription()
  if (!sub) {
    const res = await fetch(`${FUNCION}?accion=clave`)
    if (!res.ok) throw new Error('El servicio de avisos no responde. Intenta más tarde.')
    const { publica } = await res.json()
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64ToBytes(publica) })
  }
  return true
}

export async function disableNotifications() {
  try {
    const reg = await registration()
    const sub = await reg.pushManager.getSubscription()
    if (sub) await sub.unsubscribe()
  } finally {
    await rpc('habitos_borrar', { p_clave: deviceKey() })
  }
}

/** Lo que el servidor necesita saber para enviar los avisos de hoy. */
export function buildPayload({ habits, log, settings }, today) {
  const due = habits.filter((h) => isDue(h, today))
  const pending = due.filter((h) => !isDone(log, h, today))
  return {
    zona: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Bogota',
    recordatorios: habits
      .filter((h) => h.reminder)
      .map((h) => ({ id: h.id, nombre: h.name, hora: h.reminder, dias: h.days, meta: h.target || 1 })),
    hora_resumen: settings.summaryTime || null,
    hora_racha: settings.streakTime || null,
    estado: {
      fecha: today,
      tocan: due.length,
      faltan: pending.length,
      pendientes: pending.map((h) => h.id),
      racha: overallStreak(habits, log, today),
    },
  }
}

/** Envía al servidor el estado actual. Sin suscripción (permiso quitado) no hace nada. */
export async function syncNotifications(data, today) {
  const reg = await registration()
  const sub = await reg.pushManager.getSubscription()
  if (!sub) return false
  await rpc('habitos_guardar', { p_clave: deviceKey(), p_datos: { ...buildPayload(data, today), suscripcion: sub.toJSON() } })
  return true
}

export async function sendTest() {
  const res = await fetch(FUNCION, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accion: 'prueba', clave: deviceKey() }),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || !body.ok) throw new Error('No se pudo enviar el aviso de prueba.')
}
