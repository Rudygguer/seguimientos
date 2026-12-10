import { useState } from 'react'
import { trophiesEarned } from '../rewards.js'
import { addTrophy, redeem, updateSettings } from '../store.js'
import { DEFAULT_THEME, THEMES, findTrophyImage } from '../trophies.js'
import Icon, { PATHS } from './Icon.jsx'
import Sheet from './Sheet.jsx'

/** Galería de trofeos: imágenes que se desbloquean con medallas, semanas seguidas o sobres. */
export default function Trophies({ data, today, balance }) {
  const { trophies, settings } = data
  const theme = settings.trophyTheme || DEFAULT_THEME
  const cost = settings.sobreCost
  const toOpen = Math.max(0, trophiesEarned(data, today) - trophies.length)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [choosing, setChoosing] = useState(false)

  const open = async () => {
    setBusy(true)
    setError(null)
    try {
      const t = await findTrophyImage(
        theme,
        trophies.map((x) => x.id),
      )
      addTrophy(t)
      setViewing({ ...t, isNew: true })
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const buySobre = () => {
    if (!window.confirm(`¿Comprar un sobre sorpresa por ${cost} puntos?`)) return
    redeem({ name: 'Sobre sorpresa', cost }, 'sobre')
    // El sobre cuenta como trofeo ganado: se abre enseguida.
    setTimeout(open, 0)
  }

  return (
    <section>
      <div className="section-head">
        <h2>Galería de trofeos</h2>
        <button className="link-btn" onClick={() => setChoosing(true)}>
          Tema: {theme.label}
        </button>
      </div>

      {toOpen > 0 ? (
        <div className="trophy-ready">
          <span className="card-title">
            <span className="row-name">
              {toOpen === 1 ? 'Tienes un trofeo por abrir' : `Tienes ${toOpen} trofeos por abrir`}
            </span>
            <span className="muted">Una imagen sorpresa de {theme.label.toLowerCase()}</span>
          </span>
          <button className="btn btn-small btn-gold" disabled={busy} onClick={open}>
            {busy ? 'Abriendo…' : 'Abrir'}
          </button>
        </div>
      ) : (
        <p className="hint">Ganas un trofeo con cada medalla y cada 7 días seguidos con todo hecho.</p>
      )}

      <button className="btn btn-soft sobre-btn" disabled={busy || balance < cost} onClick={buySobre}>
        <Icon name="premio" size={20} />
        Sobre sorpresa · {cost} pts{balance < cost ? ` (te faltan ${cost - balance})` : ''}
      </button>
      {error && <p className="notice">{error}</p>}

      {trophies.length > 0 && (
        <ul className="gallery">
          {[...trophies].reverse().map((t) => (
            <li key={t.id}>
              <button className="gallery-item" aria-label={`Ver ${t.title}`} onClick={() => setViewing(t)}>
                <img src={t.thumb} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {viewing && (
        <Sheet title={viewing.isNew ? '¡Nuevo trofeo!' : viewing.theme} onClose={() => setViewing(null)}>
          <div className="sheet-body">
            <img className="trophy-big" src={viewing.thumb} alt={viewing.title} />
            <div className="card-title">
              <span className="row-name">{viewing.title}</span>
              <span className="muted">
                Foto: {viewing.creator}
                {viewing.license && ` · ${viewing.license}`}
              </span>
            </div>
            {viewing.landing && (
              <a className="btn btn-soft link-as-btn" href={viewing.landing} target="_blank" rel="noopener noreferrer">
                Ver original
              </a>
            )}
          </div>
        </Sheet>
      )}

      {choosing && (
        <ThemePicker
          current={theme}
          onPick={(t) => {
            updateSettings({ trophyTheme: t })
            setChoosing(false)
          }}
          onClose={() => setChoosing(false)}
        />
      )}
    </section>
  )
}

function ThemePicker({ current, onPick, onClose }) {
  const [custom, setCustom] = useState(current.id === 'propio' ? current.label : '')
  const submit = (e) => {
    e.preventDefault()
    const word = custom.trim()
    if (word) onPick({ id: 'propio', label: word, query: word })
  }
  return (
    <Sheet title="Tema de tus trofeos" onClose={onClose}>
      <div className="sheet-body">
        <p className="hint">Los trofeos nuevos serán imágenes de este tema. Los que ya tienes se quedan.</p>
        <div className="chips">
          {THEMES.map((t) => (
            <button key={t.id} className="chip-choice" aria-pressed={current.id === t.id} onClick={() => onPick(t)}>
              {t.label}
            </button>
          ))}
        </div>
        <form className="inline-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="theme-word">
            Otro tema
          </label>
          <input
            id="theme-word"
            type="text"
            maxLength={30}
            placeholder="Otro tema (mejor en inglés: tiger, sunset…)"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-small" disabled={!custom.trim()}>
            <Icon d={PATHS.check} size={18} stroke={3} />
            <span className="sr-only">Usar este tema</span>
          </button>
        </form>
      </div>
    </Sheet>
  )
}
