// Cálculos del control de turno. Aquí no se toca la pantalla ni el guardado.
//
// Un día es una lista de "marcas": { t: momento en milisegundos, e: estado que empieza, nota }.
// El tiempo nunca se cuenta segundo a segundo: sale de restar las horas de las marcas,
// por eso sigue correcto aunque se cierre la página.

export const NOMBRES = { trabajo: 'Trabajo', break: 'Break', issue: 'Sin Internet', fuera: 'Desconectado' }

const dos = (n) => String(n).padStart(2, '0')

// ---------- Fechas y formatos ----------
export function claveDia(ms) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

export function fechaDe(clave) {
  const [a, m, d] = clave.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export function sumarDias(clave, n) {
  const d = fechaDe(clave)
  d.setDate(d.getDate() + n)
  return claveDia(d.getTime())
}

export function lunesDe(clave) {
  return sumarDias(clave, -((fechaDe(clave).getDay() + 6) % 7))
}

// 3725000 -> "1:02:05"
export function duracion(ms) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(s / 3600)}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`
}

// Hora del día con segundos, en formato 24 h (el que usan los campos de hora).
export function hora(ms) {
  const d = new Date(ms)
  return `${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`
}

export function momento(clave, texto) {
  const [h, m, s = 0] = texto.split(':').map(Number)
  const d = fechaDe(clave)
  d.setHours(h, m, s, 0)
  return d.getTime()
}

// Acepta "8", "8.5", "8,5" u "8:30". Vacío = sin meta (null). Texto inválido = NaN.
export function leerHoras(texto) {
  const t = texto.trim().replace(',', '.')
  if (!t) return null
  const conMinutos = t.match(/^(\d+):([0-5]\d)$/)
  const horas = conMinutos ? Number(conMinutos[1]) + conMinutos[2] / 60 : /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN
  return horas > 0 ? Math.round(horas * 3600) * 1000 : NaN
}

export function escribirHoras(ms) {
  if (!ms) return ''
  const min = Math.round(ms / 60000)
  return min % 60 ? `${Math.floor(min / 60)}:${dos(min % 60)}` : String(min / 60)
}

// ---------- Marcas de un día ----------
// Ordena, une tramos seguidos del mismo tipo y quita un "desconectado" al inicio.
export function normalizar(marcas) {
  const res = []
  for (const m of [...marcas].sort((a, b) => a.t - b.t)) {
    const ult = res.at(-1)
    if (!ult && m.e === 'fuera') continue
    if (ult && ult.e === m.e) {
      const notas = [...new Set([ult.nota, m.nota].filter(Boolean))].join(' · ')
      if (notas) ult.nota = notas
    } else res.push({ ...m })
  }
  return res
}

export const estadoFinal = (marcas = []) => marcas.at(-1)?.e ?? 'fuera'

function estadoEn(marcas, t) {
  return marcas.findLast((m) => m.t <= t) ?? { e: 'fuera' }
}

// Botones: empieza un estado nuevo ahora mismo.
export function marcar(marcas, e, ahora) {
  const t = Math.floor(ahora / 1000) * 1000
  const ult = marcas.at(-1)
  return [...marcas, { t: ult ? Math.max(t, ult.t + 1000) : t, e }]
}

// Un tramo sin terminar llega hasta ahora si es de hoy. Si es de otro día
// (faltó el logout) vale cero hasta que se corrija.
export function tramos(marcas, clave, ahora) {
  const esHoy = clave === claveDia(ahora)
  return marcas
    .map((m, i) => {
      const sig = marcas[i + 1]
      const fin = sig ? sig.t : esHoy ? Math.max(ahora, m.t) : m.t
      return { i, e: m.e, nota: m.nota ?? '', ini: m.t, fin, abierto: !sig }
    })
    .filter((x) => !(x.abierto && x.e === 'fuera'))
}

const CERO = () => ({ trabajo: 0, break: 0, issue: 0 })

export function totalesDia(marcas, clave, ahora) {
  const tot = CERO()
  for (const x of tramos(marcas ?? [], clave, ahora)) if (x.e !== 'fuera') tot[x.e] += x.fin - x.ini
  return tot
}

export const faltaLogout = (marcas, clave, ahora) => clave < claveDia(ahora) && estadoFinal(marcas) !== 'fuera'

// Suma los días entre dos fechas, ambas incluidas.
export function totalesRango(dias, desde, hasta, ahora) {
  const tot = CERO()
  for (const clave in dias) {
    if (clave < desde || clave > hasta) continue
    const d = totalesDia(dias[clave].marcas, clave, ahora)
    for (const k in tot) tot[k] += d[k]
  }
  return tot
}

// ---------- Correcciones a mano ----------
// Al mover una hora se mueve también el borde del tramo vecino, para no dejar huecos.
export function editarTramo(marcas, i, { e, ini, fin, nota }, ahora) {
  const previa = marcas[i - 1]
  const sig = marcas[i + 1]
  const despues = marcas[i + 2]
  if (ini > ahora || (fin && fin > ahora)) throw new Error('La hora no puede estar en el futuro.')
  if (sig && !fin) throw new Error('Escribe la hora en que terminó.')
  if (fin && fin <= ini) throw new Error('La hora de fin debe ser después de la de inicio.')
  if (previa && ini <= previa.t) throw new Error(`Debe empezar después de las ${hora(previa.t)}, cuando inicia el tramo anterior.`)
  if (despues && fin >= despues.t) throw new Error(`Debe terminar antes de las ${hora(despues.t)}, cuando termina el tramo siguiente.`)
  const res = marcas.map((m) => ({ ...m }))
  res[i] = { t: ini, e, ...(nota ? { nota } : {}) }
  if (sig) res[i + 1].t = fin
  // Terminar un tramo abierto: de una pausa se vuelve al trabajo; del trabajo se sale.
  else if (fin) res.push({ t: fin, e: e === 'trabajo' ? 'fuera' : 'trabajo' })
  return normalizar(res)
}

// Quitar una pausa la convierte en tiempo trabajado; quitar trabajo lo deja sin contar.
export function quitarTramo(marcas, i) {
  const res = marcas.map((m) => ({ ...m }))
  res[i] = { t: res[i].t, e: res[i].e === 'trabajo' ? 'fuera' : 'trabajo' }
  return normalizar(res)
}

// Pone un tramo encima de lo que hubiera; al terminar sigue lo que había a esa hora.
export function agregarTramo(marcas, { e, ini, fin, nota }, ahora) {
  if (fin <= ini) throw new Error('La hora de fin debe ser después de la de inicio.')
  if (fin > ahora) throw new Error('La hora no puede estar en el futuro.')
  return normalizar([
    ...marcas.filter((m) => m.t < ini),
    { t: ini, e, ...(nota ? { nota } : {}) },
    { ...estadoEn(marcas, fin), t: fin },
    ...marcas.filter((m) => m.t > fin),
  ])
}

// ---------- Metas ----------
// La meta mensual vale desde el mes en que se guarda, para no cambiar meses pasados.
export function metaDelMes(metas, mes) {
  const meses = Object.keys(metas).sort()
  const m = meses.findLast((x) => x <= mes) ?? meses[0]
  return m ? metas[m] : null
}

// Días de lunes a viernes desde esa fecha (incluida) hasta fin de mes.
export function diasHabilesRestantes(clave) {
  let n = 0
  for (let c = clave; c.slice(0, 7) === clave.slice(0, 7); c = sumarDias(c, 1)) {
    const dia = fechaDe(c).getDay()
    if (dia > 0 && dia < 6) n++
  }
  return n
}
