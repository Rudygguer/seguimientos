// Guarda una copia de la app para que abra sin internet, y muestra los avisos.
// Siempre intenta traer lo más nuevo; si no hay conexión, usa la copia.
const CACHE = 'habitos-v2'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('habitos-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || !req.url.startsWith('http')) return
  // Lo que va al servicio de avisos o a la búsqueda de imágenes no se guarda.
  if (req.url.includes('supabase.co') || req.url.includes('api.openverse.org/v1/images/?')) return
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req, copy))
        }
        return res
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
  )
})

// ---------- Avisos ----------
self.addEventListener('push', (e) => {
  let data = {}
  try {
    data = e.data ? e.data.json() : {}
  } catch {
    data = { body: e.data && e.data.text() }
  }
  e.waitUntil(
    self.registration.showNotification(data.title || 'Hábitos', {
      body: data.body || '',
      tag: data.tag,
      icon: './icon-192.png',
      badge: './icon-192.png',
      data: { url: data.url || './' },
    }),
  )
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => c.url.startsWith(self.registration.scope))
      if (open) return open.focus()
      return self.clients.openWindow(self.registration.scope)
    }),
  )
})
