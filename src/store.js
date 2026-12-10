// Guardado de los hábitos, lo que marcas cada día, premios y castigos. Todo se
// queda en el navegador del celular (localStorage); no se envía a ningún servidor.
import { useSyncExternalStore } from 'react'
import { dateKey, normalizeLog } from './logic.js'
import { DEFAULT_SETTINGS, losesPoints } from './rewards.js'
import { DEFAULT_COLORS, ICON_NAMES } from './theme.js'

const HABITS = 'habitos.lista.v1'
const LOG = 'habitos.registro.v1'
const EXTRAS = 'habitos.premios.v1'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Sin espacio o sin permiso: los datos siguen en memoria mientras la página esté abierta.
  }
}

const EMPTY_EXTRAS = { rewards: [], redemptions: [], rules: [], ruleDone: {}, settings: {}, trophies: [] }

function load() {
  const extras = { ...EMPTY_EXTRAS, ...read(EXTRAS, {}) }
  return {
    habits: read(HABITS, []),
    log: normalizeLog(read(LOG, {})),
    ...extras,
    settings: { ...DEFAULT_SETTINGS, ...extras.settings },
  }
}

// state = { habits: [{ id, name, icon, color, days: [0..6], target, createdAt }],
//           log: { 'AAAA-MM-DD': { id: veces } },
//           rewards: [{ id, name, cost }], redemptions: [{ id, name, cost, date }],
//           rules: [{ id, text, habitId, days, createdAt }], ruleDone: { clave: fecha },
//           settings: DEFAULT_SETTINGS }
let state = load()
const listeners = new Set()

function commit(change) {
  state = { ...state, ...change }
  write(HABITS, state.habits)
  write(LOG, state.log)
  const { rewards, redemptions, rules, ruleDone, settings, trophies } = state
  write(EXTRAS, { rewards, redemptions, rules, ruleDone, settings, trophies })
  for (const l of listeners) l()
}

function subscribe(l) {
  listeners.add(l)
  return () => listeners.delete(l)
}

// Si la app está abierta en dos pestañas, se mantienen iguales.
window.addEventListener('storage', (e) => {
  if (![HABITS, LOG, EXTRAS].includes(e.key)) return
  state = load()
  for (const l of listeners) l()
})

export const useStore = () => useSyncExternalStore(subscribe, () => state)

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2)

const clamp = (n, min, max) => Math.min(max, Math.max(min, Math.round(Number(n) || 0)))

// ---------- Hábitos ----------

/** Valores para un hábito nuevo: el color va rotando para que no se repitan. */
export function blankHabit() {
  return {
    name: '',
    icon: ICON_NAMES[0],
    color: DEFAULT_COLORS[state.habits.length % DEFAULT_COLORS.length],
    days: [0, 1, 2, 3, 4, 5, 6],
    target: 1,
  }
}

export function saveHabit(habit) {
  const clean = {
    name: habit.name.trim(),
    icon: habit.icon,
    color: habit.color,
    days: [...habit.days].sort(),
    target: clamp(habit.target, 1, 99),
    reminder: /^\d{2}:\d{2}$/.test(habit.reminder || '') ? habit.reminder : null,
  }
  if (habit.id) {
    commit({ habits: state.habits.map((h) => (h.id === habit.id ? { ...h, ...clean } : h)) })
  } else {
    commit({ habits: [...state.habits, { id: newId(), createdAt: dateKey(), ...clean }] })
  }
}

export function deleteHabit(id) {
  const log = {}
  for (const [k, counts] of Object.entries(state.log)) {
    const { [id]: _, ...rest } = counts
    if (Object.keys(rest).length) log[k] = rest
  }
  commit({
    habits: state.habits.filter((h) => h.id !== id),
    log,
    rules: state.rules.filter((r) => r.habitId !== id),
  })
}

/** Cambia cuántas veces se hizo un hábito un día (entre 0 y su meta). */
export function setCount(habit, k, n) {
  const value = clamp(n, 0, habit.target || 1)
  const day = { ...(state.log[k] || {}) }
  if (value) day[habit.id] = value
  else delete day[habit.id]
  const log = { ...state.log }
  if (Object.keys(day).length) log[k] = day
  else delete log[k]
  commit({ log })
}

// ---------- Premios ----------

export function addReward(name, cost) {
  commit({ rewards: [...state.rewards, { id: newId(), name: name.trim(), cost: clamp(cost, 1, 100000) }] })
}

export function deleteReward(id) {
  commit({ rewards: state.rewards.filter((r) => r.id !== id) })
}

/** Canjea un premio. `kind: 'sobre'` es un sobre sorpresa (da un trofeo). */
export function redeem(reward, kind = 'premio') {
  const entry = { id: newId(), name: reward.name, cost: reward.cost, date: dateKey(), kind }
  commit({ redemptions: [...state.redemptions, entry] })
}

// ---------- Castigos y ajustes ----------

export function addRule({ text, habitId, days }) {
  const rule = { id: newId(), text: text.trim(), habitId: habitId || null, days: clamp(days, 1, 30), createdAt: dateKey() }
  commit({ rules: [...state.rules, rule] })
}

export function deleteRule(id) {
  commit({ rules: state.rules.filter((r) => r.id !== id) })
}

export function payPunishment(key) {
  commit({ ruleDone: { ...state.ruleDone, [key]: dateKey() } })
}

export function updateSettings(change) {
  const settings = { ...state.settings, ...change }
  // Perder puntos solo cuenta desde el día en que se activa, nunca hacia atrás.
  if (!losesPoints(settings)) settings.penaltySince = null
  else if (!settings.penaltySince) settings.penaltySince = dateKey()
  commit({ settings })
}

// ---------- Trofeos ----------

export function addTrophy(trophy) {
  commit({ trophies: [...state.trophies, { ...trophy, date: dateKey() }] })
}

/** Borra una imagen de la galería. No devuelve la imagen por elegir que se usó. */
export function deleteTrophy(id) {
  if (!state.trophies.some((t) => t.id === id)) return
  const removed = (state.settings.trophiesRemoved || 0) + 1
  commit({ trophies: state.trophies.filter((t) => t.id !== id), settings: { ...state.settings, trophiesRemoved: removed } })
}
