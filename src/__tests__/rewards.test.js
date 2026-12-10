import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, medals, pointsSummary, punishments } from '../rewards.js'
import { normalizeLog } from '../logic.js'

const ALL = [0, 1, 2, 3, 4, 5, 6]
const agua = { id: 'a', createdAt: '2026-12-07', days: ALL }
const leer = { id: 'b', createdAt: '2026-12-07', days: ALL }

const base = (over = {}) => ({
  habits: [agua, leer],
  log: {},
  redemptions: [],
  rules: [],
  ruleDone: {},
  settings: { ...DEFAULT_SETTINGS },
  ...over,
})

describe('puntos', () => {
  it('suma por hábito y bono por día completo', () => {
    const data = base({ log: { '2026-12-07': { a: 1, b: 1 }, '2026-12-08': { a: 1 } } })
    const p = pointsSummary(data, '2026-12-08')
    // día 7: 2×10 + 20 de bono; día 8: 10
    expect(p.earned).toBe(50)
    expect(p.balance).toBe(50)
    expect(p.todayEarned).toBe(10)
  })

  it('da bono cada 7 días seguidos', () => {
    const log = {}
    for (let d = 7; d <= 13; d++) log[`2026-12-${String(d).padStart(2, '0')}`] = { a: 1, b: 1 }
    const p = pointsSummary(base({ log }), '2026-12-13')
    expect(p.earned).toBe(7 * 40 + 50)
  })

  it('resta lo canjeado', () => {
    const data = base({
      log: { '2026-12-07': { a: 1, b: 1 } },
      redemptions: [{ id: 'r', name: 'Película', cost: 30, date: '2026-12-08' }],
    })
    expect(pointsSummary(data, '2026-12-08').balance).toBe(10)
  })

  it('resta por no cumplir solo desde que se activa y nunca baja de 0', () => {
    const settings = { ...DEFAULT_SETTINGS, penaltyMode: 'puntos', penaltyPoints: 5, penaltySince: '2026-12-08' }
    const data = base({ settings, log: { '2026-12-07': { a: 1 }, '2026-12-08': { a: 1 } } })
    const p = pointsSummary(data, '2026-12-10')
    // día 7: +10 (sin multa); día 8: +10 −5; día 9: −10 → queda en 5; hoy (10) no se multa aún
    expect(p.lost).toBe(15)
    expect(p.balance).toBe(5)
    const empty = pointsSummary(base({ settings }), '2026-12-12')
    expect(empty.balance).toBe(0)
  })
})

describe('castigos', () => {
  it('toca un castigo al juntar los días fallados', () => {
    const rules = [{ id: 'r1', text: '20 sentadillas', habitId: 'a', days: 2, createdAt: '2026-12-07' }]
    const data = base({ rules, log: { '2026-12-07': { a: 1 } } })
    // falla 8 y 9 → castigo el 9; hoy (10) no cuenta todavía
    const list = punishments(data, '2026-12-10')
    expect(list.map((p) => p.date)).toEqual(['2026-12-09'])
  })

  it('cuenta días incompletos si no se elige hábito', () => {
    const rules = [{ id: 'r2', text: 'Sin postre', habitId: null, days: 1, createdAt: '2026-12-07' }]
    const data = base({ rules, log: { '2026-12-07': { a: 1, b: 1 }, '2026-12-08': { a: 1 } } })
    expect(punishments(data, '2026-12-09').map((p) => p.date)).toEqual(['2026-12-08'])
  })
})

describe('medallas', () => {
  it('desbloquea según lo cumplido', () => {
    const data = base({ log: { '2026-12-07': { a: 1, b: 1 } } })
    const m = Object.fromEntries(medals(data, '2026-12-07').map((x) => [x.id, x]))
    expect(m['primer-paso'].unlocked).toBe(true)
    expect(m['dia-redondo'].unlocked).toBe(true)
    expect(m['racha-3'].unlocked).toBe(false)
    expect(m['racha-3'].value).toBe(1)
  })
})

describe('datos guardados', () => {
  it('convierte el formato viejo de días marcados', () => {
    expect(normalizeLog({ '2026-12-07': ['a', 'b'], '2026-12-08': { a: 3 } })).toEqual({
      '2026-12-07': { a: 1, b: 1 },
      '2026-12-08': { a: 3 },
    })
  })
})
