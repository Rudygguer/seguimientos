// Pantalla y guardado del control de turno. Los cálculos están en logica.js.
import * as L from './logica.js'

const LLAVE = 'trabajo-turno'
const $ = (id) => document.getElementById(id)
const hoy = () => L.claveDia(Date.now())

// ---------- Guardado (solo en este navegador) ----------
// dias: { "2026-01-31": { marcas: [...], meta } }, metaDia y metasMes en milisegundos.
function leer() {
  const vacio = { dias: {}, metaDia: null, metasMes: {} }
  const texto = localStorage.getItem(LLAVE)
  if (!texto) return vacio
  try {
    return { ...vacio, ...JSON.parse(texto) }
  } catch {
    localStorage.setItem(LLAVE + '-danado', texto) // no perder lo que hubiera
    return vacio
  }
}

let datos = leer()

// Lee de nuevo antes de cambiar, por si la página está abierta en otra pestaña.
function cambiar(fn) {
  const nuevos = leer()
  fn(nuevos)
  try {
    localStorage.setItem(LLAVE, JSON.stringify(nuevos))
  } catch {
    alert('El navegador no pudo guardar el cambio. Revisa que tenga espacio libre.')
    return false
  }
  datos = nuevos
  pintar()
  return true
}

const marcasDe = (clave, d = datos) => d.dias[clave]?.marcas ?? []

function ponerMarcas(d, clave, marcas) {
  d.dias[clave] = { ...d.dias[clave], marcas }
  if (!marcas.length && !d.dias[clave].meta) delete d.dias[clave]
}

// ---------- Ayudas de pantalla ----------
// Crea un elemento. Si un hijo es una función, su texto se actualiza cada segundo.
function el(tag, props = {}, ...hijos) {
  const n = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k === 'style') n.style.cssText = v
    else if (k in n) n[k] = v
    else n.setAttribute(k, v)
  }
  for (const h of hijos.flat()) {
    if (h == null || h === false) continue
    if (typeof h === 'function') {
      const t = document.createTextNode('')
      vivos.push({ nodo: t, fn: () => (t.data = h()) })
      n.append(t)
    } else n.append(h)
  }
  return n
}
let vivos = []
const boton = (texto, onclick, className = '') => el('button', { type: 'button', onclick, className }, texto)
const punto = (e) => el('span', { className: 'punto', style: `--c:var(--${e})` }, L.NOMBRES[e])

const fechaTexto = (clave, op = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  L.fechaDe(clave).toLocaleDateString('es', op)
const horaTexto = (ms) => {
  const [h, m, s] = L.hora(ms).split(':')
  return `${h % 12 || 12}:${m}:${s} ${h < 12 ? 'am' : 'pm'}`
}

let relojToast
function avisar(texto, accion) {
  clearTimeout(relojToast)
  $('toast').replaceChildren(texto, ...(accion ? [boton('Deshacer', () => { $('toast').hidden = true; accion() }, 'mini')] : []))
  $('toast').hidden = false
  relojToast = setTimeout(() => ($('toast').hidden = true), 8000)
}

// Cambia las marcas de un día y ofrece deshacer.
function cambiarDia(clave, texto, fn) {
  const antes = marcasDe(clave, leer())
  if (cambiar((d) => ponerMarcas(d, clave, fn(marcasDe(clave, d))))) {
    avisar(texto, () => cambiar((d) => ponerMarcas(d, clave, antes)))
  }
}

// ---------- Reloj ----------
const ESTADOS = {
  fuera: { titulo: 'Desconectado', botones: [['Login', 'trabajo']] },
  trabajo: { titulo: 'Trabajando', botones: [['Salir a break', 'break'], ['Sin Internet', 'issue'], ['Logout', 'fuera']] },
  break: { titulo: 'En break', botones: [['Volver del break', 'trabajo'], ['Logout', 'fuera']] },
  issue: { titulo: 'Sin Internet', botones: [['Ya volvió el Internet', 'trabajo'], ['Logout', 'fuera']] },
}
const HECHO = { trabajo: 'Cronómetro en marcha.', break: 'Break iniciado.', issue: 'Corte de Internet iniciado.', fuera: 'Logout guardado.' }

const totHoy = () => L.totalesDia(marcasDe(hoy()), hoy(), Date.now())

function pintarReloj() {
  const marcas = marcasDe(hoy())
  const e = L.estadoFinal(marcas)
  const ultima = marcas.at(-1)
  const pausa = e === 'break' || e === 'issue'
  document.body.dataset.e = e
  $('reloj').replaceChildren(
    el('p', { className: 'estado' }, ESTADOS[e].titulo, pausa && (() => ` · ${L.duracion(Date.now() - ultima.t)}`)),
    el('div', { className: 'grande' }, () => L.duracion(totHoy().trabajo)),
    el('p', { className: 'mut' }, 'Trabajado hoy', pausa && ' (en pausa)', ultima && ` · ${e === 'fuera' ? 'saliste' : 'desde'} ${horaTexto(ultima.t)}`),
    el('div', { className: 'botones' },
      ESTADOS[e].botones.map(([texto, nuevo], i) =>
        boton(texto, () => cambiarDia(hoy(), HECHO[nuevo], (m) => (L.estadoFinal(m) === nuevo ? m : L.marcar(m, nuevo, Date.now()))), i ? '' : 'fuerte')),
      e === 'issue' && boton(ultima.nota ? 'Editar nota' : 'Agregar nota', () => formTramo(hoy(), marcas.length - 1))),
    cifras(totHoy),
  )
}

function cifras(tot) {
  const dato = (nombre, fn) => el('div', {}, el('dt', {}, nombre), el('dd', {}, () => L.duracion(fn(tot()))))
  return el('dl', { className: 'cifras' },
    dato('Trabajado', (t) => t.trabajo),
    dato('Break', (t) => t.break),
    dato('Trabajado + break', (t) => t.trabajo + t.break),
    dato('Sin Internet', (t) => t.issue))
}

// ---------- Metas ----------
function barra(fn) {
  const i = el('i')
  vivos.push({ nodo: i, fn: () => (i.style.width = Math.min(100, fn() * 100) + '%') })
  return el('div', { className: 'barra' }, i)
}

function pintarMetaDia() {
  const propia = datos.dias[hoy()]?.meta
  const meta = propia ?? datos.metaDia
  const cab = el('div', { className: 'cab' }, el('h2', {}, 'Meta de hoy'), meta && boton('Cambiar solo hoy', formMetaHoy, 'mini'))
  if (!meta) {
    $('metaDia').replaceChildren(cab, el('p', { className: 'mut' }, 'Escribe cuántas horas quieres hacer al día para ver a qué hora terminas.'), el('p', { style: 'margin-top:12px' }, boton('Poner mis metas', formMetas)))
    return
  }
  const falta = () => meta - totHoy().trabajo
  const e = L.estadoFinal(marcasDe(hoy()))
  $('metaDia').replaceChildren(
    cab,
    el('p', { className: 'meta' }, () => L.duracion(totHoy().trabajo), el('small', {}, ` de ${L.duracion(meta)}`)),
    barra(() => totHoy().trabajo / meta),
    el('p', {}, () => {
      if (falta() <= 0) return `Meta cumplida. Llevas ${L.duracion(-falta())} de más.`
      const fin = horaTexto(Date.now() + falta())
      const cuando = { trabajo: `Terminas a las ${fin} si no haces más pausas.`, fuera: `Si haces login ahora, terminas a las ${fin}.` }
      return `Te faltan ${L.duracion(falta())}. ${cuando[e] ?? `Si regresas ahora, terminas a las ${fin}.`}`
    }),
  )
}

function rangoMes(mes) {
  return L.totalesRango(datos.dias, `${mes}-01`, `${mes}-31`, Date.now())
}

function pago(mes, meta) {
  const tot = rangoMes(mes)
  return tot.trabajo >= meta
    ? `¡Llegaste a la meta! Se pagan tus breaks (${L.duracion(tot.break)}): total ${L.duracion(tot.trabajo + tot.break)}.`
    : `Breaks del mes: ${L.duracion(tot.break)}. ${mes < hoy().slice(0, 7) ? 'No se pagan: no se llegó a la meta.' : 'Aún no se pagan.'}`
}

function cajaPago(mes, meta) {
  const p = el('p', { className: 'pago' }, () => pago(mes, meta))
  vivos.push({ nodo: p, fn: () => p.classList.toggle('si', rangoMes(mes).trabajo >= meta) })
  return p
}

function pintarMetaMes() {
  const clave = hoy()
  const mes = clave.slice(0, 7)
  const meta = L.metaDelMes(datos.metasMes, mes)
  const cab = el('div', { className: 'cab' }, el('h2', {}, 'Meta del mes'), meta && boton('Cambiar', formMetas, 'mini'))
  if (!meta) {
    $('metaMes').replaceChildren(cab, el('p', { className: 'mut' }, 'Escribe las horas del mes que necesitas para que te paguen los breaks.'), el('p', { style: 'margin-top:12px' }, boton('Poner mis metas', formMetas)))
    return
  }
  const habiles = L.diasHabilesRestantes(clave)
  $('metaMes').replaceChildren(
    cab,
    el('p', { className: 'meta' }, () => L.duracion(rangoMes(mes).trabajo), el('small', {}, ` de ${L.duracion(meta)}`)),
    barra(() => rangoMes(mes).trabajo / meta),
    el('p', {}, () => {
      const t = rangoMes(mes).trabajo
      if (t >= meta) return 'Ya tienes las horas del mes.'
      const antesDeHoy = t - totHoy().trabajo
      const ritmo = habiles
        ? ` Necesitas ${L.duracion(Math.ceil((meta - antesDeHoy) / habiles / 1000) * 1000)} por día (${habiles === 1 ? 'queda 1 día' : `quedan ${habiles} días`} de lunes a viernes).`
        : ' Ya no quedan días de lunes a viernes este mes.'
      return `Te faltan ${L.duracion(meta - t)}.${ritmo}`
    }),
    cajaPago(mes, meta),
  )
}

// ---------- Tramos de un día ----------
function tablaTramos(clave) {
  const lista = L.tramos(marcasDe(clave), clave, Date.now())
  if (!lista.length) return el('p', { className: 'mut' }, 'Todavía no hay registros.')
  const esHoy = clave === hoy()
  return el('div', { className: 'tabla' }, el('table', {},
    el('thead', {}, el('tr', {}, ['Tipo', 'Inicio', 'Fin', 'Duración', ''].map((t) => el('th', {}, t)))),
    el('tbody', {}, lista.flatMap((x) => [el('tr', {},
      el('td', {}, punto(x.e)),
      el('td', {}, horaTexto(x.ini)),
      el('td', {}, !x.abierto ? horaTexto(x.fin) : esHoy ? 'En curso' : 'Falta'),
      el('td', {}, x.abierto && esHoy ? () => L.duracion(Date.now() - x.ini) : L.duracion(x.fin - x.ini)),
      el('td', {}, boton('Corregir', () => formTramo(clave, x.i), 'mini'))),
      x.nota && el('tr', {}, el('td', { className: 'nota', colSpan: 5 }, x.nota))]))))
}

function pintarHoy() {
  $('hoy').replaceChildren(
    el('div', { className: 'cab' }, el('h2', {}, `Hoy, ${fechaTexto(hoy(), { weekday: 'long', day: 'numeric', month: 'long' })}`), boton('Agregar tramo', () => formTramo(hoy()), 'mini')),
    tablaTramos(hoy()),
  )
}

let diaAbierto = null
function pintarDia() {
  if (!diaAbierto) return
  const clave = diaAbierto
  $('dlgDia').replaceChildren(
    el('div', { className: 'cab' }, el('h2', {}, fechaTexto(clave, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })), boton('Agregar tramo', () => formTramo(clave), 'mini')),
    L.faltaLogout(marcasDe(clave), clave, Date.now()) && el('p', { className: 'error' }, 'Falta la hora de logout. Corrige el último tramo y escribe la hora de fin.') || '',
    tablaTramos(clave),
    cifras(() => L.totalesDia(marcasDe(clave), clave, Date.now())),
    el('div', { className: 'fin' }, boton('Cerrar', () => $('dlgDia').close(), 'der')),
  )
}
function abrirDia(clave) {
  diaAbierto = clave
  pintar()
  $('dlgDia').showModal()
}
$('dlgDia').addEventListener('close', () => (diaAbierto = null))

// ---------- Historial ----------
let mesVisto = null // null = mes actual

function pintarHistorial() {
  const actual = hoy().slice(0, 7)
  const mes = mesVisto ?? actual
  const mover = (n) => {
    const [a, m] = mes.split('-').map(Number)
    const nuevo = L.claveDia(new Date(a, m - 1 + n, 1).getTime()).slice(0, 7)
    mesVisto = nuevo >= actual ? null : nuevo
    pintar()
  }
  const claves = Object.keys(datos.dias).filter((c) => c.startsWith(mes) && marcasDe(c).length).sort().reverse()
  const celdas = (fn) => [(t) => t.trabajo, (t) => t.break, (t) => t.trabajo + t.break, (t) => t.issue].map((c) => el('td', {}, () => L.duracion(c(fn()))))
  const filas = []
  let semana = null
  for (const c of claves) {
    const lunes = L.lunesDe(c)
    if (lunes !== semana) {
      semana = lunes
      const domingo = L.sumarDias(lunes, 6)
      const corto = { day: 'numeric', month: 'short' }
      // La semana se suma completa, aunque empiece o termine en otro mes.
      filas.push(el('tr', { className: 'semana' }, el('td', {}, `Semana del ${fechaTexto(lunes, corto)} al ${fechaTexto(domingo, corto)}`), celdas(() => L.totalesRango(datos.dias, lunes, domingo, Date.now())), el('td')))
    }
    filas.push(el('tr', {},
      el('td', {}, fechaTexto(c), L.faltaLogout(marcasDe(c), c, Date.now()) && el('span', { className: 'error' }, ' falta logout')),
      celdas(() => L.totalesDia(marcasDe(c), c, Date.now())),
      el('td', {}, boton('Ver', () => abrirDia(c), 'mini'))))
  }
  const meta = L.metaDelMes(datos.metasMes, mes)
  const siguiente = boton('→', () => mover(1), 'mini')
  siguiente.disabled = mes === actual
  siguiente.setAttribute('aria-label', 'Mes siguiente')
  const anterior = boton('←', () => mover(-1), 'mini')
  anterior.setAttribute('aria-label', 'Mes anterior')
  $('historial').replaceChildren(
    el('div', { className: 'cab' }, el('h2', {}, `Historial de ${fechaTexto(`${mes}-01`, { month: 'long', year: 'numeric' })}`), anterior, siguiente, boton('Agregar otro día', formOtroDia, 'mini')),
    claves.length
      ? el('div', { className: 'tabla' }, el('table', {},
          el('thead', {}, el('tr', {}, ['Día', 'Trabajado', 'Break', 'Trabajado + break', 'Sin Internet', ''].map((t) => el('th', {}, t)))),
          el('tbody', {}, filas),
          el('tfoot', {}, el('tr', { className: 'semana' }, el('td', {}, 'Total del mes'), celdas(() => rangoMes(mes)), el('td')))))
      : el('p', { className: 'mut' }, 'No hay registros en este mes.'),
    meta && mes !== actual ? cajaPago(mes, meta) : '',
  )
}

// ---------- Formularios ----------
function campo(texto, props) {
  const input = el('input', props)
  return [input, el('label', {}, texto, input)]
}

function abrirForm(titulo, cuerpo, guardar, quitar) {
  const error = el('p', { className: 'error', role: 'alert' })
  const form = el('form', {
    onsubmit(ev) {
      ev.preventDefault()
      try {
        guardar()
        $('dlgForm').close()
      } catch (err) {
        error.textContent = err.message
      }
    },
  }, el('h2', {}, titulo), cuerpo, error,
  el('div', { className: 'fin' }, quitar, boton('Cancelar', () => $('dlgForm').close(), 'der'), el('button', { type: 'submit', className: 'fuerte' }, 'Guardar')))
  $('dlgForm').replaceChildren(form)
  $('dlgForm').showModal()
}

// Con índice corrige un tramo; sin índice agrega uno.
function formTramo(clave, i) {
  const x = i == null ? null : L.tramos(marcasDe(clave), clave, Date.now()).find((t) => t.i === i)
  const tipos = ['trabajo', 'break', 'issue', ...(x?.e === 'fuera' ? ['fuera'] : [])]
  const tipo = el('select', {}, tipos.map((e) => el('option', { value: e }, L.NOMBRES[e])))
  tipo.value = x?.e ?? 'break'
  const enCurso = x?.abierto && clave === hoy()
  const [ini, lIni] = campo('Inicio', { type: 'time', step: 1, required: true, value: x ? L.hora(x.ini) : '' })
  const [fin, lFin] = campo(enCurso ? 'Fin (vacío = en curso)' : 'Fin', { type: 'time', step: 1, required: !enCurso, value: x && !x.abierto ? L.hora(x.fin) : '' })
  const [nota, lNota] = campo('Nota (opcional)', { type: 'text', maxLength: 200, value: x?.nota ?? '', placeholder: 'Reinicié el módem' })
  const guardar = () => {
    const v = { e: tipo.value, ini: L.momento(clave, ini.value), fin: fin.value ? L.momento(clave, fin.value) : null, nota: nota.value.trim() }
    cambiarDia(clave, 'Cambio guardado.', (m) => (x ? L.editarTramo(m, i, v, Date.now()) : L.agregarTramo(m, v, Date.now())))
  }
  const quitar = x && x.e !== 'fuera' && boton(x.e === 'trabajo' ? 'Quitar tramo' : 'Quitar pausa', () => {
    $('dlgForm').close()
    cambiarDia(clave, x.e === 'trabajo' ? 'Tramo quitado.' : 'Pausa quitada: ahora cuenta como trabajado.', (m) => L.quitarTramo(m, i))
  })
  abrirForm(`${x ? 'Corregir' : 'Agregar'} tramo · ${fechaTexto(clave)}`, [el('label', {}, 'Tipo', tipo), el('div', { className: 'par' }, lIni, lFin), lNota], guardar, quitar)
}

function horasDe(input) {
  const ms = L.leerHoras(input.value)
  if (Number.isNaN(ms)) throw new Error('Escribe las horas así: 8, 8.5 u 8:30.')
  return ms
}

function formMetas() {
  const mes = hoy().slice(0, 7)
  const [dia, lDia] = campo('Horas por día', { type: 'text', placeholder: 'Ejemplo: 8 u 8:30', value: L.escribirHoras(datos.metaDia) })
  const [total, lTotal] = campo('Horas por mes para que paguen los breaks', { type: 'text', placeholder: 'Ejemplo: 160', value: L.escribirHoras(L.metaDelMes(datos.metasMes, mes)) })
  abrirForm('Mis metas', [lDia, lTotal, el('p', { className: 'mut' }, 'La meta mensual se aplica desde este mes; los meses pasados conservan la suya.')], () => {
    const metaDia = horasDe(dia)
    const metaMes = horasDe(total)
    cambiar((d) => {
      d.metaDia = metaDia
      // Guardar null deja este mes sin meta, sin tocar los anteriores.
      if (metaMes !== L.metaDelMes(d.metasMes, mes)) d.metasMes[mes] = metaMes
    })
  })
}

function formMetaHoy() {
  const clave = hoy()
  const [h, lH] = campo('Horas de hoy (vacío = tu meta normal)', { type: 'text', value: L.escribirHoras(datos.dias[clave]?.meta ?? datos.metaDia) })
  abrirForm('Meta solo para hoy', [lH], () => {
    const meta = horasDe(h)
    cambiar((d) => {
      const dia = { marcas: [], ...d.dias[clave] }
      if (meta && meta !== d.metaDia) dia.meta = meta
      else delete dia.meta
      d.dias[clave] = dia
      ponerMarcas(d, clave, dia.marcas)
    })
  })
}

function formOtroDia() {
  const [f, lF] = campo('¿Qué día?', { type: 'date', required: true, max: hoy(), value: hoy() })
  abrirForm('Agregar otro día', [lF], () => {
    const clave = f.value
    setTimeout(() => abrirDia(clave)) // después de cerrar este formulario
  })
}

// ---------- Avisos y actualización ----------
function pintarAvisos() {
  const pendientes = Object.keys(datos.dias).filter((c) => L.faltaLogout(marcasDe(c), c, Date.now())).sort()
  $('avisos').replaceChildren(...pendientes.map((c) => el('div', { className: 'aviso' },
    el('span', {}, `El ${fechaTexto(c, { weekday: 'long', day: 'numeric', month: 'long' })} no marcaste logout. El último tramo no cuenta hasta que pongas la hora.`),
    boton('Poner la hora', () => abrirDia(c)))))
}

let diaPintado
function pintar() {
  vivos = []
  diaPintado = hoy()
  pintarAvisos()
  pintarReloj()
  pintarHoy()
  pintarMetaDia()
  pintarMetaMes()
  pintarHistorial()
  pintarDia()
  latir()
}

function latir() {
  if (hoy() !== diaPintado) return pintar() // pasó la medianoche
  for (const v of vivos) v.fn()
  const e = L.estadoFinal(marcasDe(hoy()))
  document.title = e === 'fuera' ? 'Mi turno' : `${L.duracion(totHoy().trabajo)} · ${ESTADOS[e].titulo}`
}

$('ajustes').onclick = formMetas
window.addEventListener('storage', (ev) => {
  if (ev.key !== LLAVE && ev.key !== null) return
  if ($('dlgForm').open) $('dlgForm').close()
  datos = leer()
  pintar()
})
document.addEventListener('visibilitychange', () => document.hidden || latir())

pintar()
setInterval(latir, 1000)

// Pide al navegador que no borre los datos si le falta espacio.
navigator.storage?.persist?.().catch(() => {})
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('./sw.js').catch(() => {})
