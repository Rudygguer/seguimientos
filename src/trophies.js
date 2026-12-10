// Imágenes para la galería de trofeos.
//
// Se buscan en toda la web con Brave Search (sin filtro) a través de la función de Supabase
// "habitos-imagenes". Si esa función aún no tiene su clave, se usa Openverse (imágenes con
// licencia libre) también sin filtro. Solo se envía la palabra del tema.
import { deleteImage, putImage } from './imagestore.js'

const FUNCION = 'https://pueazivfmzlfmhyqfkij.supabase.co/functions/v1/habitos-imagenes'
const APIKEY = 'sb_publishable_191dRgcYLSus3Wn800dBUw_BmP8lZZP'

// Para los temas de la lista se busca en español y en inglés y se mezclan los resultados.
export const THEMES = [
  { id: 'gatos', label: 'Gatos', query: 'cats' },
  { id: 'perros', label: 'Perros', query: 'dogs puppies' },
  { id: 'paisajes', label: 'Paisajes', query: 'landscape' },
  { id: 'espacio', label: 'Espacio', query: 'nebula galaxy' },
  { id: 'autos', label: 'Autos', query: 'sports car' },
  { id: 'flores', label: 'Flores', query: 'flowers' },
  { id: 'animales', label: 'Animales', query: 'wildlife' },
  { id: 'playa', label: 'Playa', query: 'beach' },
  { id: 'montanas', label: 'Montañas', query: 'mountains' },
  { id: 'postres', label: 'Postres', query: 'dessert' },
]

export const DEFAULT_THEME = THEMES[0]

/** Tema a partir de una palabra escrita por el usuario. */
export function customTheme(word) {
  const w = word.trim()
  const known = THEMES.find((t) => t.label.toLowerCase() === w.toLowerCase())
  return known || { id: 'propio', label: w.charAt(0).toUpperCase() + w.slice(1), query: w }
}

/** Palabras que se buscan para un tema. */
export function queriesFor(theme) {
  const qs = [theme.label, theme.query].map((q) => (q || '').trim()).filter(Boolean)
  return [...new Set(qs.map((q) => q.toLowerCase()))]
}

export function licenseLabel(license, version) {
  if (!license) return ''
  if (license === 'cc0') return 'CC0'
  if (license === 'pdm') return 'Dominio público'
  return `CC ${license.toUpperCase()}${version ? ` ${version}` : ''}`
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

async function callFunction(body) {
  return fetch(FUNCION, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: APIKEY },
    body: JSON.stringify(body),
  })
}

/** Respaldo: Openverse, sin filtro de contenido. Reintenta porque a veces falla. */
async function searchOpenverse(query, page) {
  const params = new URLSearchParams({ q: query, page_size: '30', page: String(page), mature: 'true' })
  for (let intento = 0; intento < 3; intento++) {
    try {
      const res = await fetch(`https://api.openverse.org/v1/images/?${params}`)
      if (res.ok) {
        return ((await res.json()).results || [])
          .filter((r) => r.thumbnail)
          .map((r) => ({
            id: r.id,
            thumb: r.thumbnail,
            full: r.url,
            title: r.title || '',
            source: r.source || hostOf(r.foreign_landing_url),
            landing: r.foreign_landing_url || r.url,
            creator: r.creator || '',
            license: licenseLabel(r.license, r.license_version),
          }))
      }
      if (res.status === 400 || res.status === 404) return []
    } catch {
      // sin conexión o el buscador no respondió: se reintenta
    }
    await wait(800 * (intento + 1))
  }
  throw new Error('El buscador de imágenes no responde. Revisa tu conexión e inténtalo en un momento.')
}

/**
 * Busca imágenes de un tema. Devuelve { source, items, more } donde `more(page)` trae más
 * resultados (solo hace falta con el buscador de respaldo).
 */
export async function searchImages(theme) {
  const consultas = queriesFor(theme)
  try {
    const res = await callFunction({ accion: 'buscar', consultas })
    const body = await res.json().catch(() => ({}))
    if (res.status === 429) throw new Error(body.mensaje || 'Llegaste al límite de búsquedas de hoy.')
    if (res.ok && body.fuente === 'brave') {
      return { source: 'web', items: body.resultados || [], more: null }
    }
  } catch (e) {
    if (e.message?.startsWith('Llegaste')) throw e
    // la función no respondió: se usa el respaldo
  }
  const query = theme.query || theme.label
  const items = await searchOpenverse(query, 1)
  return { source: 'openverse', items, more: (page) => searchOpenverse(query, page) }
}

/** Reduce la imagen para que ocupe poco en el celular. */
async function shrink(blob, max = 1280) {
  try {
    const bmp = await createImageBitmap(blob)
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bmp.width * scale)
    canvas.height = Math.round(bmp.height * scale)
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
    bmp.close?.()
    const out = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
    return out || blob
  } catch {
    return blob
  }
}

async function download(url) {
  if (!url) return null
  // Primero directo (si el sitio lo permite) y si no, a través de la función.
  try {
    const res = await fetch(url, { referrerPolicy: 'no-referrer' })
    const blob = res.ok ? await res.blob() : null
    if (blob?.type.startsWith('image/')) return blob
  } catch {
    // el sitio no deja descargar desde el navegador
  }
  try {
    const res = await callFunction({ accion: 'descargar', url })
    const blob = res.ok ? await res.blob() : null
    if (blob?.type.startsWith('image/')) return blob
  } catch {
    // tampoco a través de la función
  }
  return null
}

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`)

/**
 * Prepara una imagen elegida para guardarla en la galería: guarda una copia en el celular
 * (la grande si se puede, si no la pequeña). Devuelve el trofeo para guardar en el store.
 */
export async function keepImage(item, theme) {
  const id = newId()
  const blob = (await download(item.full)) || (await download(item.thumb))
  let local = false
  if (blob) {
    try {
      await putImage(id, await shrink(blob))
      local = true
    } catch {
      // sin espacio o el navegador no deja guardar: se queda el enlace
    }
  }
  return {
    id,
    ref: item.id,
    thumb: item.thumb,
    full: item.full,
    title: item.title || '',
    source: item.source || hostOf(item.landing),
    landing: item.landing || item.full,
    creator: item.creator || '',
    license: item.license || '',
    theme: theme.label,
    local,
  }
}

export async function forgetImage(trophy) {
  if (trophy.local) await deleteImage(trophy.id).catch(() => {})
}

/** Agrupa los trofeos por tema, del álbum más reciente al más viejo. */
export function albums(trophies) {
  const map = new Map()
  for (const t of [...trophies].reverse()) {
    const name = t.theme || 'Sin tema'
    if (!map.has(name)) map.set(name, [])
    map.get(name).push(t)
  }
  return [...map.entries()].map(([name, items]) => ({ name, items }))
}
