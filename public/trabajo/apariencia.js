// Colores, temas, letra e imagen de fondo. Se guardan en este navegador, aparte de las horas:
// los colores en localStorage y la imagen en IndexedDB, que admite archivos grandes.

export const COLORES = {
  fondo: 'Fondo',
  panel: 'Paneles',
  panel2: 'Botones',
  linea: 'Bordes',
  txt: 'Texto',
  mut: 'Texto secundario',
  oro: 'Barras de avance',
  trabajo: 'Trabajando',
  break: 'Break',
  issue: 'Sin Internet',
  fuera: 'Desconectado',
}

const estados = { trabajo: '#4fc38a', break: '#f0b049', issue: '#f47c6c', fuera: '#a3b1cb' }
export const TEMAS = {
  Azul: { fondo: '#101a2c', panel: '#1a2740', panel2: '#263756', linea: '#33466a', txt: '#f3f6fc', mut: '#adbcd8', oro: '#e8c36a', ...estados },
  Vinotinto: { fondo: '#23080f', panel: '#3a111c', panel2: '#561c2b', linea: '#75303f', txt: '#fff4f5', mut: '#e0b9c1', oro: '#e8c36a', ...estados, issue: '#ff9384', fuera: '#cbb0b6' },
  Verde: { fondo: '#0b1f18', panel: '#133026', panel2: '#1d4537', linea: '#2f6050', txt: '#f1faf5', mut: '#a9cdbd', oro: '#e6d06c', ...estados, trabajo: '#62d99d' },
  Rosado: { fondo: '#fbe3ec', panel: '#fff6fa', panel2: '#f8d3e1', linea: '#e3a5bd', txt: '#3d1526', mut: '#7d4560', oro: '#d6457f', trabajo: '#1b7048', break: '#8f5400', issue: '#b3261e', fuera: '#6d5361' },
  Claro: { fondo: '#e9eef5', panel: '#ffffff', panel2: '#e1e9f4', linea: '#b9c7db', txt: '#15233a', mut: '#4d5f7c', oro: '#2f6fc4', trabajo: '#1b7048', break: '#8f5400', issue: '#b3261e', fuera: '#55647d' },
}

// Cada estilo tiene su archivo en letras/, su @font-face en letras/letras.css y su nombre en sw.js.
export const LETRAS = {
  // Sencillas
  normal: { nombre: 'Normal', grupo: 'Sencillas', familia: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
  redondeada: { nombre: 'Redondeada', grupo: 'Sencillas', familia: 'redondeada, sans-serif' },
  moderna: { nombre: 'Moderna', grupo: 'Sencillas', familia: 'moderna, sans-serif' },
  geometrica: { nombre: 'Geométrica', grupo: 'Sencillas', familia: 'geometrica, sans-serif' },
  suave: { nombre: 'Suave', grupo: 'Sencillas', familia: 'suave, sans-serif' },
  fina: { nombre: 'Fina', grupo: 'Sencillas', familia: 'fina, sans-serif' },
  angosta: { nombre: 'Angosta', grupo: 'Sencillas', familia: 'angosta, sans-serif' },
  burbuja: { nombre: 'Burbuja', grupo: 'Sencillas', familia: 'burbuja, sans-serif' },
  // Elegantes
  elegante: { nombre: 'Elegante', grupo: 'Elegantes', familia: 'elegante, serif' },
  libro: { nombre: 'Libro', grupo: 'Elegantes', familia: 'libro, serif' },
  revista: { nombre: 'Revista', grupo: 'Elegantes', familia: 'revista, serif' },
  romana: { nombre: 'Romana', grupo: 'Elegantes', familia: 'romana, serif' },
  titular: { nombre: 'Titular', grupo: 'Elegantes', familia: 'titular, serif' },
  // Digitales
  digital: { nombre: 'Digital', grupo: 'Digitales', familia: 'digital, monospace' },
  futurista: { nombre: 'Futurista', grupo: 'Digitales', familia: 'futurista, monospace' },
  codigo: { nombre: 'Código', grupo: 'Digitales', familia: 'codigo, monospace' },
  terminal: { nombre: 'Terminal', grupo: 'Digitales', familia: 'terminal, monospace' },
  videojuego: { nombre: 'Videojuego', grupo: 'Digitales', familia: 'videojuego, monospace' },
  deportiva: { nombre: 'Deportiva', grupo: 'Digitales', familia: 'deportiva, monospace' },
  // A mano
  manuscrita: { nombre: 'Manuscrita', grupo: 'A mano', familia: 'manuscrita, cursive' },
  cuaderno: { nombre: 'Cuaderno', grupo: 'A mano', familia: 'cuaderno, cursive' },
  escolar: { nombre: 'Escolar', grupo: 'A mano', familia: 'escolar, cursive' },
  cursiva: { nombre: 'Cursiva', grupo: 'A mano', familia: 'cursiva, cursive' },
  pincel: { nombre: 'Pincel', grupo: 'A mano', familia: 'pincel, cursive' },
  // Llamativas
  gruesa: { nombre: 'Gruesa', grupo: 'Llamativas', familia: 'gruesa, sans-serif' },
  divertida: { nombre: 'Divertida', grupo: 'Llamativas', familia: 'divertida, sans-serif' },
  comic: { nombre: 'Cómic', grupo: 'Llamativas', familia: 'comic, sans-serif' },
  cartel: { nombre: 'Cartel', grupo: 'Llamativas', familia: 'cartel, sans-serif' },
  retro: { nombre: 'Retro', grupo: 'Llamativas', familia: 'retro, sans-serif' },
  mayusculas: { nombre: 'Mayúsculas', grupo: 'Llamativas', familia: 'mayusculas, sans-serif' },
}
const TAMANOS = { pequeno: ['Pequeño', '87.5%'], normal: ['Normal', '100%'], grande: ['Grande', '118.75%'] }
const LUGARES = { todo: ['Toda la página'], reloj: ['Solo el cronómetro'] }
const LETRA_NORMAL = { estilo: 'normal', tamano: 'normal', donde: 'todo' }

export const MAX_TEMAS = 4
// temas: los que guarda la persona, [{ nombre, colores, letra }].
const ORIGINAL = { colores: TEMAS.Azul, letra: LETRA_NORMAL, temas: [], atenuar: 50, transparencia: 15, imagen: null }
const LLAVE = 'trabajo-apariencia'

// ---------- Contraste ----------
function luz(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contraste(a, b) {
  const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

export const mismosColores = (a, b) => Object.keys(COLORES).every((k) => a[k] === b[k])

const mismaLetra = (a, b) => Object.keys(LETRA_NORMAL).every((k) => a[k] === b[k])

const encima = (hex) => (contraste(hex, '#0d1524') >= contraste(hex, '#ffffff') ? '#0d1524' : '#ffffff')

// Combinaciones que se leen mal, para avisar.
export function dificiles(c) {
  const pares = [['txt', 'fondo'], ['txt', 'panel'], ['txt', 'panel2'], ['mut', 'panel'], ...['trabajo', 'break', 'issue', 'fuera'].map((e) => [e, 'panel'])]
  return pares.filter(([a, b]) => contraste(c[a], c[b]) < 4.5).map(([a, b]) => `${COLORES[a]} sobre ${COLORES[b]}`)
}

// ---------- Guardado ----------
function leer() {
  try {
    const g = JSON.parse(localStorage.getItem(LLAVE)) ?? {}
    return { ...ORIGINAL, ...g, colores: { ...ORIGINAL.colores, ...g.colores }, letra: { ...LETRA_NORMAL, ...g.letra } }
  } catch {
    return { ...ORIGINAL }
  }
}

function imagenes(modo, fn) {
  return new Promise((ok, mal) => {
    const abrir = indexedDB.open('trabajo-imagenes', 1)
    abrir.onupgradeneeded = () => abrir.result.createObjectStore('fondo')
    abrir.onerror = () => mal(abrir.error)
    abrir.onsuccess = () => {
      const db = abrir.result
      const tx = db.transaction('fondo', modo)
      const pedido = fn(tx.objectStore('fondo'))
      tx.oncomplete = () => { db.close(); ok(pedido.result) }
      tx.onabort = () => { db.close(); mal(tx.error) }
    }
  })
}

async function reducir(archivo) {
  const foto = await createImageBitmap(archivo)
  const escala = Math.min(1, 1920 / Math.max(foto.width, foto.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(foto.width * escala)
  lienzo.height = Math.round(foto.height * escala)
  const c = lienzo.getContext('2d')
  c.fillStyle = '#ffffff' // para imágenes con partes transparentes
  c.fillRect(0, 0, lienzo.width, lienzo.height)
  c.drawImage(foto, 0, 0, lienzo.width, lienzo.height)
  return new Promise((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal(new Error('sin imagen'))), 'image/jpeg', 0.85))
}

// ---------- Aplicar a la página ----------
let ap
let imagenPuesta = null
let url = null

function aplicar() {
  const raiz = document.documentElement.style
  const c = ap.colores
  for (const k in COLORES) raiz.setProperty(`--${k}`, c[k])
  for (const e of ['trabajo', 'break', 'issue', 'fuera']) raiz.setProperty(`--${e}-t`, encima(c[e]))
  raiz.colorScheme = luz(c.panel) > 0.3 ? 'light' : 'dark'
  raiz.setProperty('--opaco', `${ap.imagen ? 100 - ap.transparencia : 100}%`)
  raiz.setProperty('--atenuar', ap.atenuar / 100)
  const { estilo, tamano, donde } = ap.letra
  const familia = (LETRAS[estilo] ?? LETRAS.normal).familia
  raiz.setProperty('--letra', donde === 'todo' ? familia : LETRAS.normal.familia)
  raiz.setProperty('--letra-reloj', familia)
  raiz.fontSize = TAMANOS[tamano][1]
  document.querySelector('meta[name=theme-color]').content = c.fondo
  if (ap.imagen !== imagenPuesta) ponerImagen()
}

async function ponerImagen() {
  const pedida = (imagenPuesta = ap.imagen)
  const blob = pedida ? await imagenes('readonly', (s) => s.get('imagen')).catch(() => null) : null
  if (pedida !== imagenPuesta) return // cambió mientras se leía
  if (url) URL.revokeObjectURL(url)
  url = blob ? URL.createObjectURL(blob) : null
  const capa = document.getElementById('fondo')
  capa.hidden = !url
  capa.style.backgroundImage = url ? `url(${url})` : ''
}

function guardar(cambios) {
  ap = { ...leer(), ...cambios }
  try {
    localStorage.setItem(LLAVE, JSON.stringify(ap))
  } catch {
    alert('El navegador no pudo guardar la apariencia. Revisa que tenga espacio libre.')
  }
  aplicar()
}

// ---------- Panel de Apariencia ----------
// Se abre a un lado, sin tapar la página, para ver los cambios al instante.
export function iniciarApariencia(el, boton) {
  const dlg = document.getElementById('dlgApariencia')
  ap = leer()
  aplicar()

  // Los temas listos cambian solo los colores; los propios traen también su letra.
  function muestra(nombre, t, puesto, letra) {
    const b = boton((puesto ? '✓ ' : '') + nombre, () => { guardar({ colores: t, ...(letra && { letra }) }); pintar() })
    b.style.cssText = `background:${t.panel};color:${t.txt};border-color:${t.oro}`
    b.setAttribute('aria-pressed', puesto)
    return b
  }

  // Pide el nombre ahí mismo, para guardar un tema nuevo o renombrar uno.
  function pedirNombre(lugar, valor, guardarNombre) {
    const nombre = el('input', { type: 'text', required: true, maxLength: 20, value: valor, placeholder: 'Ejemplo: Noche' })
    lugar.replaceChildren(el('form', {
      onsubmit(ev) {
        ev.preventDefault()
        if (!nombre.value.trim()) return nombre.focus()
        guardarNombre(nombre.value.trim())
        pintar()
      },
    }, el('label', {}, 'Nombre del tema', nombre),
    el('div', { className: 'temas' }, el('button', { type: 'submit', className: 'fuerte mini' }, 'Guardar'), boton('Cancelar', () => pintar(), 'mini'))))
    nombre.focus()
  }

  function misTemas() {
    const cambiarTema = (i, cambios) => guardar({ temas: ap.temas.map((t, j) => (j === i ? { ...t, ...cambios } : t)) })
    const filas = ap.temas.map((t, i) => {
      const colores = { ...ORIGINAL.colores, ...t.colores }
      const letra = { ...LETRA_NORMAL, ...t.letra }
      const puesto = mismosColores(colores, ap.colores) && mismaLetra(letra, ap.letra)
      const fila = el('div', { className: 'mio' }, muestra(t.nombre, colores, puesto, letra), el('div', { className: 'temas' },
        !puesto && boton('Reemplazar', () => {
          if (!confirm(`¿Cambiar los colores y la letra de "${t.nombre}" por los que ves ahora?`)) return
          cambiarTema(i, { colores: ap.colores, letra: ap.letra })
          pintar()
        }, 'mini'),
        boton('Renombrar', () => pedirNombre(fila, t.nombre, (nombre) => cambiarTema(i, { nombre })), 'mini'),
        boton('Borrar', () => {
          if (!confirm(`¿Borrar el tema "${t.nombre}"?`)) return
          guardar({ temas: ap.temas.filter((_, j) => j !== i) })
          pintar()
        }, 'mini')))
      return fila
    })
    const libres = MAX_TEMAS - ap.temas.length
    const nuevo = el('div', {}, libres > 0
      ? boton('Guardar tema actual', () => pedirNombre(nuevo, '', (nombre) => guardar({ temas: [...ap.temas, { nombre, colores: ap.colores, letra: ap.letra }] })))
      : el('p', { className: 'mut' }, 'Ya usaste los 4 espacios. Borra o reemplaza uno para guardar otro.'))
    return [...filas, nuevo]
  }

  // Fila de botones para elegir una opción de la letra.
  function opciones(titulo, k, lista) {
    return el('div', { role: 'group', 'aria-label': titulo }, el('p', { className: 'mut' }, titulo), el('div', { className: 'temas' }, Object.entries(lista).map(([valor, nombre]) => {
      const puesto = ap.letra[k] === valor
      const b = boton((puesto ? '✓ ' : '') + nombre, () => { guardar({ letra: { ...ap.letra, [k]: valor } }); pintar() }, puesto ? 'elegido' : '')
      b.setAttribute('aria-pressed', puesto)
      if (k === 'estilo') b.style.fontFamily = LETRAS[valor].familia
      return b
    })))
  }
  const nombres = (lista) => Object.fromEntries(Object.entries(lista).map(([k, v]) => [k, v[0]]))

  // Los estilos van por grupos, en una lista que se desliza.
  function listaLetras() {
    const grupos = Object.groupBy(Object.entries(LETRAS), ([, l]) => l.grupo)
    return el('div', { className: 'letras' }, Object.entries(grupos).map(([grupo, ls]) =>
      opciones(grupo, 'estilo', Object.fromEntries(ls.map(([k, l]) => [k, l.nombre])))))
  }

  function pintar(error = '') {
    const aviso = el('p', { className: 'error', role: 'status' })
    const avisar = () => {
      const malas = dificiles(ap.colores)
      aviso.textContent = malas.length ? `Se puede leer mal: ${malas.join(', ')}.` : ''
    }
    const color = (k) => el('label', { className: 'color' }, el('input', {
      type: 'color', value: ap.colores[k],
      oninput: (ev) => { guardar({ colores: { ...ap.colores, [k]: ev.target.value } }); avisar(); lugarTemas.replaceChildren(...misTemas()) },
    }), COLORES[k])
    const control = (texto, k, max) => el('label', {}, texto, el('input', { type: 'range', min: 0, max, value: ap[k], oninput: (ev) => guardar({ [k]: Number(ev.target.value) }) }))
    const archivo = el('input', {
      type: 'file', accept: 'image/*', hidden: true,
      async onchange() {
        if (!archivo.files[0]) return
        try {
          const foto = await reducir(archivo.files[0])
          await imagenes('readwrite', (s) => s.put(foto, 'imagen'))
          guardar({ imagen: Date.now() })
          pintar()
        } catch {
          pintar('No se pudo usar esa imagen. Prueba con una foto JPG o PNG.')
        }
      },
    })
    // Al redibujar, el teclado sigue en el mismo botón.
    const enfocado = [...dlg.querySelectorAll('button')].indexOf(document.activeElement)
    const bajada = dlg.querySelector('.letras')?.scrollTop ?? 0
    const lista = listaLetras()
    const lugarTemas = el('div', { className: 'mios' }, misTemas())
    dlg.replaceChildren(
      el('div', { className: 'cab' }, el('h2', {}, 'Apariencia'), boton('Cerrar', () => dlg.close(), 'mini')),
      el('h3', {}, 'Temas'),
      el('div', { className: 'temas' }, Object.entries(TEMAS).map(([nombre, t]) => muestra(nombre, t, mismosColores(t, ap.colores)))),
      el('h3', {}, 'Colores a tu gusto'),
      el('div', { className: 'colores' }, Object.keys(COLORES).map(color)),
      aviso,
      el('h3', {}, 'Letra'),
      el('div', { className: 'mios' },
        lista,
        opciones('Tamaño', 'tamano', nombres(TAMANOS)),
        opciones('Dónde se aplica', 'donde', nombres(LUGARES))),
      el('h3', {}, 'Mis temas'),
      lugarTemas,
      el('h3', {}, 'Imagen de fondo'),
      archivo,
      el('div', { className: 'temas' },
        boton(ap.imagen ? 'Cambiar imagen' : 'Subir imagen', () => archivo.click()),
        ap.imagen && boton('Quitar imagen', async () => {
          await imagenes('readwrite', (s) => s.delete('imagen')).catch(() => {})
          guardar({ imagen: null })
          pintar()
        })),
      el('p', { className: 'error', role: 'alert' }, error),
      ap.imagen ? control('Atenuar la imagen', 'atenuar', 95) : '',
      ap.imagen ? control('Transparencia de los paneles', 'transparencia', 90) : '',
      el('div', { className: 'fin' }, boton('Volver a los colores originales', () => { guardar({ colores: TEMAS.Azul }); pintar() })),
    )
    avisar()
    lista.scrollTop = bajada
    if (enfocado >= 0) dlg.querySelectorAll('button')[enfocado]?.focus({ preventScroll: true })
  }

  document.getElementById('apariencia').onclick = () => {
    if (dlg.open) return dlg.close()
    pintar()
    dlg.show()
  }
  dlg.addEventListener('keydown', (ev) => ev.key === 'Escape' && dlg.close())
  window.addEventListener('storage', (ev) => {
    if (ev.key !== LLAVE && ev.key !== null) return
    ap = leer()
    aplicar()
    if (dlg.open) pintar()
  })
}
