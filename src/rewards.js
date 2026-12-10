// Puntos, castigos y medallas. Todo se calcula a partir de lo marcado, así que
// si marcas un día que se te olvidó, los puntos se corrigen solos.
import { addDays, bestOverallStreak, dayStatus, firstDay, isDone, isDue } from './logic.js'

export const DEFAULT_SETTINGS = {
  pointsPerHabit: 10, // por cada hábito cumplido
  dayBonus: 20, // por completar todos los del día
  streakBonus: 50, // cada 7 días seguidos con todo hecho
  penaltyMode: 'ninguno', // 'ninguno' | 'puntos' | 'castigos' | 'ambos'
  penaltyPoints: 5, // puntos que se pierden por hábito no hecho
  penaltySince: null, // desde qué día se restan puntos (el día en que se activó)
  summaryTime: '21:00', // aviso de la noche (null = apagado)
  streakTime: '20:00', // aviso de racha en riesgo (null = apagado)
  notifEnabled: false,
  trophyTheme: null, // { id, label, query } (null = el tema por defecto)
  sobreCost: 50, // puntos para elegir una imagen en la tienda
  trophiesRemoved: 0, // imágenes borradas de la galería (para no devolverlas)
}

export const PENALTY_MODES = [
  { id: 'ninguno', label: 'Ninguno' },
  { id: 'puntos', label: 'Perder puntos' },
  { id: 'castigos', label: 'Mis castigos' },
  { id: 'ambos', label: 'Los dos' },
]

export const losesPoints = (s) => s.penaltyMode === 'puntos' || s.penaltyMode === 'ambos'
export const usesRules = (s) => s.penaltyMode === 'castigos' || s.penaltyMode === 'ambos'

/**
 * Saldo de puntos recorriendo día por día. Los puntos nunca bajan de 0.
 * Los hábitos no hechos solo restan cuando el día ya terminó.
 */
export function pointsSummary({ habits, log, redemptions, settings }, today) {
  const s = { ...DEFAULT_SETTINGS, ...settings }
  const spentOn = {}
  for (const r of redemptions) spentOn[r.date] = (spentOn[r.date] || 0) + r.cost
  let start = habits.length ? firstDay(habits) : today
  for (const r of redemptions) if (r.date < start) start = r.date

  let balance = 0
  let earned = 0
  let lost = 0
  let spent = 0
  let todayEarned = 0
  let streak = 0
  let weeks = 0
  for (let k = start; k <= today; k = addDays(k, 1)) {
    const day = dayStatus(habits, log, k)
    let gain = day.done * s.pointsPerHabit
    if (day.complete) {
      gain += s.dayBonus
      streak++
      if (streak % 7 === 0) {
        gain += s.streakBonus
        weeks++
      }
    } else if (day.due > 0 && k < today) {
      streak = 0
    }
    earned += gain
    if (k === today) todayEarned = gain
    balance += gain

    if (losesPoints(s) && s.penaltySince && k >= s.penaltySince && k < today) {
      const loss = Math.min(balance, (day.due - day.done) * s.penaltyPoints)
      lost += loss
      balance -= loss
    }

    const cost = spentOn[k] || 0
    spent += cost
    balance = Math.max(0, balance - cost)
  }
  return { balance, earned, lost, spent, todayEarned, weeks }
}

/**
 * Castigos que tocan según tus reglas. Una regla es { id, text, habitId, days, createdAt }:
 * con habitId, cuenta los días que tocaba ese hábito y no se hizo; sin habitId, los días
 * que no se completaron. Al juntar `days` fallos seguidos, toca el castigo y se vuelve a contar.
 */
export function punishments({ habits, log, rules }, today) {
  const out = []
  for (const rule of rules) {
    const habit = rule.habitId ? habits.find((h) => h.id === rule.habitId) : null
    if (rule.habitId && !habit) continue
    let misses = 0
    for (let k = rule.createdAt; k < today; k = addDays(k, 1)) {
      let missed
      if (habit) {
        if (!isDue(habit, k)) continue
        missed = !isDone(log, habit, k)
      } else {
        const day = dayStatus(habits, log, k)
        if (day.due === 0) continue
        missed = !day.complete
      }
      if (!missed) {
        misses = 0
      } else if (++misses >= rule.days) {
        out.push({ key: `${rule.id}:${k}`, rule, date: k })
        misses = 0
      }
    }
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : -1))
}

const MEDALS = [
  { id: 'primer-paso', name: 'Primer paso', desc: 'Cumple un hábito', icon: 'estrella', kind: 'done', goal: 1 },
  { id: 'dia-redondo', name: 'Día redondo', desc: 'Completa un día entero', icon: 'gratitud', kind: 'streak', goal: 1 },
  { id: 'racha-3', name: 'En marcha', desc: '3 días seguidos', icon: 'fuego', kind: 'streak', goal: 3 },
  { id: 'racha-7', name: 'Semana perfecta', desc: '7 días seguidos', icon: 'fuego', kind: 'streak', goal: 7 },
  { id: 'racha-14', name: 'Imparable', desc: '14 días seguidos', icon: 'fuego', kind: 'streak', goal: 14 },
  { id: 'racha-30', name: 'Un mes entero', desc: '30 días seguidos', icon: 'trofeo', kind: 'streak', goal: 30 },
  { id: 'racha-100', name: 'Leyenda', desc: '100 días seguidos', icon: 'trofeo', kind: 'streak', goal: 100 },
  { id: 'hechos-50', name: 'Constancia', desc: '50 hábitos cumplidos', icon: 'medalla', kind: 'done', goal: 50 },
  { id: 'hechos-100', name: 'Centenario', desc: '100 hábitos cumplidos', icon: 'medalla', kind: 'done', goal: 100 },
  { id: 'hechos-500', name: 'Maestría', desc: '500 hábitos cumplidos', icon: 'medalla', kind: 'done', goal: 500 },
  { id: 'premio', name: 'Te lo ganaste', desc: 'Canjea un premio', icon: 'regalo', kind: 'redeemed', goal: 1 },
  { id: 'palabra', name: 'Palabra cumplida', desc: 'Cumple un castigo', icon: 'escudo', kind: 'paid', goal: 1 },
]

/** Medallas con su avance: { ...medalla, value, unlocked }. */
export function medals({ habits, log, redemptions, ruleDone }, today) {
  let done = 0
  if (habits.length) {
    for (let k = firstDay(habits); k <= today; k = addDays(k, 1)) done += dayStatus(habits, log, k).done
  }
  const values = {
    done,
    streak: bestOverallStreak(habits, log, today),
    redeemed: redemptions.length,
    paid: Object.keys(ruleDone).length,
  }
  return MEDALS.map((m) => {
    const value = Math.min(values[m.kind], m.goal)
    return { ...m, value, unlocked: value >= m.goal }
  })
}

/**
 * Trofeos (imágenes) ganados: uno por cada medalla, uno por cada 7 días seguidos
 * con todo hecho y uno por cada sobre sorpresa comprado.
 */
export function trophiesEarned(data, today) {
  const medalCount = medals(data, today).filter((m) => m.unlocked).length
  const { weeks } = pointsSummary(data, today)
  const sobres = data.redemptions.filter((r) => r.kind === 'sobre').length
  return medalCount + weeks + sobres
}

/** Imágenes que aún se pueden elegir (las borradas de la galería ya se usaron). */
export function trophiesToOpen(data, today) {
  const used = data.trophies.length + (data.settings.trophiesRemoved || 0)
  return Math.max(0, trophiesEarned(data, today) - used)
}
