// Guardado de los hábitos y de lo que marcas cada día. Todo se queda en el
// navegador del celular (localStorage); no se envía a ningún servidor.
import { useSyncExternalStore } from 'react'
import { dateKey } from './logic.js'
import { COLOR_NAMES, ICON_NAMES } from './theme.js'

const HABITS = 'habitos.lista.v1'
const LOG = 'habitos.registro.v1'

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

// state = { habits: [{ id, name, icon, color, days: [0..6], createdAt }], log: { 'AAAA-MM-DD': [id] } }
let state = { habits: read(HABITS, []), log: read(LOG, {}) }
const listeners = new Set()

function commit(next) {
  state = next
  write(HABITS, state.habits)
  write(LOG, state.log)
  for (const l of listeners) l()
}

function subscribe(l) {
  listeners.add(l)
  return () => listeners.delete(l)
}

// Si la app está abierta en dos pestañas, se mantienen iguales.
window.addEventListener('storage', (e) => {
  if (e.key !== HABITS && e.key !== LOG) return
  state = { habits: read(HABITS, []), log: read(LOG, {}) }
  for (const l of listeners) l()
})

export const useStore = () => useSyncExternalStore(subscribe, () => state)

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2)

/** Valores para un hábito nuevo: el color va rotando para que no se repitan. */
export function blankHabit() {
  return {
    name: '',
    icon: ICON_NAMES[0],
    color: COLOR_NAMES[state.habits.length % COLOR_NAMES.length],
    days: [0, 1, 2, 3, 4, 5, 6],
  }
}

export function saveHabit(habit) {
  const clean = { name: habit.name.trim(), icon: habit.icon, color: habit.color, days: [...habit.days].sort() }
  if (habit.id) {
    commit({ ...state, habits: state.habits.map((h) => (h.id === habit.id ? { ...h, ...clean } : h)) })
  } else {
    const created = { id: newId(), createdAt: dateKey(), ...clean }
    commit({ ...state, habits: [...state.habits, created] })
  }
}

export function deleteHabit(id) {
  const log = {}
  for (const [k, ids] of Object.entries(state.log)) {
    const rest = ids.filter((x) => x !== id)
    if (rest.length) log[k] = rest
  }
  commit({ habits: state.habits.filter((h) => h.id !== id), log })
}

/** Marca o desmarca un hábito en un día. */
export function toggleDone(id, k) {
  const ids = state.log[k] || []
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
  const log = { ...state.log }
  if (next.length) log[k] = next
  else delete log[k]
  commit({ ...state, log })
}
