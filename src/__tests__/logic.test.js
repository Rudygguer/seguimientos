import { describe, expect, it } from 'vitest'
import {
  addDays,
  bestHabitStreak,
  bestOverallStreak,
  completionRate,
  countOf,
  dayStatus,
  frequencyLabel,
  habitStreak,
  isDone,
  isDue,
  overallStreak,
  recentWeeks,
  weekKeys,
  weekday,
} from '../logic.js'

const ALL = [0, 1, 2, 3, 4, 5, 6]
const agua = { id: 'a', createdAt: '2026-12-01', days: ALL }
// Solo lunes, miércoles y viernes
const correr = { id: 'c', createdAt: '2026-12-01', days: [0, 2, 4] }

/** Registro con los días indicados marcados para un hábito. */
function logWith(entries) {
  const log = {}
  for (const [id, keys] of Object.entries(entries)) for (const k of keys) (log[k] ||= {})[id] = 1
  return log
}

describe('fechas', () => {
  it('suma días cruzando meses y años', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('cuenta la semana desde el lunes', () => {
    expect(weekday('2026-12-07')).toBe(0) // lunes
    expect(weekday('2026-12-13')).toBe(6) // domingo
    expect(weekKeys('2026-12-10')[0]).toBe('2026-12-07')
    expect(weekKeys('2026-12-10')[6]).toBe('2026-12-13')
  })

  it('arma semanas recientes terminando en la actual', () => {
    const weeks = recentWeeks('2026-12-10', 3)
    expect(weeks).toHaveLength(3)
    expect(weeks[0][0]).toBe('2026-11-23')
    expect(weeks[2][6]).toBe('2026-12-13')
  })
})

describe('qué toca cada día', () => {
  it('respeta los días elegidos y la fecha de creación', () => {
    expect(isDue(correr, '2026-12-07')).toBe(true) // lunes
    expect(isDue(correr, '2026-12-08')).toBe(false) // martes
    expect(isDue(agua, '2026-11-30')).toBe(false) // antes de crearlo
  })
})

describe('rachas por hábito', () => {
  it('cuenta los días seguidos cumplidos', () => {
    const log = logWith({ a: ['2026-12-08', '2026-12-09', '2026-12-10'] })
    expect(habitStreak(agua, log, '2026-12-10')).toBe(3)
  })

  it('no rompe la racha si hoy aún no se ha marcado', () => {
    const log = logWith({ a: ['2026-12-08', '2026-12-09'] })
    expect(habitStreak(agua, log, '2026-12-10')).toBe(2)
  })

  it('se rompe si faltó un día que tocaba', () => {
    const log = logWith({ a: ['2026-12-07', '2026-12-09', '2026-12-10'] })
    expect(habitStreak(agua, log, '2026-12-10')).toBe(2)
  })

  it('salta los días que no tocaban', () => {
    // lun 7, mié 9 cumplidos; hoy jueves 10 no toca
    const log = logWith({ c: ['2026-12-07', '2026-12-09'] })
    expect(habitStreak(correr, log, '2026-12-10')).toBe(2)
  })

  it('guarda la mejor racha', () => {
    const log = logWith({ a: ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06'] })
    expect(bestHabitStreak(agua, log, '2026-12-06')).toBe(3)
  })
})

describe('varias veces al día', () => {
  const vasos = { id: 'v', createdAt: '2026-12-01', days: ALL, target: 8 }

  it('solo cuenta como hecho al llegar a la meta', () => {
    expect(isDone({ '2026-12-10': { v: 5 } }, vasos, '2026-12-10')).toBe(false)
    expect(isDone({ '2026-12-10': { v: 8 } }, vasos, '2026-12-10')).toBe(true)
    expect(countOf({ '2026-12-10': { v: 5 } }, 'v', '2026-12-10')).toBe(5)
  })
})

describe('progreso general', () => {
  const habits = [agua, correr]

  it('resume el día', () => {
    const log = logWith({ a: ['2026-12-07'] })
    expect(dayStatus(habits, log, '2026-12-07')).toEqual({ due: 2, done: 1, complete: false })
  })

  it('cuenta días seguidos con todo cumplido', () => {
    const log = logWith({
      a: ['2026-12-07', '2026-12-08', '2026-12-09'],
      c: ['2026-12-07', '2026-12-09'],
    })
    expect(overallStreak(habits, log, '2026-12-09')).toBe(3)
    expect(bestOverallStreak(habits, log, '2026-12-09')).toBe(3)
  })

  it('calcula el porcentaje cumplido', () => {
    const log = logWith({ a: ['2026-12-07', '2026-12-08'] })
    // lunes: 2 tocaban, 1 hecho; martes: 1 tocaba, 1 hecho
    expect(completionRate(habits, log, '2026-12-07', '2026-12-08')).toBe(67)
    expect(completionRate([], log, '2026-12-07', '2026-12-08')).toBeNull()
  })

  it('describe la frecuencia', () => {
    expect(frequencyLabel(ALL)).toBe('Todos los días')
    expect(frequencyLabel([0, 1, 2, 3, 4])).toBe('Entre semana')
    expect(frequencyLabel([5, 6])).toBe('Fines de semana')
    expect(frequencyLabel([4, 0, 2])).toBe('L · X · V')
  })
})
