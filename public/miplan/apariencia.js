// Colores e imagen de fondo de Mi plan. Se guardan en este navegador, aparte del progreso:
// los colores en localStorage y la imagen en IndexedDB, que admite archivos grandes.

const COLORES = { fondo: 'Fondo', panel: 'Tarjetas', verde: 'Botones', barra: 'Barra de avance', txt: 'Texto' }
const TEMAS = {
  Menta: { fondo: '#eef5f2', panel: '#ffffff', verde: '#0a6b52', barra: '#0a6b52', txt: '#12211c' },
  Noche: { fondo: '#0f1a17', panel: '#182622', verde: '#4fcfa6', barra: '#4fcfa6', txt: '#eef6f3' },
  Rosado: { fondo: '#fbe3ec', panel: '#fff7fa', verde: '#b8276a', barra: '#d6457f', txt: '#3d1526' },
  Lavanda: { fondo: '#ece8fb', panel: '#ffffff', verde: '#5b3fd9', barra: '#8a6df0', txt: '#1f1740' },
  Azul: { fondo: '#e4eefb', panel: '#ffffff', verde: '#1f5fbf', barra: '#2f7de0', txt: '#122238' },
  Atardecer: { fondo: '#ffe9dc', panel: '#fffaf6', verde: '#b5431a', barra: '#f07b2e', txt: '#3a1a0d' },
  Medianoche: { fondo: '#101a2c', panel: '#1a2740', verde: '#8ab4ff', barra: '#e8c36a', txt: '#f3f6fc' },
}
// Avisos legibles sobre tarjetas claras u oscuras.
const AVISOS = {
  claro: { bien: '#0a6b52', ojo: '#8a5a00', mal: '#b3261e', 'bien-f': '#dcf2ea', 'ojo-f': '#fff3d6', 'mal-f': '#fde8e6' },
  oscuro: { bien: '#6fdcb8', ojo: '#f7c866', mal: '#ff9d94', 'bien-f': '#173c30', 'ojo-f': '#3a2d10', 'mal-f': '#43201d' },
}
// colores null = los de siempre, claros u oscuros según el celular.
const ORIGINAL = { colores: null, atenuar: 40, transparencia: 10, imagen: null }
const LLAVE = 'miplan-apariencia'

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

// Todas las variables de color que usa la página, a partir de los cinco colores elegidos.
export function variables(c) {
  const claro = luz(c.panel) > 0.3
  const aviso = AVISOS[claro ? 'claro' : 'oscuro']
  return {
    ...c,
    ...aviso,
    'verde-t': contraste(c.verde, '#ffffff') >= contraste(c.verde, '#0d1524') ? '#ffffff' : '#0d1524',
    // Los enlaces usan el color de los botones solo si se alcanza a leer.
    enlace: contraste(c.verde, c.panel) >= 4.5 ? c.verde : c.txt,
    'aviso-t': claro ? '#12211c' : '#eef6f3',
    mut: `color-mix(in srgb, ${c.txt} 74%, ${c.panel})`,
    linea: `color-mix(in srgb, ${c.txt} 20%, ${c.panel})`,
    suave: `color-mix(in srgb, ${c.txt} 9%, ${c.panel})`,
  }
}
export const dificiles = (c) => ['fondo', 'panel'].filter((k) => contraste(c.txt, c[k]) < 4.5).map((k) => COLORES[k])
export { TEMAS }

// ---------- Guardado ----------
function leer() {
  try {
    const g = JSON.parse(localStorage.getItem(LLAVE)) ?? {}
    const bien = g.colores && Object.keys(COLORES).every((k) => /^#[0-9a-f]{6}$/i.test(g.colores[k]))
    return { ...ORIGINAL, ...g, colores: bien ? g.colores : null }
  } catch {
    return { ...ORIGINAL }
  }
}

function imagenes(modo, fn) {
  return new Promise((ok, mal) => {
    const abrir = indexedDB.open('miplan-imagenes', 1)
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
  const escala = Math.min(1, 1600 / Math.max(foto.width, foto.height))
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
let puesta = null
let url = null

function aplicar() {
  const raiz = document.documentElement.style
  const v = variables(ap.colores || TEMAS.Menta)
  for (const k in v) ap.colores ? raiz.setProperty(`--${k}`, v[k]) : raiz.removeProperty(`--${k}`)
  raiz.colorScheme = ap.colores ? (luz(ap.colores.panel) > 0.3 ? 'light' : 'dark') : ''
  raiz.setProperty('--opaco', `${ap.imagen ? 100 - ap.transparencia : 100}%`)
  raiz.setProperty('--atenuar', ap.atenuar / 100)
  document.querySelectorAll('meta[name=theme-color]').forEach((m) => {
    m.dataset.original ||= m.content
    m.content = ap.colores ? ap.colores.fondo : m.dataset.original
  })
  if (ap.imagen !== puesta) ponerImagen()
}

async function ponerImagen() {
  const pedida = (puesta = ap.imagen)
  const blob = pedida ? await imagenes('readonly', (s) => s.get('imagen')).catch(() => null) : null
  if (pedida !== puesta) return // cambió mientras se leía
  if (url) URL.revokeObjectURL(url)
  url = blob ? URL.createObjectURL(blob) : null
  const capa = document.getElementById('fondo')
  capa.hidden = !url
  capa.style.backgroundImage = url ? `url(${url})` : ''
}

function guardar(cambios) {
  ap = { ...ap, ...cambios }
  try {
    localStorage.setItem(LLAVE, JSON.stringify(ap))
  } catch {
    alert('El navegador no pudo guardar los colores. Revisa que tenga espacio libre.')
  }
  aplicar()
}

// ---------- Panel ----------
// Se abre abajo, sin tapar toda la página, para ver los cambios al instante.
export function iniciarApariencia() {
  const dlg = document.getElementById('dlgColores')
  const abrir = document.getElementById('colores')
  ap = leer()
  aplicar()

  // Los colores que se ven ahora, también cuando siguen al celular.
  const actuales = () => ap.colores || TEMAS[matchMedia('(prefers-color-scheme: dark)').matches ? 'Noche' : 'Menta']

  function pintar(error = '') {
    const c = actuales()
    dlg.innerHTML = `<div class="fila"><h2 class="crece">Colores y fondo</h2><button data-col="cerrar">Listo</button></div>
      <h3>Temas</h3><div class="chips">
        <button class="chip" data-col="auto" aria-pressed="${!ap.colores}">Automático</button>
        ${Object.entries(TEMAS).map(([n, t]) => `<button class="chip" data-col="tema" data-tema="${n}" aria-pressed="${JSON.stringify(t) === JSON.stringify(ap.colores)}" style="background:${t.fondo};color:${t.txt};border:3px solid ${t.verde}">${n}</button>`).join('')}</div>
      <h3>A tu gusto</h3><div class="dos">${Object.entries(COLORES).map(([k, n]) => `<label class="color"><input type="color" data-color="${k}" value="${c[k]}">${n}</label>`).join('')}</div>
      <p class="error" id="malLeido" role="status"></p>
      <h3>Imagen de fondo</h3><input type="file" accept="image/*" hidden>
      <div class="fila"><button data-col="subir">${ap.imagen ? 'Cambiar imagen' : 'Subir imagen'}</button>${ap.imagen ? '<button data-col="quitar">Quitar imagen</button>' : ''}</div>
      ${ap.imagen ? `<label>Suavizar la imagen<input type="range" min="0" max="90" data-num="atenuar" value="${ap.atenuar}"></label><label>Transparencia de las tarjetas<input type="range" min="0" max="60" data-num="transparencia" value="${ap.transparencia}"></label>` : ''}
      <p class="error" role="alert">${error}</p>`
    avisar()
    dlg.querySelector('input[type=file]').onchange = async (ev) => {
      if (!ev.target.files[0]) return
      try {
        const foto = await reducir(ev.target.files[0])
        await imagenes('readwrite', (s) => s.put(foto, 'imagen'))
        guardar({ imagen: Date.now() })
        pintar()
      } catch {
        pintar('No se pudo usar esa imagen. Prueba con una foto JPG o PNG.')
      }
    }
  }
  const avisar = () => {
    const mal = dificiles(actuales())
    dlg.querySelector('#malLeido').textContent = mal.length ? `El texto se lee mal sobre: ${mal.join(' y ')}. Prueba con más diferencia.` : ''
  }

  dlg.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-col]')
    if (!b) return
    const que = b.dataset.col
    if (que === 'cerrar') return dlg.close()
    if (que === 'subir') return dlg.querySelector('input[type=file]').click()
    if (que === 'tema') guardar({ colores: TEMAS[b.dataset.tema] })
    if (que === 'auto') guardar({ colores: null })
    if (que === 'quitar') {
      await imagenes('readwrite', (s) => s.delete('imagen')).catch(() => {})
      guardar({ imagen: null })
    }
    pintar()
  })
  dlg.addEventListener('input', (ev) => {
    const { color, num } = ev.target.dataset
    if (color) guardar({ colores: { ...actuales(), [color]: ev.target.value } })
    if (num) guardar({ [num]: Number(ev.target.value) })
    if (color) avisar()
  })
  dlg.addEventListener('keydown', (ev) => ev.key === 'Escape' && dlg.close())
  abrir.onclick = () => {
    if (dlg.open) return dlg.close()
    pintar()
    dlg.show()
  }
}
