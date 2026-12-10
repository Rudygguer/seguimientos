import Icon from '../components/Icon.jsx'
import {
  DAY_LETTERS,
  addDays,
  bestHabitStreak,
  bestOverallStreak,
  completionRate,
  countOf,
  fromKey,
  habitStreak,
  isDone,
  isDue,
  overallStreak,
  recentWeeks,
} from '../logic.js'
import { colorOf } from '../theme.js'

const days = (n) => `${n} ${n === 1 ? 'día' : 'días'}`

export default function Progress({ habits, log, today }) {
  if (habits.length === 0) {
    return (
      <>
        <header className="top">
          <h1>Progreso</h1>
        </header>
        <div className="empty">Cuando crees hábitos y los vayas marcando, aquí verás tus rachas.</div>
      </>
    )
  }

  const rate = completionRate(habits, log, addDays(today, -29), today)
  const weeks = recentWeeks(today, 6)

  return (
    <>
      <header className="top">
        <h1>Progreso</h1>
      </header>

      <section className="stats">
        <div className="stat stat-main">
          <span className="stat-num">{overallStreak(habits, log, today)}</span>
          <span className="stat-label">días seguidos con todo hecho</span>
        </div>
        <div className="stat">
          <span className="stat-num">{bestOverallStreak(habits, log, today)}</span>
          <span className="stat-label">mejor racha</span>
        </div>
        <div className="stat">
          <span className="stat-num">{rate === null ? '–' : `${rate}%`}</span>
          <span className="stat-label">cumplido en 30 días</span>
        </div>
      </section>

      <h2>Por hábito</h2>
      <div className="habit-progress">
        {habits.map((h) => {
          const c = colorOf(h.color)
          return (
            <article key={h.id} className="card">
              <div className="card-head">
                <span className="tile-icon" style={{ background: c.bg, color: c.ink }}>
                  <Icon name={h.icon} />
                </span>
                <div className="card-title">
                  <h3>{h.name}</h3>
                  <span className="muted">
                    Racha: {days(habitStreak(h, log, today))} · Mejor: {days(bestHabitStreak(h, log, today))}
                  </span>
                </div>
              </div>
              <div className="heatmap" role="img" aria-label={`Últimas 6 semanas de ${h.name}`}>
                {DAY_LETTERS.map((l, i) => (
                  <span key={i} className="heat-letter" aria-hidden="true">
                    {l}
                  </span>
                ))}
                {weeks.flat().map((k) => {
                  let style
                  if (k > today) style = { background: 'transparent', boxShadow: 'inset 0 0 0 1px #E4E0F2' }
                  else if (isDone(log, h, k)) style = { background: c.ink }
                  else if (countOf(log, h.id, k) > 0) style = { background: c.bg, boxShadow: `inset 0 0 0 3px ${c.ink}` }
                  else if (isDue(h, k)) style = { background: c.bg }
                  else style = { background: '#F1EFF7' }
                  return (
                    <span
                      key={k}
                      className={`heat${k === today ? ' heat-today' : ''}`}
                      style={style}
                      title={fromKey(k).toLocaleDateString('es')}
                    />
                  )
                })}
              </div>
            </article>
          )
        })}
      </div>
      <p className="hint center">Color fuerte: hecho · Con borde: a medias · Claro: tocaba y no se hizo · Gris: no tocaba</p>
    </>
  )
}
