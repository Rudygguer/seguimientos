import { useEffect, useRef, useState } from 'react'
import Icon, { PATHS } from '../components/Icon.jsx'
import InstallButton from '../components/InstallButton.jsx'
import {
  DAY_LETTERS,
  DAY_NAMES,
  countOf,
  dayStatus,
  fromKey,
  isDue,
  overallStreak,
  targetOf,
  weekKeys,
  weekday,
} from '../logic.js'
import { pointsSummary, punishments, usesRules } from '../rewards.js'
import { setCount } from '../store.js'
import { colorOf } from '../theme.js'

const longDate = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' })
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)

export default function Today({ data, today, onNew, onGo }) {
  const { habits, log, settings } = data
  const [selected, setSelected] = useState(today)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  // Si pasa la medianoche con la app abierta, vuelve al día nuevo.
  const [lastToday, setLastToday] = useState(today)
  if (lastToday !== today) {
    setLastToday(today)
    setSelected(today)
  }
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const isToday = selected === today
  const due = habits.filter((h) => isDue(h, selected))
  const notDue = habits.length - due.length
  const status = dayStatus(habits, log, selected)
  const streak = overallStreak(habits, log, today)
  const points = pointsSummary(data, today)
  const pending = usesRules(settings) ? punishments(data, today).filter((p) => !data.ruleDone[p.key]) : []
  // Avance parcial: un hábito de 8 veces con 4 hechas cuenta como medio.
  const progress = due.reduce((sum, h) => sum + Math.min(1, countOf(log, h.id, selected) / targetOf(h)), 0)
  const pct = due.length ? Math.round((progress / due.length) * 100) : 0
  const left = status.due - status.done

  let message
  if (status.due === 0) message = habits.length ? 'Hoy no te toca ningún hábito' : 'Crea tu primer hábito para empezar'
  else if (left === 0) message = isToday ? '¡Día completo! Bien hecho' : 'Día completo'
  else if (isToday) message = `Te ${left === 1 ? 'falta' : 'faltan'} ${left} para cerrar el día`
  else message = `${left === 1 ? 'Faltó' : 'Faltaron'} ${left} para cerrar el día`

  const showToast = (text) => {
    setToast(text)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 1800)
  }

  const tap = (h) => {
    const count = countOf(log, h.id, selected)
    const target = targetOf(h)
    if (target === 1 && count >= 1) return setCount(h, selected, 0)
    if (count >= target) return
    setCount(h, selected, count + 1)
    if (count + 1 === target) {
      const dayDone = status.done + 1 === status.due
      const gain = settings.pointsPerHabit + (dayDone ? settings.dayBonus : 0)
      showToast(dayDone ? `¡Día completo! +${gain} puntos` : `+${gain} puntos`)
    }
  }

  return (
    <>
      <header className="top">
        <div>
          <p className="eyebrow">{capitalize(longDate.format(fromKey(today)))}</p>
          <h1>{isToday ? '¡A por ello!' : `El ${DAY_NAMES[weekday(selected)]} ${fromKey(selected).getDate()}`}</h1>
        </div>
        <button className="add-btn" aria-label="Nuevo hábito" onClick={onNew}>
          <Icon d={PATHS.plus} size={22} stroke={2.6} />
        </button>
      </header>

      <InstallButton variant="banner" />

      <section className="banner" aria-label="Progreso del día">
        <div className="banner-row">
          <span className="banner-title">
            {status.done} de {status.due} {status.due === 1 ? 'hecho' : 'hechos'}
          </span>
          <span className="chip">
            {streak} {streak === 1 ? 'día seguido' : 'días seguidos'}
          </span>
        </div>
        <div
          className="bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label="Avance del día"
        >
          <div style={{ width: `${pct}%` }} />
        </div>
        <div className="banner-row">
          <span className="banner-msg">{message}</span>
          <button className="points-pill" onClick={() => onGo('premios')}>
            <Icon name="estrella" size={16} stroke={2.4} />
            {points.balance} pts
          </button>
        </div>
      </section>

      {pending.length > 0 && (
        <button className="alert" onClick={() => onGo('premios')}>
          <Icon name="escudo" size={22} />
          <span>
            <strong>{pending.length === 1 ? 'Tienes un castigo pendiente' : `Tienes ${pending.length} castigos pendientes`}</strong>
            <span className="alert-text">{pending[0].rule.text}</span>
          </span>
        </button>
      )}

      <div className="week" role="group" aria-label="Días de esta semana">
        {weekKeys(today).map((k, i) => {
          const s = dayStatus(habits, log, k)
          const future = k > today
          const cls = ['day', k === selected && 'selected', !future && s.complete && 'complete', future && 'future']
          return (
            <button
              key={k}
              className={cls.filter(Boolean).join(' ')}
              disabled={future}
              aria-pressed={k === selected}
              aria-label={`${DAY_NAMES[i]} ${fromKey(k).getDate()}${s.complete ? ', completo' : ''}`}
              onClick={() => setSelected(k)}
            >
              <span className="day-letter">{DAY_LETTERS[i]}</span>
              <span className="day-num">{fromKey(k).getDate()}</span>
            </button>
          )
        })}
      </div>

      <section>
        <div className="section-head">
          <h2>{isToday ? 'Mis hábitos' : 'Hábitos de ese día'}</h2>
          {!isToday && (
            <button className="link-btn" onClick={() => setSelected(today)}>
              Volver a hoy
            </button>
          )}
        </div>
        <div className="grid">
          {due.map((h) => {
            const c = colorOf(h.color)
            const count = countOf(log, h.id, selected)
            const target = targetOf(h)
            const done = count >= target
            return (
              <div key={h.id} className={`tile${done ? ' done' : ''}`} style={{ background: c.bg }}>
                <button
                  className="tile-main"
                  aria-pressed={target === 1 ? done : undefined}
                  aria-label={target === 1 ? h.name : `${h.name}: ${count} de ${target}. Tocar para sumar uno`}
                  onClick={() => tap(h)}
                >
                  <span className="tile-top">
                    <span className="tile-icon" style={{ color: c.ink }}>
                      <Icon name={h.icon} />
                    </span>
                    {target === 1 || done ? (
                      <span
                        className="tile-check"
                        style={done ? { background: c.ink, borderColor: c.ink } : { borderColor: c.ink }}
                      >
                        {done && <Icon d={PATHS.check} size={16} stroke={3.2} />}
                      </span>
                    ) : (
                      <span className="tile-count" style={{ color: c.ink }}>
                        {count}/{target}
                      </span>
                    )}
                  </span>
                  <span className="tile-name">{h.name}</span>
                  {target > 1 && (
                    <span className="tile-bar" style={{ background: '#ffffff' }}>
                      <span style={{ width: `${(count / target) * 100}%`, background: c.ink }} />
                    </span>
                  )}
                </button>
                {target > 1 && count > 0 && (
                  <button
                    className="tile-minus"
                    style={{ color: c.ink }}
                    aria-label={`Quitar uno a ${h.name}`}
                    onClick={() => setCount(h, selected, count - 1)}
                  >
                    <Icon d={PATHS.minus} size={16} stroke={3} />
                  </button>
                )}
              </div>
            )
          })}
          <button className="tile tile-new" onClick={onNew}>
            <Icon d={PATHS.plus} size={24} stroke={2.4} />
            Nuevo hábito
          </button>
        </div>
        {notDue > 0 && (
          <p className="hint center">
            {notDue === 1 ? '1 hábito no toca' : `${notDue} hábitos no tocan`} {isToday ? 'hoy' : 'ese día'}.
          </p>
        )}
      </section>

      {toast && (
        <div className="toast" role="status">
          <Icon name="estrella" size={18} stroke={2.4} />
          {toast}
        </div>
      )}
    </>
  )
}
