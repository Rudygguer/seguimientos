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

describe('trofeos', () => {
  it('da uno por medalla, por semana seguida y por sobre', async () => {
    const { trophiesEarned } = await import('../rewards.js')
    const log = {}
    for (let d = 7; d <= 13; d++) log[`2026-12-${String(d).padStart(2, '0')}`] = { a: 1, b: 1 }
    const data = base({ log, redemptions: [{ id: 's', name: 'Sobre sorpresa', cost: 50, date: '2026-12-13', kind: 'sobre' }] })
    // medallas: primer paso, día redondo, 3 y 7 días, te lo ganaste = 5; 1 semana; 1 sobre
    expect(trophiesEarned(data, '2026-12-13')).toBe(7)
  })

  it('las fotos guardadas o borradas ya no se pueden volver a elegir', async () => {
    const { trophiesToOpen } = await import('../rewards.js')
    const log = { '2026-12-07': { a: 1, b: 1 } } // primer paso + día redondo = 2 medallas
    const data = base({ log, trophies: [{ id: 'x', theme: 'Gatos' }] })
    expect(trophiesToOpen(data, '2026-12-07')).toBe(1)
    expect(trophiesToOpen({ ...data, settings: { ...data.settings, trophiesRemoved: 1 } }, '2026-12-07')).toBe(0)
    expect(trophiesToOpen({ ...data, settings: { ...data.settings, trophiesRemoved: 5 } }, '2026-12-07')).toBe(0)
  })

  it('busca los temas en español y en inglés, y agrupa la galería por tema', async () => {
    const { albums, customTheme, queriesFor, THEMES } = await import('../trophies.js')
    expect(queriesFor(THEMES[0])).toEqual(['gatos', 'cats'])
    expect(queriesFor(customTheme('tigres blancos'))).toEqual(['tigres blancos'])
    expect(customTheme('gatos')).toBe(THEMES[0])
    const g = albums([
      { id: 1, theme: 'Gatos' },
      { id: 2, theme: 'Espacio' },
      { id: 3, theme: 'Gatos' },
    ])
    expect(g.map((a) => [a.name, a.items.map((t) => t.id)])).toEqual([
      ['Gatos', [3, 1]],
      ['Espacio', [2]],
    ])
  })
})

describe('avisos', () => {
  it('envía solo lo necesario: horas, pendientes de hoy y racha', async () => {
    const { buildPayload } = await import('../notify.js')
    const habits = [{ ...agua, reminder: '08:00', name: 'Agua' }, { ...leer, name: 'Leer' }]
    const data = base({ habits, log: { '2026-12-07': { a: 1, b: 1 }, '2026-12-08': { a: 1 } } })
    const p = buildPayload(data, '2026-12-08')
    expect(p.recordatorios).toEqual([{ id: 'a', nombre: 'Agua', hora: '08:00', dias: ALL, meta: 1 }])
    expect(p.estado).toEqual({ fecha: '2026-12-08', tocan: 2, faltan: 1, pendientes: ['b'], racha: 1 })
    expect(p.hora_resumen).toBe('21:00')
  })
})
