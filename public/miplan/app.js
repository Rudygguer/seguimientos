// Pantallas de Mi plan. Los cálculos están en logica.js; las listas, en comidas.js y ejercicios.js.
import { ALIMENTOS, MOMENTOS, OTRAS } from './comidas.js'
import { CUIDADOS, EQUIPO, PATRONES } from './ejercicios.js'
import * as L from './logica.js'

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

const ui = { tab: 'hoy', dia: hoy(), semana: L.lunes(hoy()), diaMenu: hoy(), abiertos: new Set(), form: null, paso: 0 }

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
  ejercicio: ['Ejercicio', '<path d="M8 12h8M5 7v10M2 10v4M19 7v10M22 10v4"/>'],
  progreso: ['Progreso', '<path d="M3 4v16h18M7 9l4 5 3-3 6 6"/>'],
  ajustes: ['Ajustes', '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'],
}
const chip = (act, v, t, on, clase = '') => `<button type="button" class="chip ${clase}" data-act="${act}" data-v="${v}" aria-pressed="${on}">${t}</button>`
const check = (act, v, on, nombre) => `<button class="check" data-act="${act}" data-v="${v}" aria-pressed="${on}" aria-label="${esc(nombre)}">✓</button>`
const abierto = (id) => `data-id="${id}" ${ui.abiertos.has(id) ? 'open' : ''}`
const ingredientes = (c) => `<ul>${c.items.map((i) => `<li>${ALIMENTOS[i.a].n}: <b>${L.medida(i.a, i.g)}</b>${ALIMENTOS[i.a].med === 'unidad' ? '' : ` <span class="mut">(${num(i.g)} g)</span>`}</li>`).join('')}</ul><p>${c.plato.como}</p>`
const botonDia = (act, n, t, off) => `<button data-act="${act}" data-v="${n}" aria-label="${t}" ${off ? 'disabled' : ''}>${n < 0 ? '‹' : '›'}</button>`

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
  const r = L.rutina(E.perfil, L.etapa(E), L.diaSemana(k), E.cambiosEj)
  const esHoy = k === hoy()
  const sinPeso = esHoy && !Object.keys(E.pesos).some((f) => L.diasEntre(f, k) < 3 && f <= k)
  const rev = esHoy ? L.revisar(E, k) : {}
  const copiaVieja = esHoy && L.diasEntre(E.copia || E.inicio, k) >= 14
  return `
  <div class="fila">${botonDia('dia', -1, 'Día anterior', k <= E.inicio)}<h2 class="crece" style="text-align:center">${esHoy ? 'Hoy, ' : ''}${esHoy ? larga(k) : mayus(larga(k))}</h2>${botonDia('dia', 1, 'Día siguiente', esHoy)}</div>
  ${rev.estado === 'cambiar' ? `<div class="aviso exigente"><b>Tu plan se puede ajustar</b>Ya pasaron dos semanas.<br><button data-act="tab" data-v="progreso">Ver el ajuste</button></div>` : ''}
  <section class="panel">
    <div><div class="grande">${num(Math.abs(quedan))}</div><p class="mut">${quedan >= 0 ? 'calorías te quedan' : 'calorías por encima del plan'}</p></div>
    <div class="barra ${quedan < 0 ? 'pasa' : ''}"><i style="width:${Math.min(100, (t.k / pl.objetivo) * 100)}%"></i></div>
    <p class="chico">Llevas <b>${num(t.k)}</b> de ${num(pl.objetivo)} calorías. Proteína del menú y extras: ${num(t.p)} de ${pl.proteina} g.</p>
    ${quedan < -100 ? '<p class="chico">Un día así no daña el plan. No te saltes comidas para compensar: sigue normal con la próxima.</p>' : ''}
  </section>
  ${sinPeso ? '<section class="panel"><h2>¿Cuánto pesas hoy?</h2><p class="chico mut">Mejor en la mañana, antes de desayunar.</p><button class="fuerte" data-act="pesar">Anotar mi peso</button></section>' : ''}
  <section class="panel"><h2>Comidas</h2><div>
    ${comidas.map((c) => itemComida(c, d.c?.[c.m])).join('')}
    ${(d.x || []).map((x, i) => `<div class="item"><span></span><div class="fila"><span class="crece">${esc(x.n)}<br><span class="mut chico">Extra, ${num(x.k)} calorías</span></span><button class="plano" data-act="quitarExtra" data-v="${i}" aria-label="Quitar ${esc(x.n)}">Quitar</button></div></div>`).join('')}
  </div><button data-act="otra" data-v="x">+ Agregar algo extra</button></section>
  <section class="panel"><h2>Ejercicio</h2>
    ${r ? `<p>${r.tipo === 'cardio' ? `Cardio: ${r.nombre}` : `Fuerza: ${r.lista.length} ejercicios`}, ${r.minutos} minutos</p>
    <div class="fila"><button class="${d.fin ? '' : 'fuerte'}" data-act="fin">${d.fin ? '✓ Rutina cumplida' : 'Ya la hice'}</button><button class="plano" data-act="verRutina" data-v="${L.diaSemana(k)}">Ver rutina</button></div>`
      : '<p>Día de descanso. Descansar también hace parte del plan.</p>'}
  </section>
  <section class="panel dos">
    <div><h2>Agua</h2><p>${d.agua || 0} de 8 vasos</p><div class="fila"><button data-act="agua" data-v="-1" aria-label="Quitar un vaso" ${d.agua ? '' : 'disabled'}>−</button><button data-act="agua" data-v="1" aria-label="Sumar un vaso">+</button></div></div>
    <div><h2>Pasos</h2><p>${d.pasos ? num(d.pasos) : 'Sin anotar'}</p><button data-act="pasos">Anotar</button></div>
  </section>
  ${copiaVieja ? '<div class="aviso"><b>Guarda una copia de tus datos</b>Si cambias de celular o borras el navegador, la copia te salva el progreso.<br><button data-act="copia">Guardar copia</button></div>' : ''}`
}

function itemComida(c, hecho) {
  const nom = MOMENTOS[c.m]
  if (hecho) return `<div class="item hecho">${check('comer', c.m, true, `Desmarcar ${nom}`)}<div><span class="mut chico">${nom}, ${num(hecho.k)} calorías</span><br><span class="nombre">${esc(hecho.n)}</span></div></div>`
  if (!c.plato) return `<div class="item"><span></span><div><span class="mut chico">${nom}</span><br>No hay platos con los alimentos que elegiste. <button class="plano" data-act="otra" data-v="${c.m}">Anotar lo que comí</button></div></div>`
  return `<div class="item">${check('comer', c.m, false, `Marcar ${nom} como comido`)}<div><span class="mut chico">${nom}, ${num(c.k)} calorías</span><br><b class="nombre">${c.plato.n}</b>
    <details ${abierto(`h${c.m}`)}><summary>Cantidades y preparación</summary>${ingredientes(c)}</details>
    <div class="fila"><button class="plano" data-act="cambiarPlato" data-v="${ui.dia}|${c.m}">Cambiar plato</button><button class="plano" data-act="otra" data-v="${c.m}">Comí otra cosa</button></div></div></div>`
}

// ---------- Comida ----------
function verComida() {
  const m = menu(ui.semana)
  if (!m[ui.diaMenu]) ui.diaMenu = ui.semana
  const cs = m[ui.diaMenu]
  const actual = L.lunes(hoy())
  const lista = L.compras(m, ui.semana === actual ? hoy() : '')
  const ticks = E.compras?.[ui.semana] || []
  return `
  <div class="fila">${chip('semana', actual, 'Esta semana', ui.semana === actual)}${chip('semana', L.sumar(actual, 7), 'Próxima semana', ui.semana !== actual)}</div>
  <section class="panel">
    <div class="chips">${Object.keys(m).map((k) => chip('diaMenu', k, DIAS[L.diaSemana(k)].slice(0, 3), k === ui.diaMenu)).join('')}</div>
    <h2>${mayus(larga(ui.diaMenu))}</h2>
    <p class="mut chico">${num(cs.reduce((s, c) => s + c.k, 0))} calorías y ${num(cs.reduce((s, c) => s + c.p, 0))} g de proteína, aproximado</p>
    <div>${cs.map((c) => `<div class="item" style="grid-template-columns:minmax(0,1fr)"><div><span class="mut chico">${MOMENTOS[c.m]}, ${num(c.k)} calorías</span><br><b>${c.plato ? c.plato.n : 'Sin platos con lo que elegiste'}</b>
      ${c.plato ? `<details ${abierto(`m${c.m}`)}><summary>Cantidades y preparación</summary>${ingredientes(c)}</details><button class="plano" data-act="cambiarPlato" data-v="${ui.diaMenu}|${c.m}">Cambiar plato</button>` : ''}</div></div>`).join('')}</div>
  </section>
  <section class="panel"><h2>Lista de compras</h2><p class="mut chico">${ui.semana === actual ? 'De hoy al domingo' : 'Toda la semana'}, solo para tus porciones.</p>
    ${Object.entries(lista).map(([g, xs]) => `<div><h3>${g}</h3>${xs.map((x) => `<label class="linea-check"><input type="checkbox" data-compra="${x.a}" ${ticks.includes(x.a) ? 'checked' : ''}><span class="crece">${x.n}: <b>${x.cuanto}</b></span></label>`).join('')}</div>`).join('')}
    <button data-act="compartirLista">Compartir lista</button></section>`
}

// ---------- Ejercicio ----------
function verEjercicio() {
  const et = L.etapa(E)
  const dow = L.diaSemana(hoy())
  return `<section class="panel"><h2>Tu semana</h2><p class="chico mut">Llevas ${et.n} ${et.n === 1 ? 'semana cumplida' : 'semanas cumplidas'}. Cada una sube un poco las repeticiones, y cada cuatro cambian los ejercicios.</p></section>
  ${E.perfil.salud.includes('condicion') || E.perfil.salud.includes('embarazo') ? '<div class="aviso exigente"><b>Antes de empezar</b>Pregúntale a tu médico si estos ejercicios te sirven.</div>' : ''}
  ${DIAS.map((n, i) => {
    const r = L.rutina(E.perfil, et, i, E.cambiosEj)
    if (!r) return ''
    const id = `r${i}`
    return `<section class="panel"><details ${abierto(id)}><summary>${n}${i === dow ? ' (hoy)' : ''}: ${r.nombre}, ${r.minutos} minutos</summary>
      <p><b>Calentar ${r.calentar} minutos:</b> marcha suave y círculos con brazos y cadera.</p>
      ${r.tipo === 'cardio' ? cardio(r, i) : r.lista.map((x) => `<div class="item" style="grid-template-columns:minmax(0,1fr)"><div><span class="mut chico">${PATRONES[x.x.zona]}</span><br><b>${x.x.n}</b><br>${x.dosis}<p class="chico">${x.x.como}</p><button class="plano" data-act="cambiarEj" data-v="${i}-${x.i}">Cambiar ejercicio</button></div></div>`).join('') + '<p>Descansa de 45 a 60 segundos entre series. Si terminas muy fácil, usa más peso o hazlo más lento.</p>'}
      <p><b>Estirar ${r.cerrar} minutos</b> al terminar.</p></details></section>`
  }).join('')}
  <div class="aviso">Si sientes dolor en el pecho, mareo o dolor fuerte en una articulación, para y busca atención médica.</div>
  <button data-act="editar" data-v="2">Cambiar días, tiempo o equipo</button>`
}
const min = (n) => `${n} ${n === 1 ? 'minuto' : 'minutos'}`
const cardio = (r, i) => `<p><b>Repite ${r.vueltas} ${r.vueltas === 1 ? 'vez' : 'veces'}:</b> ${min(r.suave)} de ${r.cardio.suave} y ${min(r.fuerte)} de ${r.cardio.fuerte}.</p><p class="chico mut">En la parte fuerte deberías poder decir frases cortas, pero no cantar.</p><button class="plano" data-act="cambiarEj" data-v="${i}-0">Cambiar actividad</button>`

// ---------- Progreso ----------
function verProgreso() {
  const ks = Object.keys(E.pesos).sort()
  const cs = Object.keys(E.cintura).sort()
  const pl = plan()
  const bajo = E.pesoInicial - peso()
  const semana = Array.from({ length: 7 }, (_, i) => L.sumar(hoy(), -i)).filter((k) => k >= E.inicio)
  const anot = semana.filter((k) => L.diaAnotado(E.dias[k], E.perfil)).length
  const rut = semana.filter((k) => E.dias[k]?.fin).length
  const tocaban = semana.filter((k) => E.perfil.dias.includes(L.diaSemana(k))).length
  return `<section class="panel"><dl class="dos">
      <div class="cifra"><dt>Peso promedio (7 días)</dt><dd>${num(peso(), 1)} kg</dd></div>
      <div class="cifra"><dt>${bajo >= 0 ? 'Has bajado' : 'Has subido'}</dt><dd>${num(Math.abs(bajo), 1)} kg</dd></div>
      <div class="cifra"><dt>Meta</dt><dd>${num(E.perfil.meta, 1)} kg</dd></div>
      <div class="cifra"><dt>Llegarías hacia</dt><dd>${pl.semanas ? mayus(L.fecha(L.sumar(hoy(), pl.semanas * 7)).toLocaleDateString('es-CO', { month: 'short', year: 'numeric' })) : 'Mantener'}</dd></div>
    </dl>${pl.semanas ? `<p>A este ritmo te faltan ${tiempo(pl.semanas)}.</p>` : ''}<div class="fila"><button class="fuerte" data-act="pesar">Anotar peso</button><button data-act="cintura">Anotar cintura</button></div></section>
  <section class="panel"><h2>Tu peso en kilos</h2>${ks.length > 1 ? grafica(ks) : '<p class="mut">Cuando anotes tu peso dos días verás aquí la gráfica.</p>'}
    ${ks.length ? `<details ${abierto('tp')}><summary>Ver todos los pesos</summary><table><tr><th>Fecha</th><th>Peso</th><th></th></tr>${[...ks].reverse().map((k) => `<tr><td>${corta(k)}</td><td>${num(E.pesos[k], 1)} kg</td><td><button class="plano" data-act="borrarPeso" data-v="${k}">Borrar</button></td></tr>`).join('')}</table></details>` : ''}</section>
  ${revision()}
  <section class="panel"><h2>Últimos 7 días</h2><p>Comidas anotadas: <b>${anot} de ${semana.length} días</b></p><p>Rutinas cumplidas: <b>${rut} de ${tocaban}</b></p></section>
  <section class="panel"><h2>Cintura</h2>${cs.length ? `<p>Última: <b>${num(E.cintura[cs.at(-1)], 1)} cm</b>${cs.length > 1 ? `. Cambio desde ${corta(cs[0])}: <b>${num(E.cintura[cs.at(-1)] - E.cintura[cs[0]], 1)} cm</b>` : ''}</p>` : '<p class="mut">Mídela cada dos semanas a la altura del ombligo. A veces baja aunque el peso no se mueva.</p>'}</section>`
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
  return `<section class="panel"><h2>Revisión cada dos semanas</h2>${datos}${t}</section>`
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
  <section class="panel"><h2>Ponerla en tu pantalla de inicio</h2><p><b>Android (Chrome):</b> menú ⋮ y luego "Agregar a la pantalla principal".</p><p><b>iPhone (Safari):</b> botón Compartir y luego "Agregar a inicio". Hazlo antes de llenar tus datos: en iPhone la app instalada guarda aparte. Si ya los llenaste, pásalos con la copia.</p></section>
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
  return `${!E && ui.paso === 0 ? `<p>Llena esto una vez y la app arma tu menú y tu rutina. Todo se queda en este celular.</p><button data-act="restaurar">Ya tengo una copia</button>` : ''}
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
    E = { perfil: p, inicio: hoy(), pesoInicial: kg, pesos: { [hoy()]: kg }, cintura: {}, dias: {}, platos: {}, cambiosEj: {}, compras: {}, ajuste: 0, revision: null, copia: null }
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

function ventanaOtra(m) {
  ventana(`<h2>${m === 'x' ? 'Agregar algo extra' : `¿Qué comiste en ${m === 'D' || m === 'A' ? 'el' : m === 'O' ? 'las' : 'la'} ${MOMENTOS[m].toLowerCase()}?`}</h2>
    <input id="buscar" placeholder="Buscar: empanada, gaseosa…" autocomplete="off" aria-label="Buscar comida"><div class="lista" id="res" style="max-height:38dvh;overflow:auto"></div>
    <h3>O escríbelo tú</h3><div class="dos"><label>Qué fue<input id="libre" maxlength="60"></label><label>Calorías<input id="cal" inputmode="numeric"></label></div><p class="error" role="alert"></p>
    <div class="fila">${cerrar}<button class="fuerte crece" data-act="otraLibre" data-v="${m}">Agregar</button></div>`)
  const llano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const lista = () => {
    const q = llano($('#buscar').value.trim())
    const xs = OTRAS.map((x, i) => ({ ...x, i })).filter((x) => llano(x.n).includes(q))
    $('#res').innerHTML = xs.map((x) => `<button data-act="otraLista" data-v="${m}|${x.i}"><span>${x.n}</span><span>${num(x.k)} cal</span></button>`).join('') || '<p class="mut">No está en la lista. Escríbelo abajo con sus calorías.</p>'
  }
  $('#buscar').oninput = lista
  lista()
}
function anotar(m, n, k) {
  const d = dia()
  if (m === 'x') (d.x ||= []).push({ n, k })
  else (d.c ||= {})[m] = { n, k, p: 0 }
  dlg.close()
  guardar()
  pintar()
}

function ventanaPlato(v) {
  const [k, m] = v.split('|')
  const c = menu(L.lunes(k))[k].find((x) => x.m === m)
  const ops = L.platosPara(m, E.perfil.noComo).filter((x) => x.id !== c.plato?.id).map((x) => ({ x, s: L.porciones(x, c.meta) }))
  ventana(`<h2>Cambiar ${MOMENTOS[m].toLowerCase()}</h2><p class="mut chico">Las porciones se ajustan a tu plan.</p><div class="lista">${ops.map(({ x, s }) => `<button data-act="ponerPlato" data-v="${v}|${x.id}"><span>${x.n}</span><span>${num(s.k)} cal</span></button>`).join('') || '<p>No hay más platos con los alimentos que elegiste.</p>'}</div>${cerrar}`)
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
async function guardarCopia() {
  const texto = JSON.stringify({ app: 'miplan', datos: { ...E, copia: hoy() } })
  const nombre = `mi-plan-${hoy()}.json`
  const file = new File([texto], nombre, { type: 'application/json' })
  const bajar = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = nombre
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
    return true
  }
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
    const e = L.leerCopia(await i.files[0].text())
    if (!e) return avisar('Ese archivo no es una copia de Mi plan.')
    if (E && !confirm(`Se reemplazan los datos de este celular por los de la copia${e.copia ? ` del ${corta(e.copia)}` : ''}. ¿Continuar?`)) return
    E = completar(e)
    ui.form = null
    ui.tab = 'hoy'
    ui.dia = hoy()
    if (guardar()) avisar('Copia restaurada.')
    pintar()
  }
  i.click()
}
function completar(e) {
  return { cintura: {}, platos: {}, cambiosEj: {}, compras: {}, ajuste: 0, revision: null, copia: null, pesoInicial: Object.values(e.pesos)[0] || e.perfil.meta, ...e }
}

// ---------- Acciones ----------
const ACC = {
  tab(v) {
    ui.tab = v
    ui.dia = hoy()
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
      d.c[m] = { n: c.plato.n, k: c.k, p: c.p }
    }
  },
  quitarExtra: (v) => void dia().x.splice(Number(v), 1),
  fin() {
    const d = dia()
    d.fin = !d.fin
    if (d.fin) avisar('¡Bien hecho! Rutina cumplida.')
  },
  agua(v) {
    dia().agua = Math.max(0, (dia().agua || 0) + Number(v))
  },
  verRutina(v) {
    ui.tab = 'ejercicio'
    ui.abiertos.add(`r${v}`)
  },
  semana(v) {
    ui.semana = v
    ui.diaMenu = v === L.lunes(hoy()) ? hoy() : v
  },
  diaMenu: (v) => void (ui.diaMenu = v),
  ponerPlato(v) {
    const [k, m, id] = v.split('|')
    E.platos[`${k}${m}`] = id
    dlg.close()
  },
  cambiarEj: (v) => void (E.cambiosEj[v] = (E.cambiosEj[v] || 0) + 1),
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
  cambiarPlato: ventanaPlato,
  otra: ventanaOtra,
  otraLista(v) {
    const [m, i] = v.split('|')
    anotar(m, OTRAS[i].n, OTRAS[i].k)
  },
  otraLibre(m) {
    const n = $('#libre').value.trim()
    const k = L.leerNumero($('#cal').value)
    if (!n || !(k >= 0 && k <= 5000)) return ($('.error', dlg).textContent = 'Escribe qué fue y sus calorías (un número de 0 a 5000).')
    anotar(m, n, Math.round(k))
  },
  pesar: () => pedirNumero('Tu peso de hoy (kg)', 'Mejor en la mañana, antes de desayunar. Que suba o baje un poco de un día a otro es normal.', E.pesos[hoy()] ? String(E.pesos[hoy()]).replace('.', ',') : '', 35, 300, (n) => {
    const antes = peso()
    E.pesos[hoy()] = n
    if (Math.abs(n - antes) > 5) avisar('Es muy distinto al anterior. Si fue un error, bórralo en Progreso.')
  }),
  cintura: () => pedirNumero('Tu cintura (cm)', 'Mide a la altura del ombligo, sin apretar.', '', 40, 250, (n) => (E.cintura[hoy()] = n)),
  pasos: () => pedirNumero('Pasos del día', 'Míralos en la app de salud de tu celular.', dia().pasos || '', 0, 100000, (n) => (dia().pasos = Math.round(n))),
  copia: guardarCopia,
  restaurar,
  async compartirLista() {
    const m = menu(ui.semana)
    const text = Object.entries(L.compras(m, ui.semana === L.lunes(hoy()) ? hoy() : '')).map(([g, xs]) => `${g}\n${xs.map((x) => `- ${x.n}: ${x.cuanto}`).join('\n')}`).join('\n\n')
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

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-act]')
  if (!b) return
  const { act, v } = b.dataset
  if (ABRIR[act]) return ABRIR[act](v)
  if (ACC[act](v) === false) return
  if (E) guardar()
  pintar()
  // Al repintar se pierde el foco del teclado: se devuelve al mismo botón.
  ;[...document.querySelectorAll('[data-act]')].find((x) => x.dataset.act === act && x.dataset.v === v)?.focus({ preventScroll: true })
})
document.addEventListener('input', (ev) => {
  const t = ev.target
  if (t.dataset.campo) {
    ui.form[t.dataset.campo] = t.value
    $('#error').textContent = ''
    pintarRitmo()
  } else if (t.dataset.salud) {
    ui.form.salud = t.checked ? [...ui.form.salud, t.dataset.salud] : ui.form.salud.filter((x) => x !== t.dataset.salud)
  } else if (t.dataset.compra) {
    const l = E.compras[ui.semana] || []
    // Solo se recuerdan las marcas de la semana que se está viendo y las posteriores.
    E.compras = Object.fromEntries(Object.entries(E.compras).filter(([k]) => k >= L.lunes(hoy())))
    E.compras[ui.semana] = t.checked ? [...l, t.dataset.compra] : l.filter((x) => x !== t.dataset.compra)
    guardar()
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
const VER = { hoy: verHoy, comida: verComida, ejercicio: verEjercicio, progreso: verProgreso, ajustes: verAjustes }
function pintar() {
  $('#main').innerHTML = ui.form ? verForm() : VER[ui.tab]()
  $('#titulo').textContent = ui.form ? 'Mi plan' : ui.tab === 'hoy' ? (E.perfil.nombre ? `Hola, ${E.perfil.nombre}` : 'Mi plan') : ICONOS[ui.tab][0]
  $('#nav').hidden = !!ui.form
  $('#nav div').innerHTML = Object.entries(ICONOS).map(([k, [n, d]]) => `<button data-act="tab" data-v="${k}" ${k === ui.tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${n}</button>`).join('')
  pintarRitmo()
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
if (E) E = completar(E)
else empezar()
pintar()

// Si la app queda abierta de un día para otro, pasa al día nuevo.
let ultimo = hoy()
document.addEventListener('visibilitychange', () => {
  if (document.hidden || hoy() === ultimo) return
  ultimo = hoy()
  ui.dia = ui.diaMenu = ultimo
  ui.semana = L.lunes(ultimo)
  if (!ui.form && !dlg.open) pintar()
})

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {})
