// Imágenes de trofeo: se buscan en Openverse (imágenes con licencia libre, sin cuenta).
// Solo se envía la palabra del tema elegido.

export const THEMES = [
  { id: 'gatos', label: 'Gatos', query: 'cat' },
  { id: 'perros', label: 'Perros', query: 'dog puppy' },
  { id: 'paisajes', label: 'Paisajes', query: 'landscape' },
  { id: 'espacio', label: 'Espacio', query: 'nebula galaxy' },
  { id: 'autos', label: 'Autos', query: 'sports car' },
  { id: 'flores', label: 'Flores', query: 'flower' },
  { id: 'animales', label: 'Animales', query: 'wildlife' },
  { id: 'playa', label: 'Playa', query: 'beach' },
  { id: 'montanas', label: 'Montañas', query: 'mountain' },
  { id: 'postres', label: 'Postres', query: 'dessert' },
]

export const DEFAULT_THEME = { id: 'gatos', label: 'Gatos', query: 'cat' }

export function licenseLabel(license, version) {
  if (!license) return ''
  if (license === 'cc0') return 'CC0'
  if (license === 'pdm') return 'Dominio público'
  return `CC ${license.toUpperCase()}${version ? ` ${version}` : ''}`
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/** Busca imágenes. El buscador a veces tarda o falla: reintenta hasta 3 veces. */
async function search(query, page) {
  const params = new URLSearchParams({ q: query, page_size: '20', page: String(page), mature: 'false' })
  for (let intento = 0; intento < 3; intento++) {
    try {
      const res = await fetch(`https://api.openverse.org/v1/images/?${params}`)
      if (res.ok) return (await res.json()).results || []
      if (res.status === 404 || res.status === 400) return [] // página fuera de rango
    } catch {
      // sin conexión o el buscador no respondió: se reintenta
    }
    await wait(800 * (intento + 1))
  }
  throw new Error('El buscador de imágenes no responde. Revisa tu conexión e inténtalo en un momento.')
}

/** Una imagen al azar del tema que no esté ya en la galería. */
export async function findTrophyImage(theme, ownedIds = []) {
  const owned = new Set(ownedIds)
  const pages = [1 + Math.floor(Math.random() * 3), 1]
  for (const page of pages) {
    const fresh = (await search(theme.query, page)).filter((r) => r.thumbnail && !owned.has(r.id))
    if (fresh.length) {
      const r = fresh[Math.floor(Math.random() * fresh.length)]
      return {
        id: r.id,
        thumb: r.thumbnail,
        title: r.title || 'Sin título',
        creator: r.creator || 'Autor desconocido',
        license: licenseLabel(r.license, r.license_version),
        landing: r.foreign_landing_url || r.url,
        theme: theme.label,
      }
    }
  }
  throw new Error(`No encontré imágenes de "${theme.label}". Prueba otro tema.`)
}
