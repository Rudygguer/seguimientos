import { useEffect } from 'react'
import Icon, { PATHS } from './Icon.jsx'

/** Hoja que sube desde abajo (en PC, ventana centrada). Se cierra con Escape o tocando fuera. */
export default function Sheet({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Cerrar" onClick={onClose}>
            <Icon d={PATHS.close} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/** Control para subir o bajar un número. */
export function Stepper({ label, value, onChange, min = 0, max = 999, step = 1, suffix }) {
  return (
    <div className="stepper">
      <span className="stepper-label">{label}</span>
      <div className="stepper-ctrl">
        <button
          type="button"
          aria-label={`Menos: ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          <Icon d={PATHS.minus} size={18} stroke={2.6} />
        </button>
        <span className="stepper-value" aria-live="polite">
          {value}
          {suffix && <small> {suffix}</small>}
        </span>
        <button
          type="button"
          aria-label={`Más: ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        >
          <Icon d={PATHS.plus} size={18} stroke={2.6} />
        </button>
      </div>
    </div>
  )
}

/** Interruptor de encendido/apagado. */
export function Switch({ label, checked, onChange, hint }) {
  return (
    <div className="switch-row">
      <span className="card-title">
        <span className="stepper-label">{label}</span>
        {hint && <span className="muted">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`switch${checked ? ' on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  )
}
