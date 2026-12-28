// Cálculos de Mi plan. Aquí no se toca la pantalla ni el guardado.
import { ALIMENTOS, MEDIDAS_COMIDA, PLATOS, REPARTO } from './comidas.js'
import { CARDIO, EJERCICIOS } from './ejercicios.js'

const dos = (n) => String(n).padStart(2, '0')
const entre = (x, a, b) => Math.min(b, Math.max(a, x))
const aprox = (x, paso) => Math.round(x / paso) * paso

// ---------- Fechas y números ----------
export const clave = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
export const fecha = (k) => {
  const [a, m, d] = k.split('-').map(Number)
  return new Date(a, m - 1, d, 12)
}
export const sumar = (k, n) => {
  const d = fecha(k)
  d.setDate(d.getDate() + n)
  return clave(d)
}
export const diasEntre = (a, b) => Math.round((fecha(b) - fecha(a)) / 86400000)
export const diaSemana = (k) => (fecha(k).getDay() + 6) % 7 // 0 = lunes
export const lunes = (k) => sumar(k, -diaSemana(k))

// Acepta "72,5" y "72.5". Si no es un número, NaN.
export const leerNumero = (t) => (/^\s*\d+([.,]\d+)?\s*$/.test(String(t)) ? Number(String(t).replace(',', '.')) : NaN)

// Número fijo entre 0 y 1 para un texto. Con esto el menú y la rutina no cambian al recargar,
// y dos celulares con los mismos gustos reciben los mismos platos.
export function azar(texto) {
  let h = 2166136261
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

// ---------- Calorías ----------
const KCAL_POR_KG = 7700 // energía aproximada de 1 kg de grasa
const ACTIVIDAD = { 1: 1.2, 2: 1.35, 3: 1.5 }
export const MINIMO = { mujer: 1200, hombre: 1500 }

export const imc = (peso, estatura) => peso / (estatura / 100) ** 2
export const pesoMinimoSano = (estatura) => Math.ceil(18.5 * (estatura / 100) ** 2 * 10) / 10

export function gastoDiario(p, peso, ajuste = 0) {
  const edad = new Date().getFullYear() - p.nacimiento
  const reposo = 10 * peso + 6.25 * p.estatura - 5 * edad + (p.sexo === 'hombre' ? 5 : -161) // Mifflin-St Jeor
  const ejercicio = (p.dias.length * p.minutos * 3 * peso) / 60 / 7
  return reposo * ACTIVIDAD[p.actividad] + ejercicio + ajuste
}

// Calorías que gasta una actividad, sin contar las que se gastarían en reposo.
export const gastoActividad = (met, kg, minutos) => Math.round(((met - 1) * kg * minutos) / 60)

// Motivo por el que la app no debe proponer comer menos, o null.
export function sinBajar(p, peso) {
  if (p.salud.includes('embarazo')) return 'embarazo'
  if (p.salud.includes('alimentario')) return 'alimentario'
  if (imc(peso, p.estatura) < 18.5) return 'bajopeso'
  if (peso <= p.meta) return 'meta'
  return null
}

// El ritmo más alto (kg por semana) que el plan acepta para esta persona.
export function ritmoMaximo(p, peso, ajuste = 0) {
  const porCalorias = ((gastoDiario(p, peso, ajuste) - MINIMO[p.sexo]) * 7) / KCAL_POR_KG
  const tope = Math.min(1, peso * 0.01, p.salud.includes('condicion') ? 0.5 : 1, porCalorias)
  return Math.max(0, Math.floor(tope * 10 + 1e-9) / 10)
}

// Dice si el ritmo elegido es bueno, exigente, riesgoso o si no se puede.
export function evaluarRitmo(p, peso, ritmo, ajuste = 0) {
  const maximo = ritmoMaximo(p, peso, ajuste)
  const calorias = Math.round(gastoDiario(p, peso, ajuste) - (ritmo * KCAL_POR_KG) / 7)
  const pct = (ritmo / peso) * 100
  const min = MINIMO[p.sexo]
  let nivel, porque
  if (ritmo > 1 || pct > 1) {
    nivel = 'riesgoso'
    porque = 'Bajar tan rápido hace perder músculo, da cansancio y puede causar cálculos en la vesícula. Además, el peso suele volver.'
  } else if (calorias < min) {
    nivel = 'imposible'
    porque = `Tendrías que comer unas ${aprox(calorias, 10)} calorías al día, por debajo del mínimo de ${min} que usa la app. Así faltan nutrientes.`
  } else if (ritmo > maximo) {
    nivel = 'riesgoso'
    porque = 'Con una condición médica o medicamentos conviene ir despacio, y que tu médico apruebe el ritmo.'
  } else if (pct > 0.7 || ritmo > 0.8 || calorias < min + 100) {
    nivel = 'exigente'
    porque = 'Se puede, pero vas a sentir más hambre y cuesta mantenerlo. Si te cansas o no lo cumples, baja el ritmo.'
  } else {
    nivel = 'bueno'
    porque = 'Es un ritmo saludable y más fácil de mantener.'
  }
  return { nivel, porque, calorias, maximo }
}

export function calcularPlan(p, peso, ajuste = 0) {
  const gasto = gastoDiario(p, peso, ajuste)
  const motivo = sinBajar(p, peso)
  const ritmo = motivo ? 0 : Math.min(p.ritmo, ritmoMaximo(p, peso, ajuste))
  const objetivo = Math.max(MINIMO[p.sexo], aprox(gasto - (ritmo * KCAL_POR_KG) / 7, 50))
  const proteina = aprox(Math.min(peso, 25 * (p.estatura / 100) ** 2) * 1.4, 5)
  const grasa = aprox((objetivo * 0.3) / 9, 5)
  return {
    motivo,
    ritmo,
    objetivo,
    gasto: aprox(gasto, 10),
    proteina,
    grasa,
    carbos: aprox((objetivo - proteina * 4 - grasa * 9) / 4, 5),
    semanas: ritmo ? Math.ceil((peso - p.meta) / ritmo) : null,
  }
}

// 31 -> "7 meses"; 24 -> "5 meses y 2 semanas". Un mes tiene unas 4,35 semanas.
export function enMeses(semanas) {
  let m = Math.floor(semanas / 4.345)
  let s = Math.round(semanas - m * 4.345)
  if (s >= 4) [m, s] = [m + 1, 0]
  const meses = m && `${m} ${m === 1 ? 'mes' : 'meses'}`
  const sem = s && `${s} ${s === 1 ? 'semana' : 'semanas'}`
  return [meses, sem].filter(Boolean).join(' y ')
}

// ---------- Peso ----------
// Promedio de los pesos de los 7 días que terminan en `hasta`; si no hay, el último anterior.
export function pesoActual(pesos, hasta) {
  const ks = Object.keys(pesos).filter((k) => k <= hasta).sort()
  if (!ks.length) return null
  const cerca = ks.filter((k) => diasEntre(k, hasta) < 7)
  const usar = cerca.length ? cerca : ks.slice(-1)
  return usar.reduce((s, k) => s + pesos[k], 0) / usar.length
}

// Kilos por semana que está bajando de verdad (línea que mejor sigue los pesos anotados).
export function ritmoReal(pesos, desde, hasta) {
  const pts = Object.keys(pesos).filter((k) => k >= desde && k <= hasta).sort().map((k) => [diasEntre(desde, k), pesos[k]])
  if (pts.length < 5 || pts.at(-1)[0] - pts[0][0] < 10) return null
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length
  const my = pts.reduce((s, p) => s + p[1], 0) / pts.length
  const pend = pts.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / pts.reduce((s, [x]) => s + (x - mx) ** 2, 0)
  return -pend * 7
}

// Última medida de una parte del cuerpo y cuánto cambió desde la primera.
export function cambioMedida(medidas, parte) {
  const ks = Object.keys(medidas).filter((k) => Number.isFinite(medidas[k][parte])).sort()
  if (!ks.length) return null
  return { ultima: medidas[ks.at(-1)][parte], desde: ks[0], cambio: ks.length > 1 ? medidas[ks.at(-1)][parte] - medidas[ks[0]][parte] : null }
}

// Revisión cada dos semanas: compara lo esperado con lo que pasó.
// estado: falta | bien | registrar | minimo | cambiar (con `cambio` en calorías por día)
export function revisar(e, hoy) {
  const inicio = e.revision || e.inicio
  const pasaron = diasEntre(inicio, hoy)
  const desde = pasaron > 20 ? sumar(hoy, -20) : inicio
  const real = pasaron >= 14 ? ritmoReal(e.pesos, desde, hoy) : null
  if (real === null) return { estado: 'falta', dias: Math.max(0, 14 - pasaron) }
  const peso = pesoActual(e.pesos, hoy)
  const plan = calcularPlan(e.perfil, peso, e.ajuste)
  const dif = (real - plan.ritmo) * (KCAL_POR_KG / 7)
  const base = { real, esperado: plan.ritmo, rapido: real > peso * 0.01 }
  if (Math.abs(dif) < 150) return { ...base, estado: 'bien' }
  const cambio = entre(aprox(dif / 2, 50), -150, 150)
  if (cambio < 0) {
    const total = diasEntre(desde, hoy)
    let anotados = 0
    for (let i = 0; i < total; i++) if (diaAnotado(e.dias[sumar(desde, i)], e.perfil)) anotados++
    if (anotados < total * 0.6) return { ...base, estado: 'registrar' }
    if (plan.objetivo <= MINIMO[e.perfil.sexo]) return { ...base, estado: 'minimo' }
  }
  return { ...base, estado: 'cambiar', cambio }
}

// ---------- Registro del día ----------
export function totalDia(d) {
  const t = { k: 0, p: 0, h: 0, f: 0 }
  for (const x of [...Object.values(d?.c || {}), ...(d?.x || [])]) {
    for (const c in t) t[c] += x[c] || 0
  }
  return t
}

// Calorías, proteína (p), carbohidrato (h) y grasa (f) de unos gramos. Los valores de `x` son por cada 100 g.
export function porGramos(x, gramos) {
  return Object.fromEntries(['k', 'p', 'h', 'f'].map((c) => [c, Math.round(((x[c] || 0) * gramos) / 100)]))
}

// Pasa a "por cada 100 g" una comida cuyos valores son de una porción de x.g gramos.
export const cadaCien = (x) => ({ ...x, ...Object.fromEntries(['k', 'p', 'h', 'f'].map((c) => [c, ((x[c] || 0) * 100) / x.g])) })

// Medidas para anotar una comida: la suya, gramos (o ml) y las caseras. { clave: [nombre, plural, gramos] }
export function medidasDe(x) {
  const propia = { u: [x.med, x.meds, x.g], g: x.liquido ? ['ml', 'ml', 1] : ['gramos', 'gramos', 1] }
  const caseras = MEDIDAS_COMIDA[x.liquido ? 'liquido' : 'solido']
  // Lo que pesa muy poco para su tamaño no cabe en las medidas comunes.
  const usar = /paquete|Crispetas|Platanitos|Cereal/.test(x.n) ? { puno: caseras.puno } : caseras
  for (const [k, m] of Object.entries(usar)) if (m && m[0] !== x.med) propia[k] = [m[0], m[1], x.otras?.[k] || m[2]]
  return propia
}

// Une lo anotado en una comida en un solo registro, o null si quedó vacía.
export function juntar(l) {
  if (!l.length) return null
  const total = (c) => l.reduce((s, x) => s + (x[c] || 0), 0)
  return { n: l.map((x) => x.n).join(', '), k: total('k'), p: total('p'), h: total('h'), f: total('f'), l }
}

// ---------- Buscar comida ----------
// Deja las palabras en su raíz para que "huevos fritos", "Huevo frito" y "guevo frito" se encuentren igual.
const SOBRAN = new Set(['de', 'del', 'con', 'y', 'e', 'o', 'la', 'el', 'los', 'las', 'en', 'un', 'una', 'unos', 'unas', 'al', 'a', 'sin', 'comi', 'dos', 'tres', 'medio', 'media'])
export function raices(t) {
  return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter((p) => p && !SOBRAN.has(p))
    .map((p) => p.replace(/^gue/, 'hue').replace(/v/g, 'b').replace(/z/g, 's').replace(/c(?=[ei])/g, 's').replace(/ll/g, 'y').replace(/h/g, ''))
    .map((p) => (p.length > 3 ? p.replace(/s$/, '').replace(/[aeo]$/, '') : p))
}
// Primero lo que tiene todas las palabras; si no hay nada así, lo que más se parece.
export function buscar(lista, texto) {
  const q = raices(texto)
  if (!q.length) return lista
  const con = lista.map((x) => {
    const nombre = raices(x.n)
    const todas = [...nombre, ...raices(x.alias || '')]
    const hay = q.filter((r) => todas.some((p) => p.startsWith(r))).length
    const exactas = q.filter((r) => nombre.includes(r)).length
    return { x, hay, puntos: hay * 10 + exactas * 3 + (nombre[0]?.startsWith(q[0]) ? 2 : 0) - nombre.length * 0.5 }
  }).filter((r) => r.hay)
  const completas = con.filter((r) => r.hay === q.length)
  return (completas.length ? completas : con).sort((a, b) => b.puntos - a.puntos).map((r) => r.x)
}
// "2 huevos fritos" -> 2
export function cantidadEn(texto) {
  const n = Number(texto.trim().match(/^(\d{1,2}(?:[.,]\d)?)\s+\D/)?.[1].replace(',', '.'))
  return n > 0 && n <= 30 ? n : 1
}

// Convierte un producto de Open Food Facts en algo que se puede anotar, o null si viene incompleto o absurdo.
export function deProducto(p) {
  const k = Number(p?.nutriments?.['energy-kcal_100g'] ?? NaN)
  const nombre = String(p?.product_name || '').trim().slice(0, 60)
  if (!nombre || !(k >= 0 && k <= 900)) return null
  const marca = String(p.brands || '').split(',')[0].trim().slice(0, 30)
  const de = (c) => Math.min(100, Math.max(0, Number(p.nutriments[`${c}_100g`]) || 0))
  const g = Number(p.serving_quantity)
  const porcion = g >= 5 && g <= 1000
  return {
    n: marca && !nombre.toLowerCase().includes(marca.toLowerCase()) ? `${nombre}, ${marca}` : nombre,
    k, p: de('proteins'), h: de('carbohydrates'), f: de('fat'),
    g: porcion ? g : 100, med: porcion ? 'porción del paquete' : 'porción', meds: porcion ? 'porciones del paquete' : 'porciones',
  }
}

// Un día cuenta como anotado si tiene al menos las comidas principales.
export const diaAnotado = (d, p) => Object.keys(d?.c || {}).length >= Math.min(3, p.comidas)

// ---------- Menú ----------
export const platosPara = (momento, noComo) => PLATOS.filter((x) => x.en.includes(momento) && !x.ing.some((i) => noComo.includes(i.a)))

const suma = (items, campo) => items.reduce((s, i) => s + (ALIMENTOS[i.a][campo] * i.g) / 100, 0)

// Ajusta las porciones de un plato para que se acerque a las calorías pedidas, en medidas que se puedan servir.
export function porciones(plato, kcal) {
  const fijos = plato.ing.filter((i) => ALIMENTOS[i.a].fijo)
  const resto = plato.ing.filter((i) => !ALIMENTOS[i.a].fijo)
  const f = entre((kcal - suma(fijos, 'k')) / suma(resto, 'k'), 0.4, 2.4)
  const items = plato.ing.map((i) => {
    const al = ALIMENTOS[i.a]
    const paso = al.medG * al.paso
    return al.fijo ? { ...i } : { a: i.a, g: Math.max(paso, aprox(i.g * f, paso)) }
  })
  const total = (c) => Math.round(suma(items, c))
  return { items, k: total('k'), p: total('p'), h: total('c'), f: total('g') }
}

// Menú de lunes a domingo: { fecha: [{ m, plato, items, k, p }] }. `platos` son los cambios hechos a mano.
export function menuSemana(lun, perfil, objetivo, platos = {}) {
  const usados = {}
  const semana = {}
  for (let d = 0; d < 7; d++) {
    const dia = sumar(lun, d)
    const reparto = Object.entries(REPARTO[perfil.comidas])
    let quedan = objetivo
    let parte = 1
    const principales = []
    const hoy = []
    semana[dia] = reparto.map(([m, r]) => {
      const opciones = platosPara(m, perfil.noComo)
      const puntos = (x) => {
        const u = usados[x.id] || []
        return azar(`${dia}${m}${x.id}`) - u.length * 0.6 - (u.includes(d - 1) ? 1 : 0) - (hoy.includes(x.id) ? 5 : 0) - (principales.includes(x.ing[0].a) ? 0.7 : 0)
      }
      const auto = opciones.map((x) => [puntos(x), x]).sort((a, b) => b[0] - a[0])[0]?.[1]
      if (auto) {
        ;(usados[auto.id] ||= []).push(d)
        hoy.push(auto.id)
        if ('AC'.includes(m)) principales.push(auto.ing[0].a)
      }
      const plato = opciones.find((x) => x.id === platos[`${dia}${m}`]) || auto || null
      // Lo que sobra o falta por redondear en una comida pasa a las siguientes.
      const s = plato && porciones(plato, (quedan * r) / parte)
      parte -= r
      if (s) quedan -= s.k
      else quedan -= objetivo * r
      return { m, plato, meta: objetivo * r, ...(s || { items: [], k: 0, p: 0, h: 0, f: 0 }) }
    })
  }
  return semana
}

const FRAC = { 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' }
export function medida(a, g) {
  const al = ALIMENTOS[a]
  const n = aprox(g / al.medG, 0.25)
  const ent = Math.floor(n)
  return `${ent || ''}${FRAC[n - ent]} ${n > 1 ? al.meds : al.med}`
}

// Lista de compras: suma los ingredientes de los días dados, en peso para comprar.
export function compras(menu, personas = 1) {
  const t = {}
  for (const c of Object.values(menu).flat()) for (const i of c.items) t[i.a] = (t[i.a] || 0) + i.g * personas
  const grupos = {}
  for (const [a, g] of Object.entries(t)) {
    const al = ALIMENTOS[a]
    const unidad = ['huevo', 'arepa', 'atun'].includes(a)
    const cuanto = unidad ? contar(Math.ceil(g / al.medG), a === 'atun' ? 'lata' : 'unidad') : peso(g * (al.crudo || 1), ['leche', 'aceite'].includes(a))
    ;(grupos[al.grupo] ||= []).push({ a, n: al.n, cuanto })
  }
  const orden = [...new Set(Object.values(ALIMENTOS).map((x) => x.grupo))]
  return Object.fromEntries(orden.filter((x) => grupos[x]).map((x) => [x, grupos[x]]))
}
const contar = (n, que) => `${n} ${n === 1 ? que : que === 'lata' ? 'latas' : 'unidades'}`
function peso(g, liquido) {
  if (g >= 1000) return `${(Math.ceil(g / 100) / 10).toLocaleString('es-CO')} ${liquido ? (g <= 1000 ? 'litro' : 'litros') : 'kg'}`
  return `${Math.ceil(g / 10) * 10} ${liquido ? 'ml' : 'g'}`
}

// ---------- Ejercicio ----------
// Cada "etapa" es una semana de rutinas cumplidas. Sube repeticiones y cada 4 etapas sube de nivel.
// Minutos de ejercicio de un día: los de la rutina (si toca) y los que se hicieron, con las otras actividades.
export function ejercicioDia(e, k) {
  const toca = k >= e.inicio && e.perfil.dias.includes(diaSemana(k)) ? e.perfil.minutos : 0
  const d = e.dias[k]
  return { meta: toca, lleva: Math.round(e.perfil.minutos * (d?.fin ? 1 : d?.parte || 0)) + (d?.ej || []).reduce((s, x) => s + (Number(x.min) || 0), 0) }
}
// Lo mismo de lunes a domingo, con el total.
export function ejercicioSemana(e, k) {
  const dias = Array.from({ length: 7 }, (_, i) => sumar(lunes(k), i)).map((f) => ({ k: f, ...ejercicioDia(e, f) }))
  const total = (c) => dias.reduce((s, d) => s + d[c], 0)
  return { dias, meta: total('meta'), lleva: total('lleva') }
}

// Series hechas de un paso. Un día marcado como cumplido las tiene todas.
export const seriesHechas = (d, p) => (d?.fin ? p.series : Math.min(p.series, Number(d?.series?.[p.id]) || 0))
// Anota cuántas series van de un paso. Devuelve true si con esto se completó la rutina.
export function marcarSeries(d, pasos, i, n) {
  d.series = Object.fromEntries(pasos.map((p) => [p.id, p.i === i ? n : seriesHechas(d, p)]).filter(([, x]) => x > 0))
  const antes = d.fin
  d.fin = false
  d.parte = pasos.reduce((s, p) => s + seriesHechas(d, p) / p.series, 0) / pasos.length
  d.fin = pasos.every((p) => seriesHechas(d, p) >= p.series)
  return d.fin && !antes
}

// En qué va el plan. Con `antesDe` solo cuenta lo hecho antes de ese día, para que su rutina no cambie al terminarla.
export function etapa(e, antesDe = '9999') {
  const hechas = Object.entries(e.dias).filter(([k, d]) => d.fin && k < antesDe).length
  const n = Math.floor(hechas / Math.max(1, e.perfil.dias.length))
  const vuelta = Math.floor(n / 4)
  return { n, vuelta, fase: n % 4, nivel: Math.min(3, e.perfil.nivel + vuelta) }
}

const sirve = (x, p) => (!x.equipo || p.equipo.includes(x.equipo)) && !x.evita.some((c) => p.cuidado.includes(c))
const ordenar = (lista, semilla) => lista.map((x) => [azar(semilla + x.id) + (x.equipo ? 0.5 : 0), x]).sort((a, b) => b[0] - a[0]).map((x) => x[1])
const ZONAS = ['pierna', 'empuje', 'cadera', 'tiron', 'centro', 'pierna', 'empuje', 'centro']

// Rutina de un día de la semana (0 = lunes), o null si es de descanso.
export function rutina(p, et, dow, cambios = {}) {
  const pos = [...p.dias].sort((a, b) => a - b).indexOf(dow)
  if (pos < 0) return null
  const calentar = p.minutos <= 20 ? 3 : 5
  const cerrar = p.minutos <= 20 ? 2 : 4
  const util = p.minutos - calentar - cerrar
  const extra = { calentar, cerrar, minutos: p.minutos }
  const girar = (lista, k) => lista[(cambios[k] || 0) % lista.length]

  // Con 2 días o menos todo es fuerza; con más, se alterna con cardio.
  if (p.dias.length > 2 && pos % 2 === 1) {
    const c = girar(ordenar(CARDIO.filter((x) => sirve(x, p)), `c${dow}${et.vuelta}`), `${dow}-0`)
    const fuerte = [1, 2, 3][et.nivel - 1]
    const suave = [2, 2, 1][et.nivel - 1]
    const vueltas = Math.max(1, Math.floor(util / (fuerte + suave)))
    return { tipo: 'cardio', nombre: c.n, ...extra, cardio: c, fuerte, suave, vueltas }
  }

  const series = et.nivel + 1
  const reps = 8 + et.fase * 2
  const cuantos = entre(Math.floor(util / (series * 1.7)), 2, ZONAS.length)
  const ya = []
  const lista = ZONAS.slice(0, cuantos).map((zona, i) => {
    const cand = ordenar(EJERCICIOS.filter((x) => x.zona === zona && x.nivel <= et.nivel && sirve(x, p) && !ya.includes(x.id)), `f${dow}${et.vuelta}`)
    if (!cand.length) return null
    const x = girar(cand, `${dow}-${i}`)
    ya.push(x.id)
    return { i, x, dosis: `${series} series de ${x.tipo === 's' ? `${15 + et.fase * 5 + (et.nivel - 1) * 10} segundos` : `${reps} repeticiones`}` }
  }).filter(Boolean)
  return { tipo: 'fuerza', nombre: 'Fuerza', ...extra, lista }
}

// ---------- Copia de seguridad ----------
export function leerCopia(texto) {
  let d
  try {
    d = JSON.parse(texto)
  } catch {
    return null
  }
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x)
  const e = d?.app === 'miplan' && d.datos
  const p = obj(e) && e.perfil
  const listas = ['dias', 'equipo', 'cuidado', 'salud', 'noComo']
  const nums = ['nacimiento', 'estatura', 'meta', 'ritmo', 'minutos', 'actividad', 'nivel', 'comidas']
  if (!obj(p) || !MINIMO[p.sexo] || !REPARTO[p.comidas] || !ACTIVIDAD[p.actividad]) return null
  if (!listas.every((k) => Array.isArray(p[k])) || !nums.every((k) => Number.isFinite(p[k]))) return null
  if (!obj(e.pesos) || !obj(e.dias) || !Object.values(e.pesos).every(Number.isFinite) || !/^\d{4}-\d\d-\d\d$/.test(e.inicio)) return null
  return e
}
