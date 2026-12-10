// Cálculos con fechas, rachas y progreso. Todo es puro (sin guardar nada) para
// poder probarlo. Las fechas se manejan como texto 'AAAA-MM-DD' en hora local.

const pad = (n) => String(n).padStart(2, '0')

export function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function fromKey(k) {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(k, n) {
  const d = fromKey(k)
  d.setDate(d.getDate() + n)
  return dateKey(d)
}

/** La primera versión guardaba cada día como lista de ids; ahora es { id: veces }. */
export function normalizeLog(raw) {
  const log = {}
  for (const [k, v] of Object.entries(raw || {})) {
    log[k] = Array.isArray(v) ? Object.fromEntries(v.map((id) => [id, 1])) : v
  }
  return log
}

/** Día de la semana con 0 = lunes … 6 = domingo. */
export function weekday(k) {
  return (fromKey(k).getDay() + 6) % 7
}

export const DAY_LETTERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
export const DAY_NAMES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

/** ¿Le toca este hábito ese día? */
export function isDue(habit, k) {
  return k >= habit.createdAt && habit.days.includes(weekday(k))
}

/** Cuántas veces se marcó un hábito ese día. El registro es { 'AAAA-MM-DD': { id: veces } }. */
export function countOf(log, habitId, k) {
  return log[k]?.[habitId] || 0
}

/** Veces al día que pide el hábito (1 si no se indicó). */
export const targetOf = (habit) => habit.target || 1

/** ¿Llegó a la meta del día? */
export function isDone(log, habit, k) {
  return countOf(log, habit.id, k) >= targetOf(habit)
}

/** Racha de un hábito: días que le tocaban, seguidos, cumplidos. Hoy sin marcar no la rompe. */
export function habitStreak(habit, log, today) {
  let k = today
  if (isDue(habit, k) && !isDone(log, habit, k)) k = addDays(k, -1)
  let n = 0
  while (k >= habit.createdAt) {
    if (isDue(habit, k)) {
      if (!isDone(log, habit, k)) break
      n++
    }
    k = addDays(k, -1)
  }
  return n
}

export function bestHabitStreak(habit, log, today) {
  let best = 0
  let cur = 0
  for (let k = habit.createdAt; k <= today; k = addDays(k, 1)) {
    if (!isDue(habit, k)) continue
    if (isDone(log, habit, k)) best = Math.max(best, ++cur)
    else if (k !== today) cur = 0
  }
  return best
}

/** Cuántos hábitos tocaban y cuántos se hicieron ese día. */
export function dayStatus(habits, log, k) {
  const due = habits.filter((h) => isDue(h, k))
  const done = due.filter((h) => isDone(log, h, k)).length
  return { due: due.length, done, complete: due.length > 0 && done === due.length }
}

export function firstDay(habits) {
  return habits.reduce((min, h) => (h.createdAt < min ? h.createdAt : min), '9999-12-31')
}

/** Días seguidos con todos los hábitos cumplidos (los días sin hábitos no cuentan ni rompen). */
export function overallStreak(habits, log, today) {
  if (habits.length === 0) return 0
  const start = firstDay(habits)
  let k = today
  if (!dayStatus(habits, log, k).complete) k = addDays(k, -1)
  let n = 0
  while (k >= start) {
    const s = dayStatus(habits, log, k)
    if (s.due > 0) {
      if (!s.complete) break
      n++
    }
    k = addDays(k, -1)
  }
  return n
}

export function bestOverallStreak(habits, log, today) {
  if (habits.length === 0) return 0
  let best = 0
  let cur = 0
  for (let k = firstDay(habits); k <= today; k = addDays(k, 1)) {
    const s = dayStatus(habits, log, k)
    if (s.due === 0) continue
    if (s.complete) best = Math.max(best, ++cur)
    else if (k !== today) cur = 0
  }
  return best
}

/** Porcentaje (0–100) de hábitos cumplidos entre dos fechas, o null si no tocaba ninguno. */
export function completionRate(habits, log, from, to) {
  let due = 0
  let done = 0
  for (let k = from; k <= to; k = addDays(k, 1)) {
    const s = dayStatus(habits, log, k)
    due += s.due
    done += s.done
  }
  return due === 0 ? null : Math.round((done / due) * 100)
}

/** Los 7 días (lunes a domingo) de la semana de esa fecha. */
export function weekKeys(k) {
  const monday = addDays(k, -weekday(k))
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** Semanas completas (lunes a domingo) que terminan en la semana de esa fecha. */
export function recentWeeks(k, count) {
  const lastMonday = addDays(k, -weekday(k))
  return Array.from({ length: count }, (_, w) => weekKeys(addDays(lastMonday, (w - count + 1) * 7)))
}

export function frequencyLabel(days) {
  if (days.length === 7) return 'Todos los días'
  if (days.length === 5 && days.every((d) => d < 5)) return 'Entre semana'
  if (days.length === 2 && days.includes(5) && days.includes(6)) return 'Fines de semana'
  return [...days].sort().map((d) => DAY_LETTERS[d]).join(' · ')
}
