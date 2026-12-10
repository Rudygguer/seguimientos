import { useEffect, useRef, useState } from 'react'
import { DAY_LETTERS, DAY_NAMES } from '../logic.js'
import { deleteHabit, saveHabit } from '../store.js'
import { COLORS, COLOR_NAMES, ICONS, ICON_NAMES, colorOf } from '../theme.js'
import Icon, { PATHS } from './Icon.jsx'

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

/** Hoja inferior para crear o editar un hábito. */
export default function HabitEditor({ habit, onClose }) {
  const [draft, setDraft] = useState(habit)
  const nameRef = useRef(null)
  const editing = Boolean(habit.id)
  const color = colorOf(draft.color)
  const everyDay = draft.days.length === 7
  const valid = draft.name.trim() !== '' && draft.days.length > 0

  useEffect(() => {
    if (!editing) nameRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [editing, onClose])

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
    <div className="sheet-backdrop" onClick={onClose}>
      <form
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <div className="sheet-head">
          <h2 id="editor-title">{editing ? 'Editar hábito' : 'Nuevo hábito'}</h2>
          <button type="button" className="icon-btn" aria-label="Cerrar" onClick={onClose}>
            <Icon d={PATHS.close} />
          </button>
        </div>

        <div className="preview" style={{ background: color.bg }}>
          <span className="tile-icon" style={{ color: color.ink }}>
            <Icon name={draft.icon} />
          </span>
          <span className="preview-name">{draft.name.trim() || 'Tu hábito'}</span>
        </div>

        <label className="field">
          <span className="field-label">Nombre</span>
          <input
            ref={nameRef}
            type="text"
            value={draft.name}
            maxLength={40}
            placeholder="Ej.: Beber 2 L de agua"
            onChange={(e) => set({ name: e.target.value })}
          />
        </label>

        <fieldset className="field">
          <legend className="field-label">Ícono</legend>
          <div className="icon-grid">
            {ICON_NAMES.map((n) => (
              <button
                key={n}
                type="button"
                className="choice icon-choice"
                aria-label={ICONS[n].label}
                aria-pressed={draft.icon === n}
                style={draft.icon === n ? { background: color.bg, color: color.ink, borderColor: color.ink } : undefined}
                onClick={() => set({ icon: n })}
              >
                <Icon name={n} size={22} />
              </button>
            ))}
          </div>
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
            <button
              type="button"
              aria-pressed={!everyDay}
              onClick={() => everyDay && set({ days: [0, 1, 2, 3, 4] })}
            >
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
    </div>
  )
}
