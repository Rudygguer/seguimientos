// Permite abrir el plan sin Internet.
// Trae lo más nuevo; si no hay conexión o tarda demasiado, usa la copia guardada.
const CACHE = 'miplan-v7'
const ARCHIVOS = ['./', './app.js', './logica.js', './comidas.js', './ejercicios.js', './cuerpo.js', './vistas/paso.js', './vistas/lista.js', './vistas/tarjetas.js', './vistas/mapa.js', './vistas/camino.js', './apariencia.js', './qr.js', './externo/qrcode.js', './externo/jsqr.js', './manifest.webmanifest', './icono.svg', './icono-192.png']
const ESPERA = 2500

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('miplan-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return
  // no-cache: pregunta siempre si hay versión nueva, para no mezclar archivos de versiones distintas.
  const red = fetch(req, { cache: 'no-cache' }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(req, res.clone())
    return res
  })
  e.waitUntil(red.catch(() => {}))
  e.respondWith(
    (async () => {
      const copia = await caches.match(req, { ignoreSearch: true })
      if (!copia) return red
      const tarde = new Promise((ok) => setTimeout(() => ok(copia), ESPERA))
      return Promise.race([red.catch(() => copia), tarde])
    })(),
  )
})
