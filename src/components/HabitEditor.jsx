import { useEffect, useRef, useState } from 'react'
import { DAY_LETTERS, DAY_NAMES } from '../logic.js'
import { deleteHabit, saveHabit, useStore } from '../store.js'
import { COLORS, COLOR_NAMES, ICON_GROUPS, colorOf } from '../theme.js'
import Icon from './Icon.jsx'
import Sheet, { Stepper, Switch } from './Sheet.jsx'

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

/** Hoja inferior para crear o editar un hábito. */
export default function HabitEditor({ habit, onClose }) {
  const [draft, setDraft] = useState({ target: 1, reminder: null, ...habit })
  const { settings } = useStore()
  const nameRef = useRef(null)
  const editing = Boolean(habit.id)
  const color = colorOf(draft.color)
  const everyDay = draft.days.length === 7
  const valid = draft.name.trim() !== '' && draft.days.length > 0

  useEffect(() => {
    if (!editing) nameRef.current?.focus()
  }, [editing])

  const set = (change) => setDraft((d) => ({ ...d, ...change }))
  const toggleDay = (i) =>
    set({ days: draft.days.includes(i) ? draft.days.filter((x) => x !== i) : [...draft.days, i] })

  const submit = (e) => {
    e.preventDefault()
    if (!valid) return
    saveHabit(draft)
    onClose()
  }

  const remove = () => {
    if (window.confirm(`¿Borrar "${habit.name}"? También se borra todo lo que has marcado de este hábito.`)) {
      deleteHabit(habit.id)
      onClose()
    }
  }

  return (
    <Sheet title={editing ? 'Editar hábito' : 'Nuevo hábito'} onClose={onClose}>
      <form className="sheet-body" onSubmit={submit}>
        <div className="preview" style={{ background: color.bg }}>
          <span className="tile-icon" style={{ color: color.ink }}>
            <Icon name={draft.icon} />
          </span>
          <span className="preview-name">{draft.name.trim() || 'Tu hábito'}</span>
          {draft.target > 1 && (
            <span className="preview-count" style={{ color: color.ink }}>
              0/{draft.target}
            </span>
          )}
        </div>

        <label className="field">
          <span className="field-label">Nombre</span>
          <input
            ref={nameRef}
            type="text"
            value={draft.name}
            maxLength={40}
            placeholder="Ej.: Beber 8 vasos de agua"
            onChange={(e) => set({ name: e.target.value })}
          />
        </label>

        <div className="field">
          <Stepper
            label="¿Cuántas veces al día?"
            value={draft.target}
            min={1}
            max={99}
            onChange={(target) => set({ target })}
          />
          <p className="hint">
            {draft.target === 1
              ? 'Se marca con un toque.'
              : `Cada toque suma 1. Cuenta como hecho al llegar a ${draft.target}.`}
          </p>
        </div>

        <div className="field">
          <div className="settings-box">
            <Switch
              label="Recordarme"
              hint="Te llega un aviso a esa hora si aún no lo has hecho"
              checked={Boolean(draft.reminder)}
              onChange={(v) => set({ reminder: v ? '08:00' : null })}
            />
            {draft.reminder && (
              <div className="time-row">
                A las{' '}
                <input
                  type="time"
                  className="time-input"
                  aria-label="Hora del recordatorio"
                  value={draft.reminder}
                  onChange={(e) => e.target.value && set({ reminder: e.target.value })}
                />
              </div>
            )}
          </div>
          {draft.reminder && !settings.notifEnabled && (
            <p className="hint">Para que te lleguen, activa las notificaciones en Hábitos › Notificaciones.</p>
          )}
        </div>

        <fieldset className="field">
          <legend className="field-label">Ícono</legend>
          {ICON_GROUPS.map((g) => (
            <div key={g.label} className="icon-group">
              <span className="icon-group-label">{g.label}</span>
              <div className="icon-grid">
                {Object.entries(g.icons).map(([n, icon]) => (
                  <button
                    key={n}
                    type="button"
                    className="choice icon-choice"
                    aria-label={icon.label}
                    title={icon.label}
                    aria-pressed={draft.icon === n}
                    style={
                      draft.icon === n ? { background: color.bg, color: color.ink, borderColor: color.ink } : undefined
                    }
                    onClick={() => set({ icon: n })}
                  >
                    <Icon name={n} size={22} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </fieldset>

        <fieldset className="field">
          <legend className="field-label">Color</legend>
          <div className="color-row">
            {COLOR_NAMES.map((n) => (
              <button
                key={n}
                type="button"
                className="color-choice"
                aria-label={COLORS[n].label}
                aria-pressed={draft.color === n}
                style={{ background: COLORS[n].bg, borderColor: draft.color === n ? COLORS[n].ink : 'transparent' }}
                onClick={() => set({ color: n })}
              >
                <span style={{ background: COLORS[n].ink }} />
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend className="field-label">¿Qué días?</legend>
          <div className="segmented">
            <button type="button" aria-pressed={everyDay} onClick={() => set({ days: ALL_DAYS })}>
              Todos los días
            </button>
            <button type="button" aria-pressed={!everyDay} onClick={() => everyDay && set({ days: [0, 1, 2, 3, 4] })}>
              Algunos días
            </button>
          </div>
          {!everyDay && (
            <div className="day-row">
              {DAY_LETTERS.map((l, i) => (
                <button
                  key={i}
                  type="button"
                  className="day-choice"
                  aria-label={DAY_NAMES[i]}
                  aria-pressed={draft.days.includes(i)}
                  onClick={() => toggleDay(i)}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          {draft.days.length === 0 && <p className="hint">Elige al menos un día.</p>}
        </fieldset>

        <div className="sheet-actions">
          {editing && (
            <button type="button" className="btn btn-danger" onClick={remove}>
              Borrar
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={!valid}>
            {editing ? 'Guardar' : 'Crear hábito'}
          </button>
        </div>
      </form>
    </Sheet>
  )
}
