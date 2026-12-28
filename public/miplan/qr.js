// Pasar los datos a otro equipo con códigos QR, sin ningún servidor.
// Los datos se comprimen y se parten en trozos; cada QR lleva "MP1|id|número|total|trozo".
import jsQR from './externo/jsqr.js'
import qrcode from './externo/qrcode.js'

const TROZO = 480 // más letras por QR lo hacen más difícil de leer con la cámara
const PASO = 350 // milisegundos que se ve cada QR
export const MAXIMO = 80 // con más QR es mejor la copia en archivo

async function pasar(bytes, por) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(por)).arrayBuffer())
}

export async function empacar(texto) {
  const b = await pasar(new TextEncoder().encode(texto), new CompressionStream('gzip'))
  let s = ''
  for (const x of b) s += String.fromCharCode(x)
  const todo = btoa(s)
  const total = Math.ceil(todo.length / TROZO)
  const id = Math.random().toString(36).slice(2, 8)
  return Array.from({ length: total }, (_, i) => `MP1|${id}|${i}|${total}|${todo.slice(i * TROZO, (i + 1) * TROZO)}`)
}

// Va juntando los QR leídos, en cualquier orden. Si aparece otro juego de QR, empieza de nuevo.
export class Reunir {
  partes = new Map()
  agregar(t) {
    const m = /^MP1\|(\w+)\|(\d+)\|(\d+)\|([\w+/=]+)$/.exec(t || '')
    if (!m || Number(m[3]) > MAXIMO || Number(m[2]) >= Number(m[3])) return false
    if (m[1] !== this.id) {
      this.id = m[1]
      this.total = Number(m[3])
      this.partes = new Map()
    }
    this.partes.set(Number(m[2]), m[4])
    return true
  }
  get completo() {
    return this.partes.size > 0 && this.partes.size === this.total
  }
  async texto() {
    const s = atob(Array.from({ length: this.total }, (_, i) => this.partes.get(i)).join(''))
    return new TextDecoder().decode(await pasar(Uint8Array.from(s, (c) => c.charCodeAt(0)), new DecompressionStream('gzip')))
  }
}

export function matriz(t) {
  const q = qrcode(0, 'L')
  q.addData(t, 'Byte')
  q.make()
  return q
}
export const leer = (pixeles, w, h) => jsQR(pixeles, w, h, { inversionAttempts: 'dontInvert' })?.data ?? null

// ---------- Dibujar ----------
function dibujar(c, t, x, y, lado) {
  const q = matriz(t)
  const n = q.getModuleCount()
  const m = Math.floor(lado / (n + 8)) // 4 cuadros blancos de margen a cada lado
  const o = Math.floor((lado - m * n) / 2)
  c.fillStyle = '#fff'
  c.fillRect(x, y, lado, lado)
  c.fillStyle = '#000'
  for (let f = 0; f < n; f++) for (let k = 0; k < n; k++) if (q.isDark(f, k)) c.fillRect(x + o + k * m, y + o + f * m, m, m)
}

// Muestra los QR uno tras otro en el lienzo hasta que este desaparezca. `ver` recibe el número del que se ve.
export function animar(lienzo, trozos, ver) {
  lienzo.width = lienzo.height = 720
  const c = lienzo.getContext('2d')
  let i = 0
  const uno = () => {
    if (!lienzo.isConnected) return clearInterval(reloj)
    dibujar(c, trozos[i], 0, 0, 720)
    ver(i + 1)
    i = (i + 1) % trozos.length
  }
  const reloj = trozos.length > 1 ? setInterval(uno, PASO) : 0
  uno()
}

const CELDA = 420
const columnas = (n) => Math.ceil(Math.sqrt(n))
// Todos los QR en una sola imagen, en cuadrícula.
export function imagen(trozos) {
  const cols = columnas(trozos.length)
  const l = document.createElement('canvas')
  l.width = cols * CELDA
  l.height = Math.ceil(trozos.length / cols) * CELDA
  const c = l.getContext('2d')
  c.fillStyle = '#fff'
  c.fillRect(0, 0, l.width, l.height)
  trozos.forEach((t, i) => dibujar(c, t, (i % cols) * CELDA, Math.floor(i / cols) * CELDA, CELDA))
  return new Promise((ok) => l.toBlob(ok, 'image/png'))
}

// Lee la imagen descargada. Prueba cuadrículas hasta que el primer QR diga cuántos hay.
export async function leerImagen(archivo) {
  const foto = await createImageBitmap(archivo)
  const l = document.createElement('canvas')
  l.width = l.height = CELDA
  const c = l.getContext('2d', { willReadFrequently: true })
  const celda = (cols, filas, x, y) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, CELDA, CELDA)
    c.drawImage(foto, (x * foto.width) / cols, (y * foto.height) / filas, foto.width / cols, foto.height / filas, 0, 0, CELDA, CELDA)
    return leer(c.getImageData(0, 0, CELDA, CELDA).data, CELDA, CELDA)
  }
  const r = new Reunir()
  for (let cols = 1; cols <= columnas(MAXIMO); cols++) {
    const filas = Math.max(1, Math.round(foto.height / (foto.width / cols)))
    if (!r.agregar(celda(cols, filas, 0, 0)) || columnas(r.total) !== cols) continue
    for (let i = 1; i < r.total; i++) r.agregar(celda(cols, filas, i % cols, Math.floor(i / cols)))
    if (r.completo) return r.texto()
  }
  return null
}

// Lee con la cámara hasta tener todos los QR. `avance` recibe (leídos, total).
export async function leerVideo(video, sigue, avance) {
  const r = new Reunir()
  const l = document.createElement('canvas')
  const c = l.getContext('2d', { willReadFrequently: true })
  while (sigue()) {
    if (video.videoWidth) {
      const e = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight))
      l.width = Math.round(video.videoWidth * e)
      l.height = Math.round(video.videoHeight * e)
      c.drawImage(video, 0, 0, l.width, l.height)
      const antes = r.partes.size
      if (r.agregar(leer(c.getImageData(0, 0, l.width, l.height).data, l.width, l.height)) && r.partes.size !== antes) avance(r.partes.size, r.total)
      if (r.completo) return r.texto()
    }
    await new Promise((ok) => setTimeout(ok, 40))
  }
  return null
}
