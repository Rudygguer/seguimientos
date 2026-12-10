import { useState } from 'react'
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
  weekday,
} from '../logic.js'
import { colorOf } from '../theme.js'

const days = (n) => `${n} ${n === 1 ? 'día' : 'días'}`
const RANGES = [7, 30]

/** Estilo de una casilla según cómo fue ese día para el hábito. */
function cellStyle(h, log, k, today, c, thin) {
  if (k > today) return { background: 'transparent', boxShadow: 'inset 0 0 0 1px #E4E0F2' }
  if (isDone(log, h, k)) return { background: c.ink }
  if (countOf(log, h.id, k) > 0) return { background: c.bg, boxShadow: `inset 0 0 0 ${thin ? 2 : 3}px ${c.ink}` }
  if (isDue(h, k)) return { background: c.bg }
  return { background: '#F1EFF7' }
}

function cellLabel(h, log, k) {
  const date = fromKey(k).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'short' })
  if (isDone(log, h, k)) return `${date}: hecho`
  const n = countOf(log, h.id, k)
  if (n > 0) return `${date}: ${n} de ${h.target || 1}`
  if (isDue(h, k)) return `${date}: no se hizo`
  return `${date}: no tocaba`
}

function Detail({ h, log, today }) {
  const c = colorOf(h.color)
  const weeks = recentWeeks(today, 6)
  return (
    <div className="prow-detail">
      <p className="prow-detail-title">{h.name}</p>
      <p className="muted">
        Racha: {days(habitStreak(h, log, today))} · Mejor: {days(bestHabitStreak(h, log, today))}
      </p>
      <div className="heatmap" role="img" aria-label={`Últimas 6 semanas de ${h.name}`}>
        {DAY_LETTERS.map((l, i) => (
          <span key={i} className="heat-letter" aria-hidden="true">
            {l}
          </span>
        ))}
        {weeks.flat().map((k) => (
          <span
            key={k}
            className={`heat${k === today ? ' heat-today' : ''}`}
            style={cellStyle(h, log, k, today, c, false)}
            title={fromKey(k).toLocaleDateString('es')}
          />
        ))}
      </div>
    </div>
  )
}

export default function Progress({ habits, log, today }) {
  const [range, setRange] = useState(7)
  const [open, setOpen] = useState(null)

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
  const keys = Array.from({ length: range }, (_, i) => addDays(today, i - range + 1))
  const wide = range === 7
  const cols = wide ? 'minmax(0, 1fr) repeat(7, minmax(20px, 26px))' : '30px repeat(30, minmax(0, 1fr))'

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

      <div className="section-head">
        <h2>Todos tus hábitos</h2>
        <div className="segmented segmented-sm">
          {RANGES.map((r) => (
            <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>
              {r} días
            </button>
          ))}
        </div>
      </div>

      <div className={`card ptable${wide ? '' : ' ptable-30'}`}>
        <div className="prow prow-head" style={{ gridTemplateColumns: cols }} aria-hidden="true">
          <span />
          {wide ? (
            keys.map((k) => (
              <span key={k} className={`phead${k === today ? ' phead-today' : ''}`}>
                <b>{DAY_LETTERS[weekday(k)]}</b>
                {fromKey(k).getDate()}
              </span>
            ))
          ) : (
            <span className="phead-range">
              <span>{fromKey(keys[0]).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</span>
              <span>Hoy</span>
            </span>
          )}
        </div>

        {habits.map((h) => {
          const c = colorOf(h.color)
          const streak = habitStreak(h, log, today)
          const isOpen = open === h.id
          return (
            <div key={h.id} className="prow-wrap">
              <button
                type="button"
                className="prow"
                style={{ gridTemplateColumns: cols }}
                aria-expanded={isOpen}
                aria-label={`${h.name}, racha ${days(streak)}. Ver detalle`}
                onClick={() => setOpen(isOpen ? null : h.id)}
              >
                <span className="prow-name">
                  <span className="prow-icon" style={{ background: c.bg, color: c.ink }}>
                    <Icon name={h.icon} />
                  </span>
                  {wide && (
                    <span className="prow-text">
                      <span className="prow-title">{h.name}</span>
                      <span className="prow-streak">
                        <Icon name="fuego" /> {streak}
                      </span>
                    </span>
                  )}
                </span>
                {keys.map((k) => (
                  <span
                    key={k}
                    className={`pcell${k === today ? ' pcell-today' : ''}`}
                    style={cellStyle(h, log, k, today, c, !wide)}
                    title={cellLabel(h, log, k)}
                  />
                ))}
              </button>
              {isOpen && <Detail h={h} log={log} today={today} />}
            </div>
          )
        })}
      </div>
      <p className="hint center">
        Color fuerte: hecho · Con borde: a medias · Claro: tocaba y no se hizo · Gris: no tocaba. Toca un hábito para ver
        sus 6 semanas.
      </p>
    </>
  )
}
