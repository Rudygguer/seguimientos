import { useCallback, useState } from 'react'
import { PENALTY_MODES, losesPoints, usesRules } from '../rewards.js'
import { addRule, deleteRule, updateSettings } from '../store.js'
import Icon, { PATHS } from './Icon.jsx'
import Sheet, { Stepper } from './Sheet.jsx'

function ruleLabel(rule, habits) {
  const times = rule.days === 1 ? 'un día' : `${rule.days} días seguidos`
  if (!rule.habitId) return `Si no completo el día ${rule.days === 1 ? '' : `(${times})`}`.trim()
  const habit = habits.find((h) => h.id === rule.habitId)
  return `Si no hago "${habit?.name ?? '—'}" ${times}`
}

/** Ajustes de cuántos puntos se ganan, y cómo se castiga fallar. */
export default function RewardSettings({ data, onClose }) {
  const { settings, rules, habits } = data
  const [text, setText] = useState('')
  const [habitId, setHabitId] = useState('')
  const [days, setDays] = useState(1)
  const close = useCallback(() => onClose(), [onClose])

  const submitRule = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    addRule({ text, habitId, days })
    setText('')
    setDays(1)
  }

  return (
    <Sheet title="Puntos y castigos" onClose={close}>
      <div className="sheet-body">
        <section className="field">
          <span className="field-label">Cómo ganas puntos</span>
          <div className="settings-box">
            <Stepper
              label="Por cada hábito cumplido"
              value={settings.pointsPerHabit}
              min={0}
              max={500}
              step={5}
              onChange={(v) => updateSettings({ pointsPerHabit: v })}
            />
            <Stepper
              label="Bono por completar el día"
              value={settings.dayBonus}
              min={0}
              max={500}
              step={5}
              onChange={(v) => updateSettings({ dayBonus: v })}
            />
            <Stepper
              label="Bono cada 7 días seguidos"
              value={settings.streakBonus}
              min={0}
              max={1000}
              step={10}
              onChange={(v) => updateSettings({ streakBonus: v })}
            />
          </div>
        </section>

        <fieldset className="field">
          <legend className="field-label">Castigo por no cumplir</legend>
          <div className="segmented segmented-4">
            {PENALTY_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={settings.penaltyMode === m.id}
                onClick={() => updateSettings({ penaltyMode: m.id })}
              >
                {m.label}
              </button>
            ))}
          </div>
          {settings.penaltyMode === 'ninguno' && <p className="hint">Solo ganas puntos; fallar no resta nada.</p>}
        </fieldset>

        {losesPoints(settings) && (
          <section className="field">
            <div className="settings-box">
              <Stepper
                label="Puntos que pierdes por hábito no hecho"
                value={settings.penaltyPoints}
                min={1}
                max={500}
                onChange={(v) => updateSettings({ penaltyPoints: v })}
              />
            </div>
            <p className="hint">Se restan al terminar el día. Los puntos nunca bajan de 0.</p>
          </section>
        )}

        {usesRules(settings) && (
          <section className="field">
            <span className="field-label">Mis castigos</span>
            {rules.length > 0 && (
              <ul className="stack">
                {rules.map((r) => (
                  <li key={r.id} className="card card-row">
                    <span className="card-title">
                      <span className="row-name">{r.text}</span>
                      <span className="muted">{ruleLabel(r, habits)}</span>
                    </span>
                    <button
                      className="icon-btn"
                      aria-label={`Borrar castigo ${r.text}`}
                      onClick={() => window.confirm(`¿Borrar el castigo "${r.text}"?`) && deleteRule(r.id)}
                    >
                      <Icon d={PATHS.trash} size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <form className="settings-box rule-form" onSubmit={submitRule}>
              <label className="field">
                <span className="field-label">¿Qué castigo?</span>
                <input
                  type="text"
                  maxLength={60}
                  placeholder="Ej.: 20 sentadillas"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </label>
              <label className="field">
                <span className="field-label">¿Cuándo?</span>
                <select value={habitId} onChange={(e) => setHabitId(e.target.value)}>
                  <option value="">Si no completo el día</option>
                  {habits.map((h) => (
                    <option key={h.id} value={h.id}>
                      Si no hago: {h.name}
                    </option>
                  ))}
                </select>
              </label>
              <Stepper label="Días seguidos fallando" value={days} min={1} max={30} onChange={setDays} />
              <button type="submit" className="btn btn-primary" disabled={!text.trim()}>
                Agregar castigo
              </button>
              <p className="hint">Empieza a contar desde hoy. Al cumplirlo lo marcas en Premios.</p>
            </form>
          </section>
        )}
      </div>
    </Sheet>
  )
}
