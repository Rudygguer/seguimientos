import { useState } from 'react'
import { isIOS, promptInstall, useInstall } from '../install.js'
import Icon, { PATHS } from './Icon.jsx'
import Sheet from './Sheet.jsx'

const HIDE_KEY = 'habitos.ocultarInstalar.v1'

/**
 * Invita a instalar la app. `variant="banner"` es la tarjeta de Hoy (se puede ocultar);
 * `variant="row"` es la fila fija en Hábitos.
 */
export default function InstallButton({ variant = 'row' }) {
  const { installed, canPrompt } = useInstall()
  const [help, setHelp] = useState(false)
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(HIDE_KEY) === '1'
    } catch {
      return false
    }
  })

  if (installed) return null
  if (variant === 'banner' && hidden) return null

  const install = async () => {
    if (canPrompt && (await promptInstall())) return
    setHelp(true)
  }

  const hide = () => {
    setHidden(true)
    try {
      localStorage.setItem(HIDE_KEY, '1')
    } catch {
      // sin guardar: vuelve a salir la próxima vez
    }
  }

  return (
    <>
      {variant === 'banner' ? (
        <div className="install-card">
          <span className="install-logo" aria-hidden="true">
            <Icon d={PATHS.check} size={22} stroke={3} />
          </span>
          <span className="card-title">
            <span className="row-name">Instala la app</span>
            <span className="muted">Ábrela desde su ícono, a pantalla completa</span>
          </span>
          <button className="btn btn-small" onClick={install}>
            Instalar
          </button>
          <button className="icon-btn" aria-label="Ocultar este aviso" onClick={hide}>
            <Icon d={PATHS.close} size={18} />
          </button>
        </div>
      ) : (
        <button className="habit-row install-row" onClick={install}>
          <span className="install-logo" aria-hidden="true">
            <Icon d={PATHS.check} size={22} stroke={3} />
          </span>
          <span className="card-title">
            <span className="row-name">Instalar app</span>
            <span className="muted">Agrégala a la pantalla de inicio</span>
          </span>
        </button>
      )}

      {help && (
        <Sheet title="Instalar la app" onClose={() => setHelp(false)}>
          <div className="sheet-body">
            {isIOS() ? (
              <ol className="steps">
                <li>
                  Abre esta página en <strong>Safari</strong>.
                </li>
                <li>
                  Toca el botón <strong>Compartir</strong> (el cuadrado con una flecha hacia arriba).
                </li>
                <li>
                  Baja y elige <strong>Agregar a pantalla de inicio</strong>.
                </li>
                <li>
                  Toca <strong>Agregar</strong>. El ícono aparecerá con tus otras apps.
                </li>
              </ol>
            ) : (
              <ol className="steps">
                <li>
                  Abre esta página en <strong>Chrome</strong>.
                </li>
                <li>
                  Toca el menú <strong>⋮</strong> (arriba a la derecha).
                </li>
                <li>
                  Elige <strong>Instalar app</strong> o <strong>Agregar a pantalla de inicio</strong>.
                </li>
                <li>Confirma. El ícono aparecerá con tus otras apps.</li>
              </ol>
            )}
            <p className="hint">Usa siempre la app instalada: tus datos se guardan en ella.</p>
            <button className="btn btn-primary" onClick={() => setHelp(false)}>
              Entendido
            </button>
          </div>
        </Sheet>
      )}
    </>
  )
}
