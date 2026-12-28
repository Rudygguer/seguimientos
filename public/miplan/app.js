// Pantallas de Mi plan. Los cálculos están en logica.js; las listas, en comidas.js y ejercicios.js.
import { iniciarApariencia } from './apariencia.js'
import { ALIMENTOS, CONSEJOS, MOMENTOS, nutrientes, OTRAS } from './comidas.js'
import { CUERPO } from './cuerpo.js'
import { ACTIVIDADES, OTRA_ACTIVIDAD, CUIDADOS, EQUIPO, MUSCULOS, musculosDe, PATRONES, videosDe } from './ejercicios.js'
import * as L from './logica.js'
import { pantalla as camino } from './vistas/camino.js'
import { pantalla as lista } from './vistas/lista.js'
import { pantalla as mapa } from './vistas/mapa.js'
import { pantalla as paso } from './vistas/paso.js'
import { pantalla as tarjetas } from './vistas/tarjetas.js'

const LLAVE = 'miplan-v1'
const $ = (s, r = document) => r.querySelector(s)
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const num = (n, d = 0) => Number(n).toLocaleString('es-CO', { maximumFractionDigits: d })
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const hoy = () => L.clave(new Date())
const larga = (k) => L.fecha(k).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })
const corta = (k) => L.fecha(k).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
// "unas 24 semanas (5 meses y 2 semanas)"
const tiempo = (s) => (s < 4 ? `unas ${s} ${s === 1 ? 'semana' : 'semanas'}`.replace('unas 1 ', 'una ') : `unas ${s} semanas (${L.enMeses(s)})`)
const mayus = (t) => t[0].toUpperCase() + t.slice(1)

// ---------- Guardado ----------
let E = null
let danado = false
try {
  const t = localStorage.getItem(LLAVE)
  if (t) {
    E = L.leerCopia(JSON.stringify({ app: 'miplan', datos: JSON.parse(t) }))
    danado = !E
  }
} catch {
  danado = true
}
function guardar() {
  try {
    localStorage.setItem(LLAVE, JSON.stringify(E))
    return true
  } catch {
    avisar('No se pudo guardar: el celular no tiene espacio o el navegador está en modo privado.')
    return false
  }
}

const ui = { tab: 'hoy', dia: hoy(), semana: L.lunes(hoy()), diaMenu: hoy(), compra: 'siete', abiertos: new Set(), form: null, paso: 0, diaEj: hoy(), pasoEj: null, zonaEj: '', pasoAbierto: null, descansa: 0 }

const peso = (k = hoy()) => L.pesoActual(E.pesos, k) ?? E.pesoInicial
const plan = () => L.calcularPlan(E.perfil, peso(), E.ajuste)
const menu = (lun) => L.menuSemana(lun, E.perfil, plan().objetivo, E.platos)
const dia = (k = ui.dia) => (E.dias[k] ||= {})

let reloj
function avisar(t) {
  const x = $('#toast')
  x.textContent = t
  x.hidden = false
  clearTimeout(reloj)
  reloj = setTimeout(() => (x.hidden = true), 4500)
}

// ---------- Piezas ----------
const ICONOS = {
  hoy: ['Hoy', '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'],
  comida: ['Comida', '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 2-4 5-4 9h4"/>'],
  compras: ['Compras', '<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M2 3h3l3 12h11l2-8H6"/>'],
  ejercicio: ['Ejercicio', '<path d="M8 12h8M5 7v10M2 10v4M19 7v10M22 10v4"/>'],
  progreso: ['Progreso', '<path d="M3 4v16h18M7 9l4 5 3-3 6 6"/>'],
  ajustes: ['Ajustes', '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'],
}
const chip = (act, v, t, on, clase = '') => `<button type="button" class="chip ${clase}" data-act="${act}" data-v="${v}" aria-pressed="${on}">${t}</button>`
const check = (act, v, on, nombre) => `<button class="check" data-act="${act}" data-v="${v}" aria-pressed="${on}" aria-label="${esc(nombre)}">✓</button>`
const abierto = (id) => `data-id="${id}" ${ui.abiertos.has(id) ? 'open' : ''}`
const videoReceta = (n) => `<a class="enlace" href="https://www.youtube.com/results?search_query=${encodeURIComponent(`receta ${n} saludable paso a paso`)}" target="_blank" rel="noopener">▶ Videos de la receta</a>`
const ingredientes = (c) => `<ul>${c.items.map((i) => `<li>${ALIMENTOS[i.a].n}: <b>${L.medida(i.a, i.g)}</b>${ALIMENTOS[i.a].med === 'unidad' ? '' : ` <span class="mut">(${num(i.g)} g)</span>`}</li>`).join('')}</ul><p style="margin-bottom:8px">${c.plato.como}</p>${videoReceta(c.plato.n)}`
const botonDia = (act, n, t, off) => `<button data-act="${act}" data-v="${n}" aria-label="${t}" ${off ? 'disabled' : ''}>${n < 0 ? '‹' : '›'}</button>`

// Lo que puede comer, lo que lleva y lo que le queda. `mas` son calorías que está por agregar.
function calorias(k, { mini = false, mas = 0 } = {}) {
  const obj = plan().objetivo
  const lleva = L.totalDia(E.dias[k]).k + mas
  const queda = obj - lleva
  return `<section class="panel tope ${mini ? 'mini' : ''}" aria-label="Calorías del día"><dl class="tres"><div><dt>Puedes comer</dt><dd>${num(obj)}</dd></div><div><dt>${mas ? 'Llevarías' : 'Llevas'}</dt><dd>${num(lleva)}</dd></div><div><dt>${queda < 0 ? 'Te pasas por' : mas ? 'Quedarían' : 'Te quedan'}</dt><dd>${num(Math.abs(queda))}</dd></div></dl>
    <div class="barra ${queda < 0 ? 'pasa' : ''}"><i style="width:${Math.min(100, (lleva / obj) * 100)}%"></i></div><p class="mut chico">Calorías ${k === hoy() ? 'de hoy' : `del ${corta(k)}`}: ${num((lleva / obj) * 100)} %</p></section>`
}

// Círculos de carbohidratos, proteínas y grasas.
function nutrientesDia(t, pl) {
  const circulo = (n, lleva, meta, color) => {
    const falta = meta - lleva
    return `<div><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" class="pista"/><circle cx="50" cy="50" r="42" pathLength="100" class="aro" style="stroke:${color}" stroke-dasharray="${Math.min(100, (lleva / meta) * 100)} 100" ${lleva > 0 ? '' : 'visibility="hidden"'}/><text x="50" y="58" text-anchor="middle">${num((lleva / meta) * 100)}%</text></svg><b>${n}</b><span class="mut chico">${falta >= 0 ? `faltan ${num(falta)} g` : `${num(-falta)} g de más`}</span></div>`
  }
  return `<section class="panel"><h2>Nutrientes de hoy</h2><div class="aros">${circulo('Carbohidratos', t.h, pl.carbos, 'var(--s-carbos)')}${circulo('Proteínas', t.p, pl.proteina, 'var(--s-prote)')}${circulo('Grasas', t.f, pl.grasa, 'var(--s-grasa)')}</div><p class="mut chico">Son aproximados. La proteína es la más importante para no perder músculo.</p></section>`
}

// ---------- Figuras del cuerpo ----------
// Cada músculo se dibuja una sola vez y se reutiliza en todos los ejercicios.
$('#figuras').innerHTML = `<svg>${Object.entries(CUERPO).map(([s, vistas]) => Object.entries(vistas).map(([v, { zonas }]) => `<g id="${s}-${v}">${Object.entries(zonas).map(([z, ds]) => `<g id="${s}-${v}-${z}">${ds.map((d) => `<path d="${d}"/>`).join('')}</g>`).join('')}</g>`).join('')).join('')}</svg>`
const figura = (v, dentro) => `<svg viewBox="${CUERPO[E.perfil.sexo][v].vista}" aria-hidden="true"><use href="#${E.perfil.sexo}-${v}" class="base"/>${dentro}</svg>`
function musculos(id) {
  const s = E.perfil.sexo
  const [fuertes, ayudan] = musculosDe(id)
  const pinta = (v, zs, c) => zs.filter((z) => CUERPO[s][v].zonas[z]).map((z) => `<use href="#${s}-${v}-${z}" class="${c}"/>`).join('')
  const lista = (zs) => zs.map((z) => MUSCULOS[z]).join(', ')
  return `<div class="cuerpos">${[['frente', 'De frente'], ['espalda', 'De espaldas']].map(([v, t]) => `<figure>${figura(v, pinta(v, ayudan, 'ayudaM') + pinta(v, fuertes, 'fuerteM'))}<figcaption>${t}</figcaption></figure>`).join('')}</div>
    <div class="leyenda"><span><i class="m1"></i>Trabaja más: ${lista(fuertes)}</span>${ayudan.length ? `<span><i class="m2"></i>Ayudan: ${lista(ayudan)}</span>` : ''}</div>`
}

// ---------- Instalar en la pantalla de inicio ----------
let invitacion = null // la da Chrome cuando la app se puede instalar
addEventListener('beforeinstallprompt', (ev) => {
  ev.preventDefault()
  invitacion = ev
})
addEventListener('appinstalled', () => {
  invitacion = null
  avisar('¡Listo! Busca el ícono de Mi plan en tu celular.')
})
const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
const esIphone = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1)
const sinInstalar = () => {
  try {
    return instalada() || localStorage.getItem('miplan-sin-instalar') === '1'
  } catch {
    return instalada()
  }
}
const tarjetaInstalar = (cerrable) => `<section class="panel"><div class="fila"><img src="./icono-192.png" alt="" width="48" height="48" style="border-radius:12px"><p class="crece"><b>Ten Mi plan en tu celular</b><br><span class="mut chico">Ábrela desde su ícono, como cualquier app.</span></p></div><div class="fila"><button class="fuerte crece" data-act="instalar">📲 Poner el ícono</button>${cerrable ? '<button data-act="noInstalar">Ahora no</button>' : ''}</div></section>`
async function instalar() {
  if (invitacion) {
    const x = invitacion
    invitacion = null
    x.prompt()
    if ((await x.userChoice).outcome === 'accepted') return
  }
  const pasos = esIphone()
    ? ['Abre esta página en <b>Safari</b>.', 'Toca <b>Compartir</b> (el cuadrado con una flecha hacia arriba).', 'Baja y elige <b>Agregar a inicio</b>.', 'Toca <b>Agregar</b>.']
    : ['Abre esta página en <b>Chrome</b>.', 'Toca el menú <b>⋮</b>, arriba a la derecha.', 'Elige <b>Agregar a la pantalla principal</b> o <b>Instalar app</b>.', 'Confirma.']
  ventana(`<h2>Poner el ícono en tu celular</h2><ol>${pasos.map((x) => `<li>${x}</li>`).join('')}</ol>${esIphone() && E ? '<div class="aviso exigente"><b>Primero guarda una copia</b>En iPhone la app instalada empieza vacía. Guarda la copia aquí y luego, en la app nueva, toca "Ya tengo una copia".<br><button data-act="copia">Guardar copia</button></div>' : ''}<button class="fuerte" data-act="cerrar">Entendido</button>`)
}

const MOTIVOS = {
  embarazo: 'En embarazo o lactancia no se debe hacer dieta para bajar de peso. El menú es para mantenerte bien alimentada; habla con tu médico.',
  alimentario: 'Por tu antecedente, la app no propone comer menos. El menú es para mantener el peso. Un profesional puede acompañarte mejor que una app.',
  bajopeso: 'Tu peso ya está por debajo de lo saludable para tu estatura. La app no propone bajar más; habla con tu médico.',
  meta: '¡Llegaste a tu meta! El menú ahora es para mantener el peso.',
}

// ---------- Hoy ----------
function verHoy() {
  const k = ui.dia
  const d = E.dias[k] || {}
  const pl = plan()
  const t = L.totalDia(d)
  const quedan = pl.objetivo - t.k
  const comidas = menu(L.lunes(k))[k]
  const r = L.rutina(E.perfil, L.etapa(E, k), L.diaSemana(k), E.cambiosEj)
  const esHoy = k === hoy()
  const ultima = Object.keys(E.medidas).sort().at(-1)
  const sinPeso = esHoy && !Object.keys(E.pesos).some((f) => L.diasEntre(f, k) < 3 && f <= k)
  const rev = esHoy ? L.revisar(E, k) : {}
  const copiaVieja = esHoy && L.diasEntre(E.copia || E.inicio, k) >= 14
  return `
  <div class="fila">${botonDia('dia', -1, 'Día anterior', k <= E.inicio)}<h2 class="crece" style="text-align:center">${esHoy ? 'Hoy, ' : ''}${esHoy ? larga(k) : mayus(larga(k))}</h2>${botonDia('dia', 1, 'Día siguiente', esHoy)}</div>
  ${esHoy && !sinInstalar() ? tarjetaInstalar(true) : ''}
  ${rev.estado === 'cambiar' ? `<div class="aviso exigente"><b>Tu plan se puede ajustar</b>Ya pasaron dos semanas.<br><button data-act="tab" data-v="progreso">Ver el ajuste</button></div>` : ''}
  ${calorias(k)}
  ${nutrientesDia(t, pl)}
  ${quedan < -100 ? '<div class="aviso">Un día así no daña el plan. No te saltes comidas para compensar: sigue normal con la próxima.</div>' : ''}
  ${sinPeso ? '<section class="panel"><h2>¿Cuánto pesas hoy?</h2><p class="chico mut">Mejor en la mañana, antes de desayunar.</p><button class="fuerte" data-act="pesar">Anotar mi peso</button></section>' : ''}
  <section class="panel"><h2>Comidas</h2><p class="mut chico">Toca el círculo si comiste el plato sugerido.</p><div>
    ${comidas.map((c) => itemComida(c, d.c?.[c.m])).join('')}
    ${(d.x || []).map((x, i) => `<div class="item"><span></span><div class="fila"><span class="crece">${esc(x.n)}<br><span class="mut chico">Extra, ${num(x.k)} calorías</span></span><button class="plano" data-act="quitarExtra" data-v="${i}" aria-label="Quitar ${esc(x.n)}">Quitar</button></div></div>`).join('')}
  </div><button data-act="otra" data-v="x">+ Agregar algo extra</button></section>
  <section class="panel"><h2>Ejercicio</h2>${barraEj(k)}
    ${r ? `<p>${r.tipo === 'cardio' ? `Cardio: ${r.nombre}` : `Fuerza: ${r.lista.length} ejercicios`}, ${r.minutos} minutos</p>
    <div class="fila"><button class="${d.fin ? '' : 'fuerte'}" data-act="fin">${d.fin ? '✓ Rutina cumplida' : 'Ya la hice'}</button><button class="plano" data-act="verRutina" data-v="${k}">Ver rutina</button></div>`
      : '<p>Día de descanso. Descansar también hace parte del plan.</p>'}
    ${listaEj([k])}<button data-act="otroEj">+ Agregar otro ejercicio</button>
  </section>
  <section class="panel dos">
    <div><h2>Agua</h2><p>${d.agua || 0} de 8 vasos</p><div class="fila"><button data-act="agua" data-v="-1" aria-label="Quitar un vaso" ${d.agua ? '' : 'disabled'}>−</button><button data-act="agua" data-v="1" aria-label="Sumar un vaso">+</button></div></div>
    <div><h2>Pasos</h2><p>${d.pasos ? num(d.pasos) : 'Sin anotar'}</p><button data-act="pasos">Anotar</button></div>
  </section>
  <div class="aviso"><b>Consejo del día</b>${CONSEJOS[Math.floor(L.fecha(k) / 86400000) % CONSEJOS.length]}</div>
  <section class="panel"><h2>Revisión</h2><p>${ultima ? `Última: ${corta(ultima)}.` : 'Todavía no has anotado tus medidas.'} Hazla cada dos semanas.</p><button class="${!ultima || L.diasEntre(ultima, hoy()) >= 14 ? 'fuerte' : ''}" data-act="revision">Anotar peso y medidas</button></section>
  ${copiaVieja ? '<div class="aviso"><b>Guarda una copia de tus datos</b>Si cambias de celular o borras el navegador, la copia te salva el progreso.<br><button data-act="copia">Guardar copia</button></div>' : ''}`
}

function barraEj(k) {
  const d = L.ejercicioDia(E, k)
  const s = L.ejercicioSemana(E, k)
  const barra = (t, x) => `<div><p class="chico">${t}: <b>${num(x.lleva)}${x.meta ? ` de ${num(x.meta)}` : ''} minutos</b></p><div class="barra"><i style="width:${x.meta ? Math.min(100, (x.lleva / x.meta) * 100) : x.lleva ? 100 : 0}%"></i></div></div>`
  return `${d.meta || d.lleva ? barra(k === hoy() ? 'Hoy' : 'Ese día', d) : ''}${barra(L.lunes(k) === L.lunes(hoy()) ? 'Esta semana' : 'Esa semana', s)}`
}

function itemComida(c, hecho) {
  const nom = MOMENTOS[c.m]
  const botones = `<div class="dos juntos"><button data-act="sugeridos" data-v="${ui.dia}|${c.m}">Ver platos sugeridos</button><button data-act="otra" data-v="${c.m}">Anotar lo que comí</button></div>`
  if (hecho) return `<div class="item hecho">${check('comer', c.m, true, `Desmarcar ${nom}`)}<div><span class="mut chico">${nom}, ${num(hecho.k)} calorías</span><br><span class="nombre">${esc(hecho.n)}</span><br><button class="plano" data-act="otra" data-v="${c.m}">Editar o agregar</button></div></div>`
  if (!c.plato) return `<div class="item"><span></span><div><span class="mut chico">${nom}</span><br>No hay platos con los alimentos que elegiste.${botones}</div></div>`
  return `<div class="item">${check('comer', c.m, false, `Marcar ${nom} como comido`)}<div><span class="mut chico">${nom}, ${num(c.k)} calorías</span><br><b class="nombre">${c.plato.n}</b>
    <details ${abierto(`h${c.m}`)}><summary>Cantidades y preparación</summary>${ingredientes(c)}</details>${botones}</div></div>`
}

// ---------- Comida ----------
function verComida() {
  const m = menu(ui.semana)
  if (!m[ui.diaMenu]) ui.diaMenu = ui.semana
  const cs = m[ui.diaMenu]
  const actual = L.lunes(hoy())
  return `${calorias(hoy())}
  <div class="fila">${chip('semana', actual, 'Esta semana', ui.semana === actual)}${chip('semana', L.sumar(actual, 7), 'Próxima semana', ui.semana !== actual)}</div>
  <section class="panel">
    <div class="chips">${Object.keys(m).map((k) => chip('diaMenu', k, DIAS[L.diaSemana(k)].slice(0, 3), k === ui.diaMenu)).join('')}</div>
    <h2>${mayus(larga(ui.diaMenu))}</h2>
    <p class="mut chico">${num(cs.reduce((s, c) => s + c.k, 0))} calorías y ${num(cs.reduce((s, c) => s + c.p, 0))} g de proteína, aproximado</p>
    <div>${cs.map((c) => `<div class="item" style="grid-template-columns:minmax(0,1fr)"><div><span class="mut chico">${MOMENTOS[c.m]}, ${num(c.k)} calorías</span><br><b>${c.plato ? c.plato.n : 'Sin platos con lo que elegiste'}</b>
      ${c.plato ? `<details ${abierto(`m${c.m}`)}><summary>Cantidades y preparación</summary>${ingredientes(c)}</details><button class="plano" data-act="sugeridos" data-v="${ui.diaMenu}|${c.m}">Ver platos sugeridos</button>` : ''}</div></div>`).join('')}</div>
  </section>
  <button data-act="tab" data-v="compras">🛒 Ver la lista de compras</button>`
}

// ---------- Compras ----------
// El menú de los días que se van a comprar: los próximos 7, o la semana que viene de lunes a domingo.
function menuCompras() {
  const desde = ui.compra === 'prox' ? L.sumar(L.lunes(hoy()), 7) : hoy()
  const m = { ...menu(L.lunes(desde)), ...menu(L.sumar(L.lunes(desde), 7)) }
  return Object.fromEntries(Array.from({ length: 7 }, (_, i) => L.sumar(desde, i)).map((k) => [k, m[k]]))
}
const listaCompras = () => L.compras(menuCompras(), E.personas || 1)
// Una marca dura 7 días: después, lo comprado ya se acabó.
const comprado = (id) => {
  const f = E.comprado?.[`${ui.compra}|${id}`]
  return !!f && L.diasEntre(f, hoy()) < 7
}
function verCompras() {
  const m = menuCompras()
  const ks = Object.keys(m)
  const lista = listaCompras()
  const propias = E.propias || []
  const ids = [...Object.values(lista).flat().map((x) => x.a), ...propias.map((n) => `+${n}`)]
  const listos = ids.filter(comprado).length
  const casilla = (id, t) => `<label class="linea-check"><input type="checkbox" data-compra="${esc(id)}" ${comprado(id) ? 'checked' : ''}><span class="crece">${t}</span></label>`
  const enLista = new Set(ids)
  const otras = Object.entries(ALIMENTOS).filter(([a, x]) => !enLista.has(a) && !E.perfil.noComo.includes(a) && !propias.includes(x.n))
  const platos = [...new Set(Object.values(m).flat().filter((c) => c.plato).map((c) => c.plato.n))]
  return `<div class="fila">${chip('compra', 'siete', 'Próximos 7 días', ui.compra === 'siete')}${chip('compra', 'prox', 'Próxima semana', ui.compra === 'prox')}</div>
  <section class="panel"><h2>Para comer del ${corta(ks[0])} al ${corta(ks.at(-1))}</h2>
    <label>¿Para cuántas personas?<select id="personas">${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}" ${n === (E.personas || 1) ? 'selected' : ''}>${n === 1 ? 'Solo yo' : `${n} personas`}</option>`).join('')}</select>${(E.personas || 1) > 1 ? '<small>Calcula porciones iguales a las tuyas para todos. Si alguien come más, compra un poco más.</small>' : ''}</label>
    <div class="barra"><i style="width:${ids.length ? (listos / ids.length) * 100 : 0}%"></i></div><p class="mut chico">${listos} de ${ids.length} listos. Marca lo que ya tienes en casa.</p></section>
  ${Object.entries(lista).map(([g, xs]) => `<section class="panel lista-c"><h2>${g}</h2><div>${xs.map((x) => casilla(x.a, `${x.n}: <b>${x.cuanto}</b>`)).join('')}</div></section>`).join('') || '<section class="panel"><p>No hay platos en tu menú con los alimentos que elegiste. Cámbialos en Ajustes.</p></section>'}
  <section class="panel lista-c"><h2>Lo que tú agregues</h2>${propias.length ? `<div>${propias.map((n, i) => `<div class="fila"><div class="crece">${casilla(`+${n}`, esc(n))}</div><button class="plano" data-act="quitarPropia" data-v="${i}" aria-label="Quitar ${esc(n)}">Quitar</button></div>`).join('')}</div>` : ''}
    <div class="fila"><input id="propia" class="crece" maxlength="50" autocomplete="off" placeholder="Café, sal, jabón…" aria-label="Agregar a la lista" style="width:auto"><button data-act="agregarPropia">Agregar</button></div></section>
  ${otras.length ? `<section class="panel"><h2>También puedes comer</h2><p class="mut chico">Van bien con tu plan y no están en el menú de esos días. Toca uno para sumarlo a la lista.</p><div class="chips">${otras.map(([a, x]) => `<button class="chip" data-act="sumarOtra" data-v="${a}">+ ${x.n}</button>`).join('')}</div></section>` : ''}
  <section class="panel"><details ${abierto('pc')}><summary>Ver los platos de esos días</summary><ul>${platos.map((n) => `<li>${n}</li>`).join('')}</ul></details><p class="mut chico">Las cantidades son para comprar en crudo y son aproximadas. Si cambias un plato, la lista cambia.</p>
    <div class="dos"><button data-act="compartirLista">Compartir lista</button><button data-act="desmarcar" ${listos ? '' : 'disabled'}>Desmarcar todo</button></div></section>`
}

// ---------- Ejercicio ----------
// La base es común: qué ejercicios tocan, cuáles van hechos y su detalle. La forma de mostrarlos está en vistas/.
function semanaEj() {
  const { dias, meta, lleva } = L.ejercicioSemana(E, hoy())
  const falta = meta - lleva
  const v = dias.find((d) => d.k === ui.diaEj)
  const queDia = ui.diaEj === hoy() ? 'Hoy' : mayus(corta(ui.diaEj))
  return `<section class="panel semana"><div class="fila"><h2 class="crece">Tu semana</h2><span class="mut chico">${num(lleva)} de ${min(num(meta))}</span></div>
    <div class="barra"><i style="width:${meta ? Math.min(100, (lleva / meta) * 100) : lleva ? 100 : 0}%"></i></div>
    <div class="dias7">${dias.map((d, i) => {
      const ok = d.lleva && d.lleva >= d.meta
      return `<button class="${ok ? 'ok' : d.meta ? 'toca' : ''} ${d.k === ui.diaEj ? 'es' : ''}" data-act="diaEj" data-v="${d.k}" aria-pressed="${d.k === ui.diaEj}" aria-label="${DIAS[i]}: ${d.lleva ? `${num(d.lleva)} minutos hechos` : E.perfil.dias.includes(i) ? 'toca rutina' : 'descanso'}">${ok ? '✓' : DIAS[i][0]}</button>`
    }).join('')}</div>
    <p class="mut chico">${falta > 0 ? `Te faltan ${min(num(falta))} para la meta.` : meta ? '¡Meta de la semana cumplida!' : 'Esta semana no te toca rutina.'} ${queDia}: ${v?.meta ? `${num(v.lleva)} de ${v.meta}` : v?.lleva ? `${num(v.lleva)} minutos` : 'sin minutos'}.</p></section>`
}

// La rutina de un día como una lista de pasos, del calentamiento al estiramiento.
function pasosDe(k) {
  const dow = L.diaSemana(k)
  const r = L.rutina(E.perfil, L.etapa(E, k), dow, E.cambiosEj)
  if (!r) return null
  const medio = r.tipo === 'cardio'
    ? [{ id: r.cardio.id, x: r.cardio, n: r.cardio.n, series: r.vueltas, unidad: 'Vuelta', corta: `${min(r.suave)} suave y ${min(r.fuerte)} fuerte`, dosis: `${r.vueltas} ${r.vueltas === 1 ? 'vuelta' : 'vueltas'} de ${min(r.suave + r.fuerte)}`, como: `En cada vuelta: ${min(r.suave)} de ${r.cardio.suave} y ${min(r.fuerte)} de ${r.cardio.fuerte}. En la parte fuerte deberías poder decir frases cortas, pero no cantar.`, cambio: `${dow}-0` }]
    : r.lista.map((e) => ({ id: e.x.id, x: e.x, n: e.x.n, series: parseInt(e.dosis), unidad: 'Serie', corta: e.dosis.replace(/^\d+ series de /, ''), dosis: e.dosis, como: e.x.como, cambio: `${dow}-${e.i}`, descanso: true }))
  const pasos = [
    { id: 'calentar', n: 'Calentar', icono: '🔥', series: 1, corta: min(r.calentar), dosis: min(r.calentar), como: 'Marcha suave en el puesto y círculos con los brazos y la cadera.' },
    ...medio,
    { id: 'estirar', n: 'Estirar', icono: '🧘', series: 1, corta: min(r.cerrar), dosis: min(r.cerrar), como: 'Estira suave piernas, pecho y espalda, de 20 a 30 segundos cada parte. No debe doler.' },
  ].map((p, i) => ({ ...p, i }))
  return { r, pasos }
}
const puedeMarcar = (k) => k <= hoy() && k >= E.inicio

function musculoGrande(id) {
  const s = E.perfil.sexo
  const [fuertes, ayudan] = musculosDe(id)
  const v = CUERPO[s].frente.zonas[fuertes[0]] ? 'frente' : 'espalda'
  const pinta = (zs, c) => zs.filter((z) => CUERPO[s][v].zonas[z]).map((z) => `<use href="#${s}-${v}-${z}" class="${c}"/>`).join('')
  return figura(v, pinta(ayudan, 'ayudaM') + pinta(fuertes, 'fuerteM')).replace('<svg', '<svg class="recorte"')
}
// Acerca cada dibujo pequeño a los músculos que trabaja. Solo se puede medir cuando ya está en la pantalla.
function recortar() {
  for (const g of document.querySelectorAll('svg.recorte')) {
    const bs = [...g.querySelectorAll('.fuerteM')].map((u) => u.getBBox())
    if (!bs.length) continue
    const x = Math.min(...bs.map((b) => b.x)), X = Math.max(...bs.map((b) => b.x + b.width))
    const y = Math.min(...bs.map((b) => b.y)), Y = Math.max(...bs.map((b) => b.y + b.height))
    const lado = Math.max(X - x, Y - y, 220) * 1.25
    g.setAttribute('viewBox', `${(x + X) / 2 - lado / 2} ${(y + Y) / 2 - lado / 2} ${lado} ${lado}`)
  }
}

const VISTAS = {
  paso: ['Paso a paso', 'Un ejercicio a la vez, en grande', paso],
  lista: ['Lista para marcar', 'Toda la rutina, con un círculo para marcar', lista],
  tarjetas: ['Tarjetas', 'Cuadros con el dibujo del músculo', tarjetas],
  mapa: ['Mapa del cuerpo', 'Los músculos se ponen verdes al trabajarlos', mapa],
  camino: ['Camino', 'De parada en parada, como un juego', camino],
}
const vista = () => (Object.hasOwn(VISTAS, E.vistaEj) ? E.vistaEj : 'paso')

function verEjercicio() {
  const k = ui.diaEj
  const et = L.etapa(E)
  const hay = pasosDe(k)
  const otras = `<section class="panel"><h2>¿Hiciste otra cosa?</h2><p class="mut chico">Nadar, caminadora, bailar, un partido… Aquí salen los últimos 7 días.</p>${listaEj(ultimos7(), true)}<button data-act="otroEj">+ Agregar otro ejercicio</button></section>`
  let cuerpo
  if (hay) {
    const d = E.dias[k]
    const puede = puedeMarcar(k)
    const lleva = (p) => L.seriesHechas(d, p)
    const hecho = (p) => lleva(p) >= p.series
    cuerpo = VISTAS[vista()][2]({
      ...hay, k, puede, lleva, hecho, ui, esc, num, min, mayus, musculosDe, MUSCULOS, videosDe, chip,
      total: hay.pasos.length,
      hechos: hay.pasos.filter(hecho).length,
      titulo: `${k === hoy() ? 'Hoy' : DIAS[L.diaSemana(k)]}: ${hay.r.tipo === 'cardio' ? 'cardio' : 'fuerza'}, ${min(hay.r.minutos)}`,
      semana: semanaEj(),
      marca: (p) => `<button class="check" data-act="marcarEj" data-v="${p.i}" aria-pressed="${hecho(p)}" aria-label="${esc(p.n)}: hecho" ${puede ? '' : 'disabled'}>✓</button>`,
      dibujo: (p) => (p.x ? musculoGrande(p.x.id) : `<span class="icono" aria-hidden="true">${p.icono}</span>`),
      musculos: (p) => (p.x ? musculos(p.x.id) : ''),
      botonesSerie: (p) => botonesSerie(p, k),
      zonas: (v) => Object.keys(CUERPO[E.perfil.sexo][v].zonas),
      figura: (v, colores) => figura(v, Object.entries(colores).map(([z, c]) => (CUERPO[E.perfil.sexo][v].zonas[z] ? `<use href="#${E.perfil.sexo}-${v}-${z}" class="${c}"/>` : '')).join('')),
      aviso: puede ? '' : `<p class="aviso">${k > hoy() ? 'Este día todavía no llega. Puedes mirar la rutina y marcarla ese día.' : 'Este día fue antes de empezar tu plan.'}</p>`,
      descanso: '<div class="aviso descanso" role="timer" hidden></div>',
    })
  } else {
    const prox = Array.from({ length: 7 }, (_, i) => L.sumar(k, i + 1)).find((f) => E.perfil.dias.includes(L.diaSemana(f)))
    cuerpo = `${semanaEj()}<section class="panel"><h2>${k === hoy() ? 'Hoy' : mayus(larga(k))}: descanso</h2><p>Descansar también hace parte del plan. ${prox ? `La próxima rutina es el ${larga(prox)}.` : ''}</p></section>`
  }
  return `${E.perfil.salud.includes('condicion') || E.perfil.salud.includes('embarazo') ? '<div class="aviso exigente"><b>Antes de empezar</b>Pregúntale a tu médico si estos ejercicios te sirven.</div>' : ''}
  <button data-act="elegirVista" aria-haspopup="dialog">Vista: <b>${VISTAS[vista()][0]}</b> <span aria-hidden="true">▾</span></button>
  ${cuerpo}
  ${otras}
  <section class="panel"><p class="chico mut">Llevas ${et.n} ${et.n === 1 ? 'semana cumplida' : 'semanas cumplidas'}. Cada una sube un poco las repeticiones, y cada cuatro cambian los ejercicios.</p><button data-act="editar" data-v="2">Cambiar días, tiempo o equipo</button></section>
  <div class="aviso">Si sientes dolor en el pecho, mareo o dolor fuerte en una articulación, para y busca atención médica.</div>`
}

function botonesSerie(p, k) {
  const lleva = L.seriesHechas(E.dias[k], p)
  if (p.series < 2) return ''
  return `<div class="chips series">${Array.from({ length: p.series }, (_, n) => `<button class="chip" data-act="marcarSerie" data-v="${p.i}|${n + 1}" aria-pressed="${n < lleva}" ${puedeMarcar(k) ? '' : 'disabled'}>${n < lleva ? '✓ ' : ''}${p.unidad} ${n + 1}</button>`).join('')}</div>`
}

// Todo sobre un ejercicio, en una ventana.
function ventanaPaso(i) {
  ui.pasoAbierto = i
  const k = ui.diaEj
  const p = pasosDe(k).pasos[i]
  const ya = L.seriesHechas(E.dias[k], p) >= p.series
  ventana(`<div class="fila"><h2 class="crece">${p.n}</h2>${cerrar}</div><p>${p.x?.zona ? `${PATRONES[p.x.zona]}: ` : ''}<b>${p.dosis}</b></p>${p.x ? musculos(p.x.id) : `<p class="icono" aria-hidden="true">${p.icono}</p>`}<p>${p.como}</p>
    ${botonesSerie(p, k)}<div class="aviso descanso" role="timer" hidden></div>
    ${p.x ? `<div class="dos juntos"><a class="enlace" href="${videosDe(p.x)}" target="_blank" rel="noopener">▶ Ver videos</a><button data-act="cambiarEj" data-v="${p.cambio}">Cambiar ejercicio</button></div>` : ''}
    ${puedeMarcar(k) ? `<button class="${ya ? '' : 'fuerte'}" data-act="listoPaso" data-v="${i}">${ya ? 'Quitar la marca' : '✓ Marcar como hecho'}</button>` : ''}`)
  contar()
}
function anotarSerie(i, n) {
  const k = ui.diaEj
  if (!puedeMarcar(k)) return
  const { pasos } = pasosDe(k)
  const d = (E.dias[k] ||= {})
  const antes = L.seriesHechas(d, pasos[i])
  const termino = L.marcarSeries(d, pasos, i, n)
  ui.descansa = n > antes && !termino && pasos[i].descanso ? Date.now() + 45000 : 0
  guardar()
  pintar()
  if (termino) avisar('¡Bien hecho! Rutina cumplida.')
}

// Cuenta regresiva del descanso entre series.
function contar() {
  const faltan = Math.ceil((ui.descansa - Date.now()) / 1000)
  if (ui.descansa && faltan <= 0) {
    ui.descansa = 0
    navigator.vibrate?.(300)
  }
  document.querySelectorAll('.descanso').forEach((x) => {
    x.hidden = !ui.descansa
    x.innerHTML = ui.descansa ? `<b>Descansa ${faltan} segundos</b>Respira y toma agua si quieres.` : ''
  })
}
setInterval(() => ui.descansa && contar(), 500)

const ultimos7 = () => Array.from({ length: 7 }, (_, i) => L.sumar(hoy(), -i)).filter((k) => k >= E.inicio)
// Lo que se hizo aparte de la rutina.
function listaEj(ks, conDia) {
  const t = ks.flatMap((k) => (E.dias[k]?.ej || []).map((x, i) => `<div class="item"><span></span><div class="fila"><span class="crece"><b>${esc(x.n)}</b><br><span class="mut chico">${conDia ? `${k === hoy() ? 'Hoy' : corta(k)}: ` : ''}${min(num(x.min))}, unas ${num(x.k)} calorías gastadas</span></span><button class="plano" data-act="quitarEj" data-v="${k}|${i}" aria-label="Quitar ${esc(x.n)}">Quitar</button></div></div>`)).join('')
  return t && `<div>${t}</div>`
}
const min = (n) => `${n} ${Number(n) === 1 ? 'minuto' : 'minutos'}`
const cardio = (r, i) => `<p><b>Repite ${r.vueltas} ${r.vueltas === 1 ? 'vez' : 'veces'}:</b> ${min(r.suave)} de ${r.cardio.suave} y ${min(r.fuerte)} de ${r.cardio.fuerte}.</p>${musculos(r.cardio.id)}<p class="chico mut">En la parte fuerte deberías poder decir frases cortas, pero no cantar.</p><div class="dos juntos"><a class="enlace" href="${videosDe(r.cardio)}" target="_blank" rel="noopener">▶ Ver videos</a><button data-act="cambiarEj" data-v="${i}-0">Cambiar actividad</button></div>`

// ---------- Progreso ----------
function verProgreso() {
  const ks = Object.keys(E.pesos).sort()
  const pl = plan()
  const bajo = E.pesoInicial - peso()
  const semana = ultimos7()
  const extra = semana.flatMap((k) => E.dias[k]?.ej || [])
  const anot = semana.filter((k) => L.diaAnotado(E.dias[k], E.perfil)).length
  const rut = semana.filter((k) => E.dias[k]?.fin).length
  const tocaban = semana.filter((k) => E.perfil.dias.includes(L.diaSemana(k))).length
  return `<section class="panel"><dl class="dos">
      <div class="cifra"><dt>Peso promedio (7 días)</dt><dd>${num(peso(), 1)} kg</dd></div>
      <div class="cifra"><dt>${bajo >= 0 ? 'Has bajado' : 'Has subido'}</dt><dd>${num(Math.abs(bajo), 1)} kg</dd></div>
      <div class="cifra"><dt>Meta</dt><dd>${num(E.perfil.meta, 1)} kg</dd></div>
      <div class="cifra"><dt>Llegarías hacia</dt><dd>${pl.semanas ? mayus(L.fecha(L.sumar(hoy(), pl.semanas * 7)).toLocaleDateString('es-CO', { month: 'short', year: 'numeric' })) : 'Mantener'}</dd></div>
    </dl>${pl.semanas ? `<p>A este ritmo te faltan ${tiempo(pl.semanas)}.</p>` : ''}<div class="fila"><button class="fuerte" data-act="revision">Anotar revisión</button><button data-act="pesar">Solo el peso</button></div></section>
  <section class="panel"><h2>Tu peso en kilos</h2>${ks.length > 1 ? grafica(ks) : '<p class="mut">Cuando anotes tu peso dos días verás aquí la gráfica.</p>'}
    ${ks.length ? `<details ${abierto('tp')}><summary>Ver todos los pesos</summary><table><tr><th>Fecha</th><th>Peso</th><th></th></tr>${[...ks].reverse().map((k) => `<tr><td>${corta(k)}</td><td>${num(E.pesos[k], 1)} kg</td><td><button class="plano" data-act="borrarPeso" data-v="${k}">Borrar</button></td></tr>`).join('')}</table></details>` : ''}</section>
  ${revision()}
  <section class="panel"><h2>Tu semana</h2>${barrasSemana()}<h3>Últimos 7 días</h3><p>Comidas anotadas: <b>${anot} de ${semana.length} días</b></p><p>Rutinas cumplidas: <b>${rut} de ${tocaban}</b></p>${extra.length ? `<p>Otros ejercicios: <b>${min(extra.reduce((s, x) => s + x.min, 0))}</b></p>` : ''}</section>
  ${medidas()}
  ${escalaImc()}`
}

function revision() {
  if (plan().motivo) return ''
  const r = L.revisar(E, hoy())
  const datos = r.real === undefined ? '' : `<p>En estas semanas ${r.real >= 0 ? 'bajaste' : 'subiste'} unos <b>${num(Math.abs(r.real), 1)} kg por semana</b>; el plan esperaba ${num(r.esperado, 1)}.</p>`
  const t = {
    falta: () => `<p>${r.dias ? `Faltan ${r.dias} ${r.dias === 1 ? 'día' : 'días'}. ` : 'Faltan pesos anotados. '}Anota tu peso al menos 3 veces por semana para que la app compare lo esperado con lo real y corrija tus calorías.</p>`,
    bien: () => '<p>Vas como se esperaba. No hay que cambiar nada.</p><button class="fuerte" data-act="revisado">Entendido</button>',
    registrar: () => '<p>Antes de quitarte comida, anota lo que comes la mayoría de los días. Casi siempre la diferencia está en lo que no se anota: bebidas, aceite o picoteo.</p>',
    minimo: () => '<p>Tus calorías ya están en el mínimo, así que no conviene comer menos. Ayuda más caminar un poco cada día, o consultar con un nutricionista.</p><button data-act="revisado">Entendido</button>',
    cambiar: () => `${r.rapido ? '<p>Es demasiado rápido para tu salud. Si no lo buscaste, consulta con tu médico.</p>' : ''}<p>Propuesta: comer <b>${Math.abs(r.cambio)} calorías ${r.cambio > 0 ? 'más' : 'menos'}</b> al día, aproximadamente.</p><div class="fila"><button class="fuerte" data-act="ajustar" data-v="${r.cambio}">Aplicar</button><button data-act="revisado">Dejar como está</button></div>`,
  }[r.estado]()
  return `<section class="panel"><h2>Ajuste cada dos semanas</h2>${datos}${t}</section>`
}

// Calorías de lunes a domingo contra el límite del día.
function barrasSemana() {
  const obj = plan().objetivo
  const lun = L.lunes(hoy())
  const dias = Array.from({ length: 7 }, (_, i) => ({ k: L.sumar(lun, i), t: L.totalDia(E.dias[L.sumar(lun, i)]).k, fin: E.dias[L.sumar(lun, i)]?.fin || E.dias[L.sumar(lun, i)]?.ej?.length }))
  const W = 340, H = 170, base = 120, alto = 90
  const tope = Math.max(obj * 1.15, ...dias.map((d) => d.t))
  const y = (v) => base - (v / tope) * alto
  const barra = (d, i) => {
    const x = i * 48 + 14
    const a = Math.max(5, base - y(d.t))
    return `${d.t ? `<path d="M${x} ${base}v${-(a - 4)}q0 -4 4 -4h16q4 0 4 4v${a - 4}z" fill="var(--barra)"/><text x="${x + 12}" y="${base - a - 5}" text-anchor="middle">${num(d.t)}</text>` : ''}<text x="${x + 12}" y="${base + 18}" text-anchor="middle" ${d.k === hoy() ? 'style="fill:var(--txt);font-weight:700"' : ''}>${DIAS[i].slice(0, 2)}</text>${d.fin ? `<text x="${x + 12}" y="${base + 38}" text-anchor="middle" style="fill:var(--txt)">✓</text>` : ''}`
  }
  return `<div class="graf"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${dias.filter((d) => d.t || d.fin).map((d) => `${DIAS[L.diaSemana(d.k)]}: ${num(d.t)} calorías${d.fin ? ', con ejercicio' : ''}`).join('. ') || 'Todavía no hay comidas anotadas esta semana'}"><line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--linea)"/>${dias.map(barra).join('')}<line x1="0" x2="${W}" y1="${y(obj)}" y2="${y(obj)}" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="6 4"/></svg></div><p class="mut chico">La línea punteada es tu límite: ${num(obj)} calorías. El ✓ es un día en que hiciste ejercicio.</p>`
}

function escalaImc() {
  if (['embarazo', 'alimentario'].includes(plan().motivo)) return ''
  const v = L.imc(peso(), E.perfil.estatura)
  const tramos = [[15, 18.5, 'Bajo peso', '#257de0'], [18.5, 25, 'Saludable', '#008a17'], [25, 30, 'Sobrepeso', '#f2a600'], [30, 40, 'Obesidad', '#ec4647']]
  const x = (n) => ((Math.min(40, Math.max(15, n)) - 15) / 25) * 320 + 10
  const cual = tramos.find(([, b]) => v < b) || tramos.at(-1)
  return `<section class="panel"><h2>Índice de masa corporal (IMC)</h2><p><b>${num(v, 1)}</b>: ${cual[2].toLowerCase()}</p>
    <div class="graf"><svg viewBox="0 0 340 52" role="img" aria-label="IMC ${num(v, 1)}, en una escala de 15 a 40">${tramos.map(([a, b, , c]) => `<rect x="${x(a) + 1}" y="16" width="${x(b) - x(a) - 2}" height="10" rx="3" fill="${c}"/>`).join('')}<path d="M${x(v)} 14l-6 -10h12z" fill="var(--txt)"/>${[18.5, 25, 30].map((n) => `<text x="${x(n)}" y="44" text-anchor="middle">${num(n, 1)}</text>`).join('')}</svg></div>
    <p class="mut chico">Compara tu peso con tu estatura. No distingue músculo de grasa, así que mira también tu cintura.</p></section>`
}

let puntosGraf = []
function grafica(ks) {
  const W = 340, H = 210, iz = 34, de = 10, ar = 26, ab = 24
  const desde = ks.find((k) => L.diasEntre(k, ks.at(-1)) <= 120)
  const xs = ks.filter((k) => k >= desde)
  const prom = xs.map((k) => L.pesoActual(E.pesos, k))
  const meta = E.perfil.meta
  const pesos = xs.map((k) => E.pesos[k])
  // La meta solo se dibuja cuando está cerca: si no, aplasta la línea y no se ve el avance.
  const cerca = Math.min(...pesos) - meta < 4 && meta - Math.max(...pesos) < 4
  const vals = cerca ? [...pesos, meta] : pesos
  const crudo = (Math.max(...vals) - Math.min(...vals)) / 3 || 1
  const paso = [1, 2, 5, 10, 20, 50].find((p) => p >= crudo) || 100
  const lo = Math.floor((Math.min(...vals) - 0.3) / paso) * paso
  const hi = Math.ceil((Math.max(...vals) + 0.3) / paso) * paso
  const total = L.diasEntre(xs[0], xs.at(-1)) || 1
  const X = (k) => iz + 6 + (L.diasEntre(xs[0], k) / total) * (W - iz - de - 12)
  const Y = (v) => ar + ((hi - v) / (hi - lo)) * (H - ar - ab)
  puntosGraf = xs.map((k, i) => ({ x: X(k) / W, k, v: E.pesos[k], p: prom[i] }))
  const rayas = []
  for (let v = lo; v <= hi; v += paso) rayas.push(`<line x1="${iz}" x2="${W - de}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--linea)"/><text x="${iz - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`)
  return `<div class="leyenda"><span><i style="width:18px;height:3px;background:var(--verde)"></i>Promedio de 7 días</span><span><i style="width:9px;height:9px;border-radius:50%;background:var(--mut);opacity:.6"></i>Peso del día</span></div>
  <div class="graf" id="graf"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Peso entre ${corta(xs[0])} y ${corta(xs.at(-1))}: de ${num(prom[0], 1)} a ${num(prom.at(-1), 1)} kilos.">
    ${rayas.join('')}
    ${cerca ? `<line x1="${iz}" x2="${W - de}" y1="${Y(meta)}" y2="${Y(meta)}" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${W - de}" y="${Y(meta) - 5}" text-anchor="end">Meta ${num(meta, 1)}</text>` : ''}
    ${xs.map((k) => `<circle cx="${X(k)}" cy="${Y(E.pesos[k])}" r="4" fill="var(--mut)" opacity=".6"/>`).join('')}
    <polyline points="${xs.map((k, i) => `${X(k)},${Y(prom[i])}`).join(' ')}" fill="none" stroke="var(--verde)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    <line id="cursor" y1="${ar}" y2="${H - ab}" stroke="var(--txt)" visibility="hidden"/>
    <text x="${iz}" y="${H - 6}">${corta(xs[0])}</text><text x="${W - de}" y="${H - 6}" text-anchor="end">${corta(xs.at(-1))}</text>
  </svg><div class="dica" hidden></div></div>`
}

// ---------- Ajustes ----------
function verAjustes() {
  const pl = plan()
  const p = E.perfil
  return `<section class="panel"><h2>${p.nombre ? `Plan de ${esc(p.nombre)}` : 'Tu plan'}</h2>
    ${pl.motivo ? `<div class="aviso exigente"><b>Plan para mantener</b>${MOTIVOS[pl.motivo]}</div>` : ''}
    <p>Tu cuerpo gasta unas ${num(pl.gasto)} calorías al día, con el ejercicio incluido. Tu plan es de <b>${num(pl.objetivo)}</b>${pl.ritmo ? `, para bajar unos <b>${num(pl.ritmo, 1)} kg por semana</b>` : ''}.</p>
    ${!pl.motivo && pl.ritmo < p.ritmo ? `<p class="chico">Elegiste ${num(p.ritmo, 1)} kg por semana, pero lo más alto que es seguro para ti ahora es ${num(pl.ritmo, 1)}.</p>` : ''}
    ${E.ajuste ? `<p class="chico mut">Incluye una corrección de ${E.ajuste > 0 ? '+' : '−'}${Math.abs(E.ajuste)} calorías según tu peso real.</p>` : ''}
    <div class="chips">${PASOS.map((x, i) => `<button data-act="editar" data-v="${i}">${x}</button>`).join('')}</div></section>
  <section class="panel"><h2>Copia de seguridad</h2><p>Tus datos están solo en este navegador. Guarda una copia de vez en cuando en Drive, tu correo o tus archivos.</p>
    <p class="mut chico">${E.copia ? `Última copia: ${corta(E.copia)}` : 'Todavía no has guardado una copia.'}</p>
    <button class="fuerte" data-act="copia">Guardar copia</button><button data-act="restaurar">Restaurar una copia</button></section>
  <section class="panel"><h2>Pasar datos a otro equipo</h2><p>Del celular al computador o al revés, con un QR. Los datos del otro equipo <b>se reemplazan</b> por los de este; no se juntan ni se actualizan solos.</p><div class="dos"><button data-act="mostrarQr">Mostrar mi QR</button><button data-act="leerQr">Leer un QR</button></div></section>
  ${instalada() ? '' : tarjetaInstalar(false)}
  <section class="panel"><h2>Ten en cuenta</h2><p class="chico">Las calorías y porciones son aproximadas. Mi plan no reemplaza a un médico ni a un nutricionista. Si tienes una alergia, revisa siempre los ingredientes y las etiquetas.</p></section>
  <button class="plano" style="color:var(--mal)" data-act="borrarTodo">Borrar todos mis datos</button>`
}

// ---------- Perfil ----------
const PASOS = ['Tus datos', 'Tu meta', 'Ejercicio', 'Comida']
const NUEVO = { nombre: '', sexo: '', nacimiento: '', estatura: '', peso: '', meta: '', ritmo: 0.5, actividad: 1, salud: [], dias: [0, 2, 4], minutos: 30, nivel: 1, equipo: [], cuidado: [], comidas: 5, noComo: [] }
const SALUD = {
  condicion: 'Tengo una condición médica o tomo medicamentos (diabetes, presión, tiroides, corazón u otra)',
  embarazo: 'Estoy en embarazo o lactancia',
  alimentario: 'He tenido un trastorno alimentario',
}
const campo = (k, t, ayuda = '', modo = 'decimal') => `<label>${t}<input data-campo="${k}" value="${esc(ui.form[k])}" ${modo ? `inputmode="${modo}"` : 'maxlength="30"'} autocomplete="off">${ayuda ? `<small>${ayuda}</small>` : ''}</label>`
const elegir = (k, t, ops) => `<label>${t}<select data-campo="${k}">${ops.map(([v, n]) => `<option value="${v}" ${String(ui.form[k]) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`
const marcas = (k, ops) => ops.map(([v, n]) => chip('marca', `${k}|${v}`, n, ui.form[k].includes(typeof v === 'number' ? v : String(v)))).join('')

// Pasa lo escrito en el formulario a números.
function leido() {
  const f = ui.form
  const n = Object.fromEntries(['nacimiento', 'estatura', 'peso', 'meta', 'ritmo', 'actividad', 'minutos', 'nivel', 'comidas'].map((k) => [k, L.leerNumero(f[k])]))
  return { ...f, ...n, nombre: f.nombre.trim() }
}

function errorPaso(i) {
  const f = leido()
  if (i === 0) {
    if (!f.sexo) return 'Elige mujer u hombre: cambia el cálculo de calorías.'
    const edad = new Date().getFullYear() - f.nacimiento
    if (!(Number.isInteger(f.nacimiento) && edad >= 0 && edad <= 100)) return 'Escribe el año de nacimiento con cuatro números, por ejemplo 1990.'
    if (edad < 18) return 'Esta app es solo para mayores de 18 años.'
    if (!(f.estatura >= 120 && f.estatura <= 230)) return 'Escribe la estatura en centímetros, por ejemplo 165.'
    if (!(f.peso >= 35 && f.peso <= 300)) return 'Escribe el peso en kilos, por ejemplo 72,5.'
  }
  if (i === 1) {
    if (!(f.meta >= 35 && f.meta <= 300)) return 'Escribe tu peso meta en kilos.'
    const m = L.pesoMinimoSano(f.estatura)
    if (f.meta < m) return `Para tu estatura, un peso por debajo de ${num(m, 1)} kg no es saludable. Elige una meta más alta.`
  }
  if (i === 2 && !f.dias.length) return 'Elige al menos un día.'
  return ''
}

function verForm() {
  const f = ui.form
  const cuerpo = [
    () => `<div class="dos">${campo('nombre', 'Nombre', 'Opcional', '')}${elegir('sexo', 'Sexo', [['', 'Elige'], ['mujer', 'Mujer'], ['hombre', 'Hombre']])}${campo('nacimiento', 'Año de nacimiento', '', 'numeric')}${campo('estatura', 'Estatura (cm)')}${campo('peso', 'Peso de hoy (kg)')}</div>
      ${elegir('actividad', 'Sin contar el ejercicio, tu día es', [[1, 'Casi todo sentado'], [2, 'De pie o caminando a ratos'], [3, 'En movimiento o con trabajo físico']])}
      <div><h3>¿Algo de esto aplica para ti?</h3>${Object.entries(SALUD).map(([k, t]) => `<label class="linea-check"><input type="checkbox" data-salud="${k}" ${f.salud.includes(k) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`,
    () => `${campo('meta', 'Peso al que quieres llegar (kg)', `Lo mínimo saludable para tu estatura es ${num(L.pesoMinimoSano(leido().estatura), 1)} kg.`)}
      <label>¿Cuánto quieres bajar por semana?<output id="ritmoTxt" class="grande"></output><input type="range" data-campo="ritmo" min="0.1" max="1.5" step="0.1" value="${f.ritmo}"></label><div id="ritmo" aria-live="polite"></div>`,
    () => `<div><h3>Días que puedes</h3><div class="chips">${marcas('dias', DIAS.map((n, i) => [i, n.slice(0, 3)]))}</div></div>
      <div class="dos">${elegir('minutos', 'Tiempo por día', [15, 20, 30, 45, 60].map((m) => [m, `${m} minutos`]))}${elegir('nivel', 'Tu nivel', [[1, 'Estoy empezando'], [2, 'Hago a veces'], [3, 'Entreno seguido']])}</div>
      <div><h3>¿Qué tienes para hacer ejercicio?</h3><p class="mut chico">Si no marcas nada, la rutina se hace en casa sin equipo.</p><div class="chips">${marcas('equipo', Object.entries(EQUIPO))}</div></div>
      <div><h3>¿Alguna parte que debas cuidar?</h3><div class="chips">${marcas('cuidado', Object.entries(CUIDADOS))}</div></div>`,
    () => `${elegir('comidas', 'Comidas al día', [[3, '3: desayuno, almuerzo y cena'], [4, '4: con onces'], [5, '5: con media mañana y onces']])}
      <div><h3>Toca lo que NO comes o no consigues</h3><p class="mut chico">Lo tachado no saldrá en el menú.</p></div>
      ${[...new Set(Object.values(ALIMENTOS).map((a) => a.grupo))].map((g) => `<div><h3>${g}</h3><div class="chips">${Object.entries(ALIMENTOS).filter(([, a]) => a.grupo === g).map(([k, a]) => chip('marca', `noComo|${k}`, a.n, f.noComo.includes(k), f.noComo.includes(k) ? 'no' : '')).join('')}</div></div>`).join('')}`,
  ][ui.paso]()
  return `${!E && ui.paso === 0 ? `<p>Llena esto una vez y la app arma tu menú y tu rutina. Todo se queda en este celular.</p>${sinInstalar() ? '' : tarjetaInstalar(true)}<div class="dos"><button data-act="restaurar">Ya tengo una copia</button><button data-act="leerQr">Traer datos con QR</button></div>` : ''}
  <section class="panel"><p class="mut chico">Paso ${ui.paso + 1} de 4</p><h2>${PASOS[ui.paso]}</h2>${cuerpo}<p class="error" id="error" role="alert"></p>
  <div class="fila">${ui.paso > 0 ? '<button data-act="paso" data-v="-1">Atrás</button>' : ''}${E ? '<button data-act="cancelar">Cancelar</button>' : ''}<button class="fuerte crece" data-act="${E ? 'guardarPerfil' : 'paso'}" data-v="1">${E ? 'Guardar' : ui.paso === 3 ? 'Crear mi plan' : 'Siguiente'}</button></div></section>`
}

const NIVELES = { bueno: '✓ Posible y saludable', exigente: '! Posible, pero exigente', riesgoso: '⚠ Riesgoso para la salud', imposible: '✕ No es posible de forma segura' }
function pintarRitmo() {
  const caja = $('#ritmo')
  if (!caja) return
  const f = leido()
  $('#ritmoTxt').textContent = `${num(f.ritmo, 1)} kg`
  if (!(f.meta > 0)) return (caja.innerHTML = '<p class="mut">Escribe tu peso meta para ver si es posible.</p>')
  const ajuste = E?.ajuste || 0
  const motivo = L.sinBajar(f, f.peso)
  if (motivo) return (caja.innerHTML = `<div class="aviso exigente"><b>Plan para mantener</b>${motivo === 'meta' ? 'Tu meta es igual o mayor que tu peso de hoy, así que el menú será para mantenerlo.' : MOTIVOS[motivo]}</div>`)
  const r = L.evaluarRitmo(f, f.peso, f.ritmo, ajuste)
  const pl = L.calcularPlan(f, f.peso, ajuste)
  const llega = pl.semanas ? ` Llegarías a ${num(f.meta, 1)} kg en ${tiempo(pl.semanas)}.` : ''
  const seguro = ['riesgoso', 'imposible'].includes(r.nivel)
    ? r.maximo > 0
      ? `<p>Tu plan se hará con <b>${num(r.maximo, 1)} kg por semana</b>, lo más alto que es seguro para ti: ${num(pl.objetivo)} calorías al día.${llega}</p>`
      : `<p>Con tus datos no conviene recortar comida. El plan usará ${num(pl.objetivo)} calorías; para bajar, suma movimiento y consulta con un nutricionista.</p>`
    : `<p>Serían unas <b>${num(pl.objetivo)} calorías</b> al día.${llega}</p>`
  caja.innerHTML = `<div class="aviso ${r.nivel}"><b>${NIVELES[r.nivel]}</b><p>${r.porque}</p>${seguro}${f.salud.includes('condicion') ? '<p>Muéstrale este plan a tu médico antes de empezar.</p>' : ''}</div>`
}

function guardarPerfil() {
  const { peso: kg, ...p } = leido()
  if (!E) {
    E = { perfil: p, inicio: hoy(), pesoInicial: kg, pesos: { [hoy()]: kg }, medidas: {}, dias: {}, platos: {}, cambiosEj: {}, ajuste: 0, revision: null, copia: null }
    navigator.storage?.persist?.().catch(() => {})
  } else {
    if (p.ritmo !== E.perfil.ritmo || p.actividad !== E.perfil.actividad || p.dias.length !== E.perfil.dias.length || p.minutos !== E.perfil.minutos) E.revision = hoy()
    if (String(ui.form.peso) !== ui.pesoForm) E.pesos[hoy()] = kg
    E.perfil = p
  }
  ui.form = null
}

// ---------- Ventanas ----------
const dlg = $('#dlg')
function ventana(html) {
  $('div', dlg).innerHTML = html
  if (!dlg.open) dlg.showModal()
}
const cerrar = '<button type="button" data-act="cerrar">Cerrar</button>'

function pedirNumero(titulo, ayuda, valor, min, max, usar) {
  ventana(`<h2>${titulo}</h2><p class="mut chico">${ayuda}</p><input id="valor" inputmode="decimal" autocomplete="off" aria-label="${titulo}" value="${valor}"><p class="error" role="alert"></p><div class="fila"><button data-act="cerrar">Cancelar</button><button class="fuerte crece" id="ok">Guardar</button></div>`)
  const ok = () => {
    const n = L.leerNumero($('#valor').value)
    if (!(n >= min && n <= max)) return ($('.error', dlg).textContent = `Escribe un número entre ${num(min)} y ${num(max)}.`)
    usar(n)
    dlg.close()
    guardar()
    pintar()
  }
  $('#ok').onclick = ok
  $('#valor').onkeydown = (e) => e.key === 'Enter' && ok()
  $('#valor').select()
}

// ---------- Anotar lo que comí ----------
const frac = (n) => num(n, 2)
const listaDe = (m) => {
  const d = E.dias[ui.dia] || {}
  if (m === 'x') return d.x || []
  const c = d.c?.[m]
  return c ? c.l || [{ n: c.n, k: c.k, p: c.p, h: c.h, f: c.f }] : []
}
function ponerLista(m, l) {
  const d = dia()
  if (m === 'x') d.x = l
  else {
    d.c ||= {}
    const c = L.juntar(l)
    if (c) d.c[m] = c
    else delete d.c[m]
  }
  guardar()
}

// Todo lo que se puede anotar: platos de la app, alimentos sueltos y comidas de la calle.
function catalogo(m) {
  const meta = m === 'x' ? 0 : menu(L.lunes(ui.dia))[ui.dia].find((c) => c.m === m)?.meta
  const platos = m === 'x' ? [] : L.platosPara(m, []).map((x) => ({ x, s: L.porciones(x, meta) })).map(({ x, s }) => L.cadaCien({ n: x.n, ...s, items: undefined, g: s.items.reduce((t, i) => t + i.g, 0), med: 'porción de tu plan', meds: 'porciones de tu plan' }))
  const sueltos = Object.values(ALIMENTOS).map((a) => ({ n: a.n, k: a.k, p: a.p, h: a.c, f: a.g, g: a.medG, med: a.med, meds: a.meds, otras: a.otras, liquido: a === ALIMENTOS.leche }))
  return [...sueltos, ...OTRAS.map((x) => L.cadaCien({ ...x, calle: true, med: 'porción', meds: 'porciones' })), ...platos].map((x, i) => ({ ...x, i }))
}

function ventanaOtra(m) {
  ui.comer = { m, cat: catalogo(m), sel: null, q: '' }
  pintarComer()
}
function pintarComer() {
  const { m, sel } = ui.comer
  const l = listaDe(m)
  ventana(`<div class="fila"><h2 class="crece">${m === 'x' ? 'Algo extra' : `${MOMENTOS[m]}: lo que comí`}</h2>${sel ? '' : `<button class="${l.length ? 'fuerte' : ''}" data-act="cerrar">${l.length ? 'Listo' : 'Cerrar'}</button>`}</div><div id="cuenta"></div>
    ${sel ? `<h3>${esc(sel.x.n)}</h3>${sel.x.web ? '<p class="mut chico">Dato de Open Food Facts, una base pública. Compáralo con la etiqueta si la tienes.</p>' : ''}
      <div><h3>¿En qué medida?</h3><div class="chips medidas" style="margin-top:6px">${Object.entries(L.medidasDe(sel.x)).map(([k, [n, , g]]) => chip('unidad', k, `${mayus(n)}${k === 'g' ? '' : ` <small>${num(g)} ${sel.x.liquido ? 'ml' : 'g'}</small>`}`, sel.un === k)).join('')}</div></div>
      <h3 id="cuantoTit"></h3><div class="cantidad"><button data-act="cantMas" data-v="-1" aria-label="Menos">−</button><input id="cant" inputmode="decimal" autocomplete="off" aria-label="Cantidad" value="${esc(sel.cant)}"><button data-act="cantMas" data-v="1" aria-label="Más">+</button></div>
      <p id="suma"></p><p class="error" role="alert"></p><div class="fila"><button data-act="elegirComida" data-v="">Volver</button><button class="fuerte crece" data-act="agregarComida">Agregar</button></div>`
    : `${l.length ? `<div class="lista">${l.map((x, i) => `<div class="fila"><span class="crece">${esc(x.n)}<br><span class="mut chico">${num(x.k)} calorías</span></span><button class="plano" data-act="quitarComida" data-v="${i}" aria-label="Quitar ${esc(x.n)}">Quitar</button></div>`).join('')}</div>` : ''}
      <label>${l.length ? '¿Qué más comiste?' : '¿Qué comiste?'}<input id="buscar" placeholder="Busca: arroz, huevo, empanada…" autocomplete="off" value="${esc(ui.comer.q)}"></label>
      <div class="lista" id="res" style="max-height:30dvh;overflow:auto"></div>
      <button data-act="codigo">Leer código de barras</button><a class="enlace" id="web" target="_blank" rel="noopener" hidden></a>
      <details><summary>No está en la lista</summary><p class="mut chico">Mira las calorías en Google y escríbelas aquí, o toca lo que más se parezca:</p><div class="chips">${[['Algo pequeño', 150], ['Plato pequeño', 300], ['Plato normal', 550], ['Plato grande', 850]].map(([t, k]) => `<button data-act="estimar" data-v="${k}">${t}: ${k}</button>`).join('')}</div><div class="dos"><label>Qué fue<input id="libre" maxlength="60" autocomplete="off"></label><label>Calorías<input id="cal" inputmode="numeric" autocomplete="off"></label></div><label>Gramos que comiste (opcional)<input id="calG" inputmode="decimal" autocomplete="off"><small>Si los pones, escribe arriba las calorías por cada 100 gramos, como salen en Google o en la etiqueta.</small></label><p class="error" role="alert"></p><button data-act="otraLibre">Agregar</button></details>`}`)
  sel ? pintarCuenta() : listaComida()
}
function listaComida() {
  ui.comer.q = $('#buscar').value
  const q = ui.comer.q.trim()
  const xs = L.buscar(ui.comer.cat, q)
  $('#res').innerHTML = xs.map((x) => `<button data-act="elegirComida" data-v="${x.i}"><span>${x.n}</span><span>${num((x.k * x.g) / 100)} cal</span></button>`).join('') || `<p class="mut">No encontré "${esc(q)}" en la lista.</p>`
  $('#web').hidden = L.raices(q).length === 0
  $('#web').href = `https://www.google.com/search?q=${encodeURIComponent(`cuántas calorías tiene ${q}`)}`
  $('#web').textContent = `🌐 Ver calorías de "${q}" en Google`
  $('#cuenta').innerHTML = calorias(ui.dia, { mini: true })
}
// Lee la cantidad escrita; null si no sirve.
function cuenta() {
  const { x, cant, un } = ui.comer.sel
  const n = L.leerNumero(cant)
  const g = n * L.medidasDe(x)[un][2]
  return n > 0 && g <= 5000 ? { n, g, ...L.porGramos(x, g) } : null
}
function pintarCuenta() {
  const c = cuenta()
  const { x, un } = ui.comer.sel
  const u = x.liquido ? 'ml' : 'g'
  $('#cuantoTit').textContent = un === 'g' ? `¿Cuántos ${x.liquido ? 'ml' : 'gramos'}?` : `¿Cuántos? (${L.medidasDe(x)[un][1]})`
  $('#suma').innerHTML = c ? `Suma <b>${num(c.k)} calorías</b>${un === 'g' ? '' : ` (unos ${num(c.g)} ${u})`}.` : ''
  $('#cuenta').innerHTML = calorias(ui.dia, { mini: true, mas: c?.k || 0 })
}
// Al pasar a gramos se conserva lo que ya había; al pasar a otra medida se empieza en 1.
function cambiarUnidad(un) {
  const s = ui.comer.sel
  if (un === s.un) return
  const c = cuenta()
  s.cant = un === 'g' ? String(Math.round(c ? c.g : s.x.g)) : '1'
  s.un = un
  pintarComer()
  if (un === 'g') $('#cant').select()
}
const CAMPOS_WEB = 'product_name,brands,nutriments,serving_quantity'
const COMER = {
  elegirComida(v) {
    ui.comer.sel = v === '' ? null : { x: ui.comer.cat[v], cant: frac(L.cantidadEn(ui.comer.q)), un: 'u' }
    pintarComer()
  },
  cantMas(v) {
    const s = ui.comer.sel
    const paso = s.un === 'g' ? 10 : 0.5
    s.cant = frac(Math.max(paso, (L.leerNumero(s.cant) || 0) + paso * Number(v))).replace(/\./g, '')
    $('#cant').value = s.cant
    pintarCuenta()
  },
  unidad: (v) => cambiarUnidad(v),
  agregarComida() {
    const { m, sel } = ui.comer
    const c = cuenta()
    if (!c) return ($('.error', dlg).textContent = 'Escribe una cantidad válida, por ejemplo 1 o 1,5.')
    const [uno, varios] = L.medidasDe(sel.x)[sel.un]
    const cant = sel.un === 'g' ? `${num(c.n)} ${sel.x.liquido ? 'ml' : 'g'}` : `${frac(c.n)} ${c.n > 1 ? varios : uno}`
    const nombre = sel.x.calle && sel.un === 'u' ? (c.n === 1 ? sel.x.n : `${sel.x.n} × ${frac(c.n)}`) : `${sel.x.n} (${cant})`
    sumarComida(m, { n: nombre, k: c.k, p: c.p, h: c.h, f: c.f })
  },
  quitarComida(v) {
    const { m } = ui.comer
    ponerLista(m, listaDe(m).filter((_, i) => i !== Number(v)))
    pintar()
    pintarComer()
  },
  codigo: ventanaCodigo,
  async buscarCodigo() {
    const c = ui.comer
    const caja = $('#codigo')
    const cod = caja.value.trim()
    if (!/^\d{8,14}$/.test(cod)) return ($('.error', dlg).textContent = 'El código tiene entre 8 y 14 números.')
    apagarCamara()
    $('#codMsg').textContent = 'Buscando el producto…'
    let x
    let fallo = 'Ese producto no está en la base, o no tiene sus calorías. Vuelve y búscalo por nombre.'
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${cod}.json?fields=${CAMPOS_WEB}`, { signal: AbortSignal.timeout(20000) })
      if (!r.ok && r.status !== 404) throw new Error(r.status)
      x = r.ok && L.deProducto((await r.json()).product)
    } catch {
      fallo = navigator.onLine ? 'La búsqueda no respondió. Intenta otra vez en un momento.' : 'No hay conexión a internet.'
    }
    if (ui.comer !== c || !caja.isConnected || !dlg.open) return
    if (!x) return ($('#codMsg').textContent = fallo)
    c.sel = { x: { ...x, web: true }, cant: '1', un: 'u' }
    pintarComer()
  },
  estimar(v) {
    $('#cal').value = v
    $('#calG').value = ''
    if (!$('#libre').value) $('#libre').value = ui.comer.q.trim()
  },
  otraLibre() {
    const n = $('#libre').value.trim()
    const k = L.leerNumero($('#cal').value)
    if (!n || !(k >= 0 && k <= 5000)) return ($('.error', dlg).textContent = 'Escribe qué fue y sus calorías (un número de 0 a 5000).')
    const conG = $('#calG').value.trim() !== ''
    const g = L.leerNumero($('#calG').value)
    if (conG && !(g > 0 && g <= 5000)) return ($('.error', dlg).textContent = 'Los gramos deben ser un número entre 1 y 5000.')
    if (conG && k > 900) return ($('.error', dlg).textContent = 'Ningún alimento pasa de 900 calorías por cada 100 gramos. Revisa el número.')
    const total = conG ? (k * g) / 100 : k
    sumarComida(ui.comer.m, { n: conG ? `${n} (${num(g)} g)` : n, k: Math.round(total), ...nutrientes(total) })
  },
}
// ---------- Código de barras ----------
let camara = null
function apagarCamara() {
  camara?.getTracks().forEach((t) => t.stop())
  camara = null
}
dlg.addEventListener('close', apagarCamara)
async function ventanaCodigo() {
  const puede = 'BarcodeDetector' in window && navigator.mediaDevices
  ventana(`<h2>Código de barras</h2>${puede ? '<video id="video" playsinline muted style="width:100%;max-height:40dvh;border-radius:14px;background:#000"></video>' : ''}<p class="chico" id="codMsg" role="status">${puede ? 'Apunta la cámara al código del paquete.' : 'Este navegador no puede leerlo con la cámara. Escribe los números que están debajo de las barras.'}</p>
    <label>Números del código<input id="codigo" inputmode="numeric" autocomplete="off" maxlength="14"></label><p class="error" role="alert"></p><div class="fila"><button data-act="elegirComida" data-v="">Volver</button><button class="fuerte crece" data-act="buscarCodigo">Buscar</button></div>`)
  if (!puede) return
  const video = $('#video')
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
    if (!video.isConnected || !dlg.open) return s.getTracks().forEach((t) => t.stop())
    camara = s
    video.srcObject = s
    await video.play()
    const lector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] })
    while (camara === s && video.isConnected) {
      const [c] = await lector.detect(video).catch(() => [])
      if (c && camara === s && video.isConnected) {
        $('#codigo').value = c.rawValue
        return COMER.buscarCodigo()
      }
      await new Promise((r) => setTimeout(r, 250))
    }
  } catch {
    if (video.isConnected) {
      video.hidden = true
      $('#codMsg').textContent = 'No se pudo usar la cámara. Dale permiso en el navegador o escribe los números.'
    }
  }
}

function sumarComida(m, x) {
  ponerLista(m, [...listaDe(m), x])
  Object.assign(ui.comer, { sel: null, q: '' })
  pintar()
  pintarComer()
}

function ventanaPlato(v) {
  const [k, m] = v.split('|')
  const c = menu(L.lunes(k))[k].find((x) => x.m === m)
  const ops = L.platosPara(m, E.perfil.noComo).map((x) => ({ plato: x, ...L.porciones(x, c.meta) })).sort((a, b) => (b.plato.id === c.plato?.id) - (a.plato.id === c.plato?.id))
  ventana(`<div class="fila"><h2 class="crece">Platos para ${m === 'D' || m === 'A' ? 'el' : m === 'O' ? 'las' : 'la'} ${MOMENTOS[m].toLowerCase()}</h2>${cerrar}</div><p class="mut chico">Las cantidades ya están calculadas para tu plan.</p>
    <div>${ops.map((o) => {
      const esta = o.plato.id === c.plato?.id
      return `<div class="item" style="grid-template-columns:minmax(0,1fr)"><div><b>${o.plato.n}</b><br><span class="mut chico">${num(o.k)} calorías, ${num(o.p)} g de proteína</span><details><summary>Cantidades y preparación</summary>${ingredientes(o)}</details>${esta ? '<span class="chico">✓ Es el de tu menú</span>' : `<button data-act="ponerPlato" data-v="${v}|${o.plato.id}">Elegir este</button>`}</div></div>`
    }).join('') || '<p>No hay platos con los alimentos que elegiste. Cámbialos en Ajustes.</p>'}</div>`)
}

// ---------- Revisión con maniquí ----------
// x1, y1, x2, y2 de la cinta sobre la figura de frente. La derecha de la persona queda a la izquierda del dibujo.
const CINTAS = {
  mujer: { cintura: [240, 556, 402, 556], brazoD: [146, 414, 212, 440], brazoI: [430, 440, 496, 414], piernaD: [198, 800, 312, 806], piernaI: [330, 806, 444, 800] },
  hombre: { cintura: [262, 568, 466, 568], brazoD: [172, 420, 246, 446], brazoI: [482, 446, 556, 420], piernaD: [242, 770, 352, 780], piernaI: [376, 780, 486, 770] },
}
const COMO_BRAZO = 'Brazo suelto al lado del cuerpo. Mide en la mitad entre el hombro y el codo, sin apretar el músculo.'
const COMO_PIERNA = 'De pie, con el peso en las dos piernas. Mide en la mitad entre la ingle y la rodilla.'
const PARTES = {
  peso: ['Peso (kg)', 35, 300, 'En la mañana, después de ir al baño y antes de desayunar. Con poca ropa y siempre en la misma balanza.'],
  cintura: ['Cintura (cm)', 40, 250, 'De pie, a la altura del ombligo. Suelta el aire, no metas la barriga y deja la cinta recta y pegada a la piel, sin apretar.'],
  brazoD: ['Brazo derecho (cm)', 10, 80, COMO_BRAZO],
  brazoI: ['Brazo izquierdo (cm)', 10, 80, COMO_BRAZO],
  piernaD: ['Pierna derecha (cm)', 20, 130, COMO_PIERNA],
  piernaI: ['Pierna izquierda (cm)', 20, 130, COMO_PIERNA],
}
const MEDIDAS = Object.keys(PARTES).slice(1)
function ventanaRevision() {
  const hoyM = E.medidas[hoy()] || {}
  const valor = (k) => (k === 'peso' ? E.pesos[hoy()] : hoyM[k])
  const antes = (k) => (k === 'peso' ? peso() : L.cambioMedida(E.medidas, k)?.ultima)
  ventana(`<h2>Revisión del ${corta(hoy())}</h2><p class="mut chico">Toca una casilla y el maniquí te muestra dónde medir. Puedes llenar solo las que quieras.</p>
    <div class="maniqui">${figura('frente', MEDIDAS.map((k) => { const [a, b, c, d] = CINTAS[E.perfil.sexo][k]; return `<line class="cinta" id="cinta-${k}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>` }).join(''))}<div aria-live="polite"><h3 id="parte"></h3><p class="chico" id="comoMedir"></p></div></div>
    <div class="dos">${Object.entries(PARTES).map(([k, [t]]) => `<label>${t}<input data-medida="${k}" inputmode="decimal" autocomplete="off" value="${valor(k) ? String(valor(k)).replace('.', ',') : ''}">${antes(k) ? `<small>Antes: ${num(antes(k), 1)}</small>` : ''}</label>`).join('')}</div>
    <p class="error" role="alert"></p><div class="fila"><button data-act="cerrar">Cancelar</button><button class="fuerte crece" data-act="guardarRevision">Guardar revisión</button></div>`)
  dlg.scrollTop = 0
  mostrarParte('cintura')
}
function mostrarParte(k) {
  document.querySelectorAll('.cinta').forEach((x) => x.classList.toggle('on', x.id === `cinta-${k}`))
  $('#parte').textContent = PARTES[k][0].replace(/ \(.*/, '')
  $('#comoMedir').textContent = PARTES[k][3]
}
document.addEventListener('focusin', (ev) => ev.target.dataset?.medida && mostrarParte(ev.target.dataset.medida))
function guardarRevision() {
  const nuevo = {}
  for (const i of document.querySelectorAll('[data-medida]')) {
    if (!i.value.trim()) continue
    const [t, lo, hi] = PARTES[i.dataset.medida]
    const n = L.leerNumero(i.value)
    if (!(n >= lo && n <= hi)) {
      i.focus()
      return ($('.error', dlg).textContent = `${t}: escribe un número entre ${lo} y ${hi}.`)
    }
    nuevo[i.dataset.medida] = n
  }
  if (!Object.keys(nuevo).length) return ($('.error', dlg).textContent = 'Llena al menos una casilla.')
  const { peso: kg, ...m } = nuevo
  if (kg) E.pesos[hoy()] = kg
  if (Object.keys(m).length) E.medidas[hoy()] = m
  dlg.close()
  if (guardar()) avisar('Revisión guardada. Mira los cambios en Progreso.')
  pintar()
}
function medidas() {
  const nom = (k) => PARTES[k][0].replace(' (cm)', '')
  const filas = MEDIDAS.map((k) => [k, L.cambioMedida(E.medidas, k)]).filter(([, x]) => x)
  const signo = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n), 1)
  return `<section class="panel"><h2>Tus medidas en centímetros</h2>${filas.length
    ? `<table><tr><th>Parte</th><th>Última</th><th>Cambio</th></tr>${filas.map(([k, x]) => `<tr><td>${nom(k)}</td><td>${num(x.ultima, 1)}</td><td>${x.cambio === null ? 'Primera' : `<b>${signo(x.cambio)}</b> desde ${corta(x.desde)}`}</td></tr>`).join('')}</table>
      <details ${abierto('tm')}><summary>Ver todas las revisiones</summary>${Object.keys(E.medidas).sort().reverse().map((k) => `<div class="fila"><p class="crece"><b>${corta(k)}</b><br><span class="chico">${MEDIDAS.filter((p) => E.medidas[k][p]).map((p) => `${nom(p)}: ${num(E.medidas[k][p], 1)}`).join(', ')}</span></p><button class="plano" data-act="borrarMedida" data-v="${k}">Borrar</button></div>`).join('')}</details>`
    : '<p class="mut">Mídete cada dos semanas. A veces las medidas bajan aunque el peso no se mueva.</p>'}</section>`
}

// ---------- Copia y compartir ----------
async function compartir(datos, respaldo) {
  try {
    if (navigator.canShare?.(datos)) {
      await navigator.share(datos)
      return true
    }
  } catch (e) {
    if (e.name === 'AbortError') return false
  }
  return respaldo()
}
function descargar(file) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  return true
}
async function guardarCopia() {
  const texto = JSON.stringify({ app: 'miplan', datos: { ...E, copia: hoy() } })
  const nombre = `mi-plan-${hoy()}.json`
  const file = new File([texto], nombre, { type: 'application/json' })
  const bajar = () => descargar(file)
  if (await compartir({ files: [file] }, bajar)) {
    E.copia = hoy()
    guardar()
    pintar()
    avisar(`Copia creada: ${nombre}`)
  }
}
function restaurar() {
  const i = document.createElement('input')
  i.type = 'file'
  i.accept = '.json,application/json'
  i.onchange = async () => {
    recibir(await i.files[0].text(), 'Ese archivo no es una copia de Mi plan.')
  }
  i.click()
}
// Reemplaza los datos de este equipo por los de una copia o un QR.
function recibir(texto, malo) {
  const e = L.leerCopia(texto)
  if (!e) return avisar(malo)
  if (dlg.open) dlg.close()
  if (E && !confirm(`Se reemplazan los datos de este equipo por los de la copia${e.copia ? ` del ${corta(e.copia)}` : ''}. ¿Continuar?`)) return
  E = completar(e)
  ui.form = null
  ui.tab = 'hoy'
  ui.dia = hoy()
  if (guardar()) avisar('Listo, tus datos ya están aquí.')
  pintar()
}
// ---------- Pasar datos con QR ----------
// Las librerías de QR pesan, así que solo se cargan al usarlas.
async function mostrarQr() {
  ventana(`<h2>Pasar mis datos con QR</h2><p id="qrMsg" role="status">Preparando…</p>${cerrar}`)
  try {
    const Q = await import('./qr.js')
    const trozos = await Q.empacar(JSON.stringify({ app: 'miplan', datos: { ...E, copia: hoy() } }))
    if (!$('#qrMsg')) return
    if (trozos.length > Q.MAXIMO) return ($('#qrMsg').textContent = 'Ya tienes muchos datos para pasarlos con QR. Usa "Guardar copia" y restaura ese archivo en el otro equipo.')
    const varios = trozos.length > 1
    ventana(`<h2>Pasar mis datos con QR</h2><canvas id="qrLienzo" style="width:min(100%,46dvh);margin:auto;border-radius:12px" role="img" aria-label="Código QR con tus datos"></canvas><p class="mut chico" id="qrNum" style="text-align:center"></p>
      <p>En el otro equipo abre Mi plan, toca <b>Leer un QR</b> y apunta la cámara aquí${varios ? ', sin moverla, hasta que los lea todos' : ''}.</p><p class="chico mut">Estos QR llevan tu peso, medidas y comidas. No los compartas con otras personas.</p>
      <div class="fila"><button class="crece" id="qrBajar">Descargar imagen</button>${cerrar}</div>`)
    Q.animar($('#qrLienzo'), trozos, (i) => ($('#qrNum').textContent = varios ? `QR ${i} de ${trozos.length}` : ''))
    $('#qrBajar').onclick = async () => {
      descargar(new File([await Q.imagen(trozos)], `mi-plan-qr-${hoy()}.png`, { type: 'image/png' }))
      avisar('Imagen descargada. Si la mandas por WhatsApp, envíala como documento para que no pierda calidad.')
    }
  } catch {
    if ($('#qrMsg')) $('#qrMsg').textContent = 'Este navegador no pudo crear el QR. Usa "Guardar copia".'
  }
}
async function leerQr() {
  ventana(`<h2>Leer un QR</h2><video id="qrVideo" playsinline muted style="width:100%;max-height:44dvh;border-radius:14px;background:#000"></video><p id="qrMsg" role="status">Apunta la cámara al QR del otro equipo.</p>
    <input type="file" accept="image/*" hidden id="qrArchivo"><div class="fila"><button class="crece" id="qrSubir">Subir la imagen del QR</button>${cerrar}</div>`)
  const video = $('#qrVideo')
  const decir = (t) => video.isConnected && ($('#qrMsg').textContent = t)
  const malo = 'Ese QR no tiene datos de Mi plan.'
  $('#qrSubir').onclick = () => $('#qrArchivo').click()
  $('#qrArchivo').onchange = async (ev) => {
    const f = ev.target.files[0]
    if (!f) return
    apagarCamara()
    video.hidden = true
    decir('Leyendo la imagen…')
    const t = await import('./qr.js').then((Q) => Q.leerImagen(f)).catch(() => null)
    if (!dlg.open || !video.isConnected) return
    if (t) recibir(t, malo)
    else decir('No pude leer los QR de esa imagen. Usa la que descarga Mi plan, sin recortarla y enviada como documento.')
  }
  try {
    const Q = await import('./qr.js')
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } })
    if (!video.isConnected || !dlg.open || video.hidden) return s.getTracks().forEach((x) => x.stop())
    camara = s
    video.srcObject = s
    await video.play()
    const t = await Q.leerVideo(video, () => camara === s && video.isConnected, (a, b) => decir(`Leídos ${a} de ${b}. No muevas la cámara.`))
    if (t) recibir(t, malo)
  } catch {
    if (video.isConnected && !video.hidden) {
      apagarCamara()
      video.hidden = true
      decir('No se pudo usar la cámara. Dale permiso en el navegador o sube la imagen del QR.')
    }
  }
}

function completar(e) {
  // Antes solo se guardaba la cintura.
  const { cintura = {}, ...resto } = e
  const medidas = Object.fromEntries(Object.entries(cintura).map(([k, v]) => [k, { cintura: v }]))
  return { platos: {}, cambiosEj: {}, ajuste: 0, revision: null, copia: null, pesoInicial: Object.values(e.pesos)[0] || e.perfil.meta, medidas, ...resto }
}

// ---------- Agregar otro ejercicio ----------
const catalogoEj = ACTIVIDADES.map((x, i) => ({ ...x, i }))
function pintarEj() {
  const { x, min: m, nivel, k } = ui.ej
  if (!x) {
    ventana(`<div class="fila"><h2 class="crece">¿Qué ejercicio hiciste?</h2>${cerrar}</div><label>Busca o escribe otro<input id="buscarEj" autocomplete="off" maxlength="40" placeholder="Nadar, caminadora, bailar…" value="${esc(ui.ej.q)}"></label><div class="lista" id="resEj" style="max-height:46dvh;overflow:auto"></div>`)
    return listaActividades()
  }
  const niveles = { suave: ['Suave', 'puedes conversar sin problema'], normal: ['Normal', 'puedes hablar, pero no cantar'], fuerte: ['Fuerte', 'solo te salen palabras sueltas'] }
  ventana(`<h2>${esc(x.n)}</h2>
    <h3>¿Cuántos minutos?</h3><div class="chips">${[15, 20, 30, 45, 60, 90].map((n) => chip('minEj', n, n, String(n) === m)).join('')}</div><input id="minEj" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Minutos" value="${esc(m)}">
    <h3>¿Qué tan fuerte?</h3><div class="chips">${Object.entries(niveles).map(([c, [t]]) => chip('nivelEj', c, t, c === nivel)).join('')}</div><p class="mut chico">${niveles[nivel][0]}: ${niveles[nivel][1]}.</p>
    <label>¿Qué día?<select id="diaEj">${ultimos7().concat(ultimos7().includes(k) ? [] : [k]).map((d) => `<option value="${d}" ${d === k ? 'selected' : ''}>${d === hoy() ? 'Hoy' : mayus(larga(d))}</option>`).join('')}</select></label>
    <p id="gastoEj" role="status"></p><p class="mut chico">Es aproximado. No se suma a lo que puedes comer: así avanzas mejor, y el ajuste de cada dos semanas ya tiene en cuenta lo que te mueves.</p><p class="error" role="alert"></p>
    <div class="fila"><button data-act="elegirEj" data-v="">Volver</button><button class="fuerte crece" data-act="guardarEj">Agregar</button></div>`)
  pintarGasto()
}
function listaActividades() {
  const q = $('#buscarEj').value
  ui.ej.q = q
  const xs = L.buscar(catalogoEj, q)
  $('#resEj').innerHTML = xs.map((x) => `<button data-act="elegirEj" data-v="${x.i}"><span>${x.n}</span></button>`).join('') + (q.trim() ? `<button data-act="elegirEj" data-v="otro"><span>+ Agregar "${esc(q.trim())}"</span></button>` : '')
}
const minutosEj = () => {
  const n = L.leerNumero(ui.ej.min)
  return n >= 1 && n <= 600 ? Math.round(n) : 0
}
const gastoEj = () => L.gastoActividad(ui.ej.x.met[ui.ej.nivel], peso(), minutosEj())
function pintarGasto() {
  $('#gastoEj').innerHTML = minutosEj() ? `Gastaste unas <b>${num(gastoEj())} calorías</b>.` : ''
}
function irDiaEj(k) {
  ui.diaEj = k
  ui.pasoEj = null
  ui.zonaEj = ''
  ui.descansa = 0
}
const EJ = {
  elegirVista() {
    ventana(`<div class="fila"><h2 class="crece">¿Cómo quieres ver tu rutina?</h2>${cerrar}</div><div class="lista vistas">${Object.entries(VISTAS).map(([c, [n, t]]) => `<button data-act="ponerVista" data-v="${c}" aria-pressed="${c === vista()}"><span><b>${n}</b><br><span class="mut chico">${t}</span></span><span aria-hidden="true">${c === vista() ? '✓' : ''}</span></button>`).join('')}</div><p class="mut chico">Solo cambia cómo se ve. Lo que ya marcaste sigue igual.</p>`)
  },
  ponerVista(v) {
    E.vistaEj = v
    ui.pasoEj = null
    ui.zonaEj = ''
    guardar()
    dlg.close()
    pintar()
    scrollTo(0, 0)
  },
  abrirEj: (v) => ventanaPaso(Number(v)),
  marcarSerie(v) {
    const [i, n] = v.split('|').map(Number)
    const lleva = L.seriesHechas(E.dias[ui.diaEj], pasosDe(ui.diaEj).pasos[i])
    anotarSerie(i, lleva === n ? n - 1 : n) // tocar la última marcada la quita
    if (dlg.open) ventanaPaso(i)
    enfocar('marcarSerie', v)
  },
  marcarEj(v) {
    const p = pasosDe(ui.diaEj).pasos[v]
    anotarSerie(p.i, L.seriesHechas(E.dias[ui.diaEj], p) >= p.series ? 0 : p.series)
    ui.pasoEj = null
    pintar()
    enfocar('marcarEj', v)
  },
  listoPaso(v) {
    dlg.close()
    EJ.marcarEj(v)
  },
  cambiarEj(v) {
    const cual = () => pasosDe(ui.diaEj).pasos.find((p) => p.cambio === v).id
    const antes = cual()
    E.cambiosEj[v] = (E.cambiosEj[v] || 0) + 1
    guardar()
    pintar()
    if (dlg.open) ventanaPaso(ui.pasoAbierto)
    enfocar('cambiarEj', v)
    if (cual() === antes) document.querySelectorAll('[data-act=cambiarEj]').forEach((b) => ((b.textContent = 'No hay otro para tu nivel y equipo'), (b.disabled = true)))
  },
  otroEj() {
    ui.ej = { q: '', x: null, min: '30', nivel: 'normal', k: ui.dia }
    pintarEj()
  },
  elegirEj(v) {
    ui.ej.x = v === '' ? null : v === 'otro' ? { n: mayus(ui.ej.q.trim()), met: OTRA_ACTIVIDAD } : catalogoEj[v]
    pintarEj()
  },
  minEj(v) {
    ui.ej.min = v
    pintarEj()
  },
  nivelEj(v) {
    ui.ej.nivel = v
    pintarEj()
  },
  guardarEj() {
    const { x, k } = ui.ej
    if (!minutosEj()) return ($('.error', dlg).textContent = 'Escribe los minutos, entre 1 y 600.')
    const d = (E.dias[k] ||= {})
    ;(d.ej ||= []).push({ n: x.n, min: minutosEj(), k: gastoEj() })
    guardar()
    dlg.close()
    pintar()
    avisar(`¡Bien! ${x.n} quedó anotado.`)
  },
}

function agregarPropia(t) {
  const n = t.trim()
  if (!n) return false
  E.propias ||= []
  if (!E.propias.includes(n)) E.propias.push(n)
  avisar(`Agregado a la lista: ${n}`)
}

// ---------- Acciones ----------
const ACC = {
  tab(v) {
    ui.tab = v
    ui.dia = hoy()
    irDiaEj(hoy())
    scrollTo(0, 0)
  },
  dia(v) {
    ui.dia = L.sumar(ui.dia, Number(v))
  },
  comer(m) {
    const d = dia()
    d.c ||= {}
    if (d.c[m]) delete d.c[m]
    else {
      const c = menu(L.lunes(ui.dia))[ui.dia].find((x) => x.m === m)
      d.c[m] = { n: c.plato.n, k: c.k, p: c.p, h: c.h, f: c.f }
    }
  },
  quitarEj(v) {
    const [k, i] = v.split('|')
    E.dias[k].ej.splice(Number(i), 1)
  },
  quitarExtra: (v) => void dia().x.splice(Number(v), 1),
  fin() {
    const d = dia()
    d.fin = !d.fin
    delete d.series
    delete d.parte
    if (d.fin) avisar('¡Bien hecho! Rutina cumplida.')
  },
  agua(v) {
    dia().agua = Math.max(0, (dia().agua || 0) + Number(v))
  },
  diaEj: irDiaEj,
  irPaso: (v) => void (ui.pasoEj = v === '' ? null : Number(v)),
  zonaEj: (v) => void (ui.zonaEj = ui.zonaEj === v ? '' : v),
  verRutina(v) {
    ui.tab = 'ejercicio'
    irDiaEj(v)
    scrollTo(0, 0)
  },
  semana(v) {
    ui.semana = v
    ui.diaMenu = v === L.lunes(hoy()) ? hoy() : v
  },
  diaMenu: (v) => void (ui.diaMenu = v),
  compra: (v) => void (ui.compra = v),
  desmarcar: () => void (E.comprado = {}),
  quitarPropia: (v) => void E.propias.splice(Number(v), 1),
  sumarOtra: (a) => agregarPropia(ALIMENTOS[a].n),
  agregarPropia: () => agregarPropia($('#propia').value),
  ponerPlato(v) {
    const [k, m, id] = v.split('|')
    E.platos[`${k}${m}`] = id
    dlg.close()
  },
  borrarMedida(v) {
    if (confirm(`¿Borrar las medidas del ${corta(v)}?`)) delete E.medidas[v]
  },
  borrarPeso(v) {
    if (confirm(`¿Borrar el peso del ${corta(v)}?`)) delete E.pesos[v]
  },
  ajustar(v) {
    E.ajuste += Number(v)
    E.revision = hoy()
    avisar(`Listo. Tu plan ahora es de ${num(plan().objetivo)} calorías.`)
  },
  revisado: () => void (E.revision = hoy()),
  editar(v) {
    ui.pesoForm = num(peso(), 1).replace(/\./g, '')
    ui.form = { ...NUEVO, ...structuredClone(E.perfil), peso: ui.pesoForm, estatura: String(E.perfil.estatura).replace('.', ','), meta: String(E.perfil.meta).replace('.', ',') }
    ui.paso = Number(v)
    scrollTo(0, 0)
  },
  cancelar: () => void (ui.form = null),
  marca(v) {
    const [k, x] = v.split('|')
    const val = k === 'dias' ? Number(x) : x
    const l = ui.form[k]
    ui.form[k] = l.includes(val) ? l.filter((y) => y !== val) : [...l, val]
  },
  paso(v) {
    const n = Number(v)
    const err = n > 0 ? errorPaso(ui.paso) : ''
    if (err) return ($('#error').textContent = err), false
    if (n > 0 && ui.paso === 3) {
      guardarPerfil()
      ui.tab = 'hoy'
    } else ui.paso += n
    scrollTo(0, 0)
  },
  guardarPerfil() {
    const err = errorPaso(ui.paso) || errorPaso(0) || errorPaso(1) || errorPaso(2)
    if (err) return ($('#error').textContent = err), false
    guardarPerfil()
    avisar('Plan actualizado.')
    scrollTo(0, 0)
  },
  borrarTodo() {
    if (!confirm('Se borran tu perfil, pesos y registros de este celular. No se puede deshacer si no tienes una copia. ¿Borrar?')) return
    localStorage.removeItem(LLAVE)
    E = null
    empezar()
  },
}
// Acciones que abren algo y no cambian datos por sí mismas.
const ABRIR = {
  cerrar: () => dlg.close(),
  instalar,
  noInstalar() {
    localStorage.setItem('miplan-sin-instalar', '1')
    avisar('Si cambias de idea, el botón queda en Ajustes.')
    pintar()
  },
  sugeridos: ventanaPlato,
  mas() {
    const cs = menu(L.lunes(ui.dia))[ui.dia]
    ventana(`<div class="fila"><h2 class="crece">¿Qué vas a anotar?</h2>${cerrar}</div><div class="lista">${cs.map((c) => `<button data-act="otra" data-v="${c.m}"><span>${MOMENTOS[c.m]}</span><span>${E.dias[ui.dia]?.c?.[c.m] ? '✓ anotado' : ''}</span></button>`).join('')}<button data-act="otra" data-v="x"><span>Algo extra</span><span></span></button><button data-act="otroEj"><span>Un ejercicio</span><span></span></button><button data-act="pesar"><span>Mi peso</span><span></span></button></div>`)
  },
  otra: ventanaOtra,
  ...COMER,
  ...EJ,
  pesar: () => pedirNumero('Tu peso de hoy (kg)', 'Mejor en la mañana, antes de desayunar. Que suba o baje un poco de un día a otro es normal.', E.pesos[hoy()] ? String(E.pesos[hoy()]).replace('.', ',') : '', 35, 300, (n) => {
    const antes = peso()
    E.pesos[hoy()] = n
    if (Math.abs(n - antes) > 5) avisar('Es muy distinto al anterior. Si fue un error, bórralo en Progreso.')
  }),
  revision: ventanaRevision,
  guardarRevision,
  pasos: () => pedirNumero('Pasos del día', 'Míralos en la app de salud de tu celular.', dia().pasos || '', 0, 100000, (n) => (dia().pasos = Math.round(n))),
  copia: guardarCopia,
  mostrarQr,
  leerQr,
  restaurar,
  async compartirLista() {
    const lista = listaCompras()
    if (E.propias?.length) lista['Otras cosas'] = E.propias.map((n) => ({ n }))
    const text = Object.entries(lista).map(([g, xs]) => `${g}\n${xs.map((x) => `- ${x.n}${x.cuanto ? `: ${x.cuanto}` : ''}`).join('\n')}`).join('\n\n')
    await compartir({ text }, async () => {
      try {
        await navigator.clipboard.writeText(text)
        avisar('Lista copiada. Pégala donde quieras.')
      } catch {
        avisar('Este navegador no deja compartir ni copiar la lista.')
      }
    })
  },
}

const enfocar = (act, v) => [...(dlg.open ? dlg : document).querySelectorAll('[data-act]')].find((x) => x.dataset.act === act && x.dataset.v === v)?.focus({ preventScroll: true })
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-act]')
  if (!b) return
  const { act, v } = b.dataset
  if (ABRIR[act]) return ABRIR[act](v)
  if (ACC[act](v) === false) return
  if (E) guardar()
  pintar()
  // Al repintar se pierde el foco del teclado: se devuelve al mismo botón.
  enfocar(act, v)
})
document.addEventListener('input', (ev) => {
  const t = ev.target
  if (dlg.contains(t)) dlg.querySelectorAll('.error').forEach((x) => (x.textContent = ''))
  if (t.dataset.campo) {
    ui.form[t.dataset.campo] = t.value
    $('#error').textContent = ''
    pintarRitmo()
  } else if (t.id === 'cant') {
    ui.comer.sel.cant = t.value
    pintarCuenta()
  } else if (t.id === 'personas') {
    E.personas = Number(t.value)
    guardar()
    pintar()
  } else if (t.id === 'buscarEj') {
    listaActividades()
  } else if (t.id === 'minEj') {
    ui.ej.min = t.value
    document.querySelectorAll('[data-act=minEj]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === t.value))
    pintarGasto()
  } else if (t.id === 'diaEj') {
    ui.ej.k = t.value
  } else if (t.id === 'buscar') {
    listaComida()
  } else if (t.dataset.salud) {
    ui.form.salud = t.checked ? [...ui.form.salud, t.dataset.salud] : ui.form.salud.filter((x) => x !== t.dataset.salud)
  } else if (t.dataset.compra) {
    const id = `${ui.compra}|${t.dataset.compra}`
    // De paso se borran las marcas que ya vencieron.
    E.comprado = Object.fromEntries(Object.entries(E.comprado || {}).filter(([k, f]) => k !== id && L.diasEntre(f, hoy()) < 7))
    if (t.checked) E.comprado[id] = hoy()
    guardar()
    pintar()
    ;[...document.querySelectorAll('[data-compra]')].find((x) => x.dataset.compra === t.dataset.compra)?.focus({ preventScroll: true })
  }
})
document.addEventListener('toggle', (ev) => {
  const id = ev.target.dataset?.id
  if (id) ui.abiertos[ev.target.open ? 'add' : 'delete'](id)
}, true)
document.addEventListener('pointermove', senalar)
document.addEventListener('pointerdown', senalar)
function senalar(ev) {
  const g = $('#graf')
  if (!g) return
  const dica = $('.dica', g)
  const cur = $('#cursor')
  if (!ev.target.closest?.('#graf')) {
    dica.hidden = true
    return cur.setAttribute('visibility', 'hidden')
  }
  const r = g.getBoundingClientRect()
  const x = (ev.clientX - r.left) / r.width
  const p = puntosGraf.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a))
  cur.setAttribute('x1', p.x * 340)
  cur.setAttribute('x2', p.x * 340)
  cur.setAttribute('visibility', 'visible')
  dica.textContent = `${corta(p.k)}: ${num(p.v, 1)} kg (promedio ${num(p.p, 1)})`
  dica.hidden = false
  dica.style.left = `${Math.max(0, Math.min(r.width - dica.offsetWidth, p.x * r.width - dica.offsetWidth / 2))}px`
}

// ---------- Pintar ----------
const VER = { hoy: verHoy, comida: verComida, compras: verCompras, ejercicio: verEjercicio, progreso: verProgreso, ajustes: verAjustes }
function pintar() {
  $('#main').innerHTML = ui.form ? verForm() : VER[ui.tab]()
  $('#titulo').textContent = ui.form ? 'Mi plan' : ui.tab === 'hoy' ? (E.perfil.nombre ? `Hola, ${E.perfil.nombre}` : 'Mi plan') : ICONOS[ui.tab][0]
  $('#nav').hidden = !!ui.form
  $('#mas').hidden = !!ui.form || ui.tab !== 'hoy'
  $('#nav div').innerHTML = Object.entries(ICONOS).map(([k, [n, d]]) => `<button data-act="tab" data-v="${k}" ${k === ui.tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${n}</button>`).join('')
  pintarRitmo()
  recortar()
  contar()
}
function empezar() {
  ui.form = structuredClone(NUEVO)
  ui.paso = 0
}

if (danado) {
  // Nunca se escribe encima de datos que no se pudieron leer: se dejan aparte.
  try {
    localStorage.setItem(`${LLAVE}-danado`, localStorage.getItem(LLAVE))
  } catch {}
  avisar('No se pudieron leer los datos guardados. Restaura tu última copia.')
}
iniciarApariencia()
if (E) E = completar(E)
else empezar()
pintar()

// Si la app queda abierta de un día para otro, pasa al día nuevo.
let ultimo = hoy()
document.addEventListener('visibilitychange', () => {
  if (document.hidden || hoy() === ultimo) return
  ultimo = hoy()
  ui.dia = ui.diaMenu = ultimo
  irDiaEj(ultimo)
  ui.semana = L.lunes(ultimo)
  if (!ui.form && !dlg.open) pintar()
})

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {})
