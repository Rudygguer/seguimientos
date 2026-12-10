import { useState } from 'react'
import Icon, { PATHS } from '../components/Icon.jsx'
import { DAY_LETTERS, DAY_NAMES, dayStatus, fromKey, isDone, isDue, overallStreak, weekKeys, weekday } from '../logic.js'
import { toggleDone } from '../store.js'
import { colorOf } from '../theme.js'

const longDate = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' })
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)

export default function Today({ habits, log, today, onNew }) {
  const [selected, setSelected] = useState(today)
  // Si pasa la medianoche con la app abierta, vuelve al día nuevo.
  const [lastToday, setLastToday] = useState(today)
  if (lastToday !== today) {
    setLastToday(today)
    setSelected(today)
  }

  const isToday = selected === today
  const due = habits.filter((h) => isDue(h, selected))
  const notDue = habits.length - due.length
  const status = dayStatus(habits, log, selected)
  const streak = overallStreak(habits, log, today)
  const pct = status.due ? Math.round((status.done / status.due) * 100) : 0
  const left = status.due - status.done

  let message
  if (status.due === 0) message = habits.length ? 'Hoy no te toca ningún hábito' : 'Crea tu primer hábito para empezar'
  else if (left === 0) message = isToday ? '¡Día completo! Bien hecho' : 'Día completo'
  else if (isToday) message = `Te ${left === 1 ? 'falta' : 'faltan'} ${left} para cerrar el día`
  else message = `${left === 1 ? 'Faltó' : 'Faltaron'} ${left} para cerrar el día`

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
          aria-label="Hábitos completados"
        >
          <div style={{ width: `${pct}%` }} />
        </div>
        <span className="banner-msg">{message}</span>
      </section>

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
            const done = isDone(log, h.id, selected)
            return (
              <button
                key={h.id}
                className={`tile${done ? ' done' : ''}`}
                style={{ background: c.bg }}
                aria-pressed={done}
                onClick={() => toggleDone(h.id, selected)}
              >
                <span className="tile-top">
                  <span className="tile-icon" style={{ color: c.ink }}>
                    <Icon name={h.icon} />
                  </span>
                  <span
                    className="tile-check"
                    style={done ? { background: c.ink, borderColor: c.ink } : { borderColor: c.ink }}
                  >
                    {done && <Icon d={PATHS.check} size={16} stroke={3.2} />}
                  </span>
                </span>
                <span className="tile-name">{h.name}</span>
              </button>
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
    </>
  )
}
