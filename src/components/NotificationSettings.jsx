import { useState } from 'react'
import { disableNotifications, enableNotifications, permission, sendTest, supported } from '../notify.js'
import { updateSettings } from '../store.js'
import Sheet, { Switch } from './Sheet.jsx'

/** Ajustes de notificaciones: activar, resumen de la noche, racha en riesgo y prueba. */
export default function NotificationSettings({ data, onClose }) {
  const { settings, habits } = data
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const perm = permission()
  const on = settings.notifEnabled && perm === 'granted'
  const withReminder = habits.filter((h) => h.reminder).length

  const run = async (fn, ok) => {
    setBusy(true)
    setMsg(null)
    try {
      await fn()
      if (ok) setMsg({ ok: true, text: ok })
    } catch (e) {
      setMsg({ ok: false, text: e.message || 'Algo salió mal. Intenta de nuevo.' })
    } finally {
      setBusy(false)
    }
  }

  const activate = () =>
    run(async () => {
      await enableNotifications()
      updateSettings({ notifEnabled: true })
    }, 'Notificaciones activadas. Toca "Enviar aviso de prueba" para comprobarlo.')

  const deactivate = () =>
    run(async () => {
      updateSettings({ notifEnabled: false })
      await disableNotifications()
    }, 'Notificaciones desactivadas.')

  const test = () => run(sendTest, 'Aviso enviado. Debería llegarte en unos segundos.')

  const time = (key, fallback) => (
    <input
      type="time"
      className="time-input"
      aria-label="Hora"
      value={settings[key] || fallback}
      onChange={(e) => e.target.value && updateSettings({ [key]: e.target.value })}
    />
  )

  return (
    <Sheet title="Notificaciones" onClose={onClose}>
      <div className="sheet-body">
        {!supported() ? (
          <p className="notice">
            Este navegador no permite notificaciones. Abre la app instalada desde su ícono, en Chrome.
          </p>
        ) : perm === 'denied' ? (
          <p className="notice">
            Las notificaciones están bloqueadas para esta app. En Android: mantén presionado el ícono de la app →{' '}
            <strong>Información de la app</strong> → <strong>Notificaciones</strong> → actívalas. Luego vuelve aquí.
          </p>
        ) : (
          <div className="settings-box notif-status">
            <span className="card-title">
              <span className="row-name">{on ? 'Activadas' : 'Desactivadas'}</span>
              <span className="muted">
                {on ? 'Te llegarán avisos aunque la app esté cerrada.' : 'Actívalas para recibir recordatorios.'}
              </span>
            </span>
            {on ? (
              <button className="btn btn-small btn-soft" disabled={busy} onClick={deactivate}>
                Desactivar
              </button>
            ) : (
              <button className="btn btn-small" disabled={busy} onClick={activate}>
                Activar
              </button>
            )}
          </div>
        )}

        {msg && <p className={`notice ${msg.ok ? 'notice-ok' : ''}`}>{msg.text}</p>}

        {on && (
          <>
            <section className="field">
              <span className="field-label">Avisos</span>
              <div className="settings-box">
                <Switch
                  label="Resumen de la noche"
                  hint="Cuántos te faltan para cerrar el día"
                  checked={Boolean(settings.summaryTime)}
                  onChange={(v) => updateSettings({ summaryTime: v ? '21:00' : null })}
                />
                {settings.summaryTime && <div className="time-row">A las {time('summaryTime', '21:00')}</div>}
                <Switch
                  label="Racha en riesgo"
                  hint="Si llevas días seguidos y hoy aún no completas"
                  checked={Boolean(settings.streakTime)}
                  onChange={(v) => updateSettings({ streakTime: v ? '20:00' : null })}
                />
                {settings.streakTime && <div className="time-row">A las {time('streakTime', '20:00')}</div>}
              </div>
            </section>

            <section className="field">
              <span className="field-label">Recordatorio por hábito</span>
              <p className="hint">
                {withReminder === 0
                  ? 'Ninguno todavía. Edita un hábito y activa "Recordarme" para elegir la hora.'
                  : `${withReminder} ${withReminder === 1 ? 'hábito tiene' : 'hábitos tienen'} recordatorio. Se cambia editando cada hábito.`}
              </p>
            </section>

            <button className="btn btn-primary" disabled={busy} onClick={test}>
              Enviar aviso de prueba
            </button>
          </>
        )}
        <p className="hint">
          Para los avisos se guarda en el servidor solo la hora y el nombre de los hábitos con recordatorio, y cuántos te
          faltan hoy. Lo que marcas sigue solo en tu celular.
        </p>
      </div>
    </Sheet>
  )
}
