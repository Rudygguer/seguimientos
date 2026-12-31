// Permite abrir el control de turno sin Internet.
// Trae lo más nuevo; si no hay conexión o tarda demasiado, usa la copia guardada.
const CACHE = 'trabajo-v4'
const LETRAS = [
  'redondeada', 'moderna', 'geometrica', 'suave', 'fina', 'angosta',
  'burbuja', 'elegante', 'libro', 'revista', 'romana', 'titular',
  'digital', 'futurista', 'codigo', 'terminal', 'videojuego', 'deportiva',
  'manuscrita', 'cuaderno', 'escolar', 'cursiva', 'pincel', 'gruesa',
  'divertida', 'comic', 'cartel', 'retro', 'mayusculas',
].map((l) => `./letras/${l}.woff2`)
const ARCHIVOS = ['./letras/letras.css', './', './logica.js', './app.js', './apariencia.js', '../favicon.svg']
const ESPERA = 2500

self.addEventListener('install', (e) => {
  self.skipWaiting()
  const nuevos = (lista) => lista.map((a) => new Request(a, { cache: 'reload' }))
  e.waitUntil(
    caches.open(CACHE).then(async (c) => {
      await c.addAll(nuevos(ARCHIVOS))
      // Si alguna letra no baja, la página igual queda lista para usarse sin Internet.
      await Promise.allSettled(nuevos(LETRAS).map((r) => c.add(r)))
    }),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('trabajo-') && k !== CACHE).map((k) => caches.delete(k))))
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
