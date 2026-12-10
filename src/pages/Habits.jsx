import Icon, { PATHS } from '../components/Icon.jsx'
import InstallButton from '../components/InstallButton.jsx'
import { frequencyLabel } from '../logic.js'
import { colorOf } from '../theme.js'

export default function Habits({ habits, onNew, onEdit, onNotifications, notifOn }) {
  return (
    <>
      <header className="top">
        <h1>Mis hábitos</h1>
        <button className="add-btn" aria-label="Nuevo hábito" onClick={onNew}>
          <Icon d={PATHS.plus} size={22} stroke={2.6} />
        </button>
      </header>

      {habits.length === 0 ? (
        <div className="empty">
          <p>Aún no tienes hábitos.</p>
          <button className="btn btn-primary" onClick={onNew}>
            Crear el primero
          </button>
        </div>
      ) : (
        <ul className="habit-list">
          {habits.map((h) => {
            const c = colorOf(h.color)
            return (
              <li key={h.id}>
                <button className="habit-row" onClick={() => onEdit(h)}>
                  <span className="tile-icon" style={{ background: c.bg, color: c.ink }}>
                    <Icon name={h.icon} />
                  </span>
                  <span className="card-title">
                    <span className="row-name">{h.name}</span>
                    <span className="muted">
                      {frequencyLabel(h.days)}
                      {h.target > 1 && ` · ${h.target} veces al día`}
                      {h.reminder && ` · Aviso ${h.reminder}`}
                    </span>
                  </span>
                  <span className="row-edit" aria-hidden="true">
                    <Icon d={PATHS.edit} size={18} />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <button className="habit-row" onClick={onNotifications}>
        <span className="install-logo" aria-hidden="true">
          <Icon d={PATHS.bell} size={22} />
        </span>
        <span className="card-title">
          <span className="row-name">Notificaciones</span>
          <span className="muted">{notifOn ? 'Activadas' : 'Recordatorios, resumen de la noche y racha'}</span>
        </span>
      </button>
      <InstallButton />
      <p className="hint center">Tus datos se guardan solo en este celular.</p>
    </>
  )
}
