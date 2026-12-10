import { useEffect, useState } from 'react'
import { addTrophy, updateSettings } from '../store.js'
import { THEMES, customTheme, keepImage, searchImages } from '../trophies.js'
import Icon, { PATHS } from './Icon.jsx'
import Sheet from './Sheet.jsx'

const PAGE = 24

/** Elegir una imagen: primero el tema, luego una de las fotos encontradas. */
export default function ImagePicker({ data, onClose, onSaved }) {
  const { trophies, settings } = data
  const [theme, setTheme] = useState(null)
  const [word, setWord] = useState('')
  const [result, setResult] = useState(null) // { source, items, more }
  const [shown, setShown] = useState(PAGE)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)

  // Temas usados antes (los más recientes primero) y luego los de la lista.
  const recent = [...new Set([...trophies].reverse().map((t) => t.theme).filter(Boolean))]
  const lastTheme = settings.trophyTheme
  if (lastTheme && !recent.includes(lastTheme.label)) recent.unshift(lastTheme.label)
  const chips = [...recent.map((l) => customTheme(l)), ...THEMES.filter((t) => !recent.includes(t.label))]

  const owned = new Set(trophies.map((t) => t.ref || t.id))
  const items = (result?.items || []).filter((r) => !owned.has(r.id))

  useEffect(() => {
    if (!theme) return undefined
    let alive = true
    setLoading(true)
    setError(null)
    setResult(null)
    setShown(PAGE)
    setPage(1)
    searchImages(theme)
      .then((r) => alive && setResult(r))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [theme])

  const pickTheme = (t) => {
    updateSettings({ trophyTheme: t })
    setTheme(t)
  }

  const submitWord = (e) => {
    e.preventDefault()
    if (word.trim()) pickTheme(customTheme(word))
  }

  const showMore = async () => {
    if (shown < items.length) {
      setShown(shown + PAGE)
      return
    }
    if (!result?.more) return
    setLoading(true)
    try {
      const next = await result.more(page + 1)
      setPage(page + 1)
      setResult({ ...result, items: [...result.items, ...next.filter((n) => !result.items.some((r) => r.id === n.id))] })
      setShown(shown + PAGE)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      const t = await keepImage(preview, theme)
      addTrophy(t)
      onSaved(t)
    } catch {
      setError('No se pudo guardar. Inténtalo de nuevo.')
      setSaving(false)
    }
  }

  if (preview) {
    return (
      <Sheet title="¿Te quedas con esta?" onClose={() => setPreview(null)}>
        <div className="sheet-body">
          <img
            className="trophy-big"
            src={preview.full || preview.thumb}
            alt={preview.title}
            referrerPolicy="no-referrer"
            onError={(e) => {
              if (e.currentTarget.src !== preview.thumb) e.currentTarget.src = preview.thumb
            }}
          />
          <div className="card-title">
            {preview.title && <span className="row-name">{preview.title}</span>}
            {preview.source && <span className="muted">De: {preview.source}</span>}
          </div>
          {error && <p className="notice">{error}</p>}
          <button className="btn btn-primary" disabled={saving} onClick={save}>
            {saving ? 'Guardando…' : 'Guardar en mi galería'}
          </button>
          <button className="btn btn-soft" disabled={saving} onClick={() => setPreview(null)}>
            Ver otras
          </button>
        </div>
      </Sheet>
    )
  }

  if (!theme) {
    return (
      <Sheet title="Elige un tema" onClose={onClose}>
        <div className="sheet-body">
          <p className="hint">Busco fotos de toda internet sobre lo que elijas o escribas.</p>
          <form className="inline-form" onSubmit={submitWord}>
            <label className="sr-only" htmlFor="theme-word">
              Tema
            </label>
            <input
              id="theme-word"
              type="search"
              maxLength={60}
              placeholder="Escribe un tema…"
              value={word}
              onChange={(e) => setWord(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-small" disabled={!word.trim()}>
              <Icon d={PATHS.check} size={18} stroke={3} />
              <span className="sr-only">Buscar</span>
            </button>
          </form>
          <div className="chips">
            {chips.map((t) => (
              <button key={t.label} className="chip-choice" onClick={() => pickTheme(t)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </Sheet>
    )
  }

  return (
    <Sheet title={theme.label} onClose={onClose}>
      <div className="sheet-body">
        <div className="section-head">
          <p className="hint picker-hint">Toca la que más te guste.</p>
          <button className="link-btn" onClick={() => setTheme(null)}>
            Cambiar tema
          </button>
        </div>
        {loading && !result && <p className="hint center">Buscando fotos…</p>}
        {error && <p className="notice">{error}</p>}
        {result && items.length === 0 && !loading && (
          <p className="hint center">No encontré fotos de "{theme.label}". Prueba otra palabra.</p>
        )}
        {items.length > 0 && (
          <ul className="gallery">
            {items.slice(0, shown).map((r) => (
              <li key={r.id}>
                <button className="gallery-item" aria-label={`Ver ${r.title || 'foto'}`} onClick={() => setPreview(r)}>
                  <img src={r.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {result && (shown < items.length || result.more) && items.length > 0 && (
          <button className="btn btn-soft" disabled={loading} onClick={showMore}>
            {loading ? 'Buscando…' : 'Más resultados'}
          </button>
        )}
        {result?.source === 'openverse' && (
          <p className="hint center">Por ahora busco en un archivo de fotos libres. Con la clave de Brave buscaré en toda internet.</p>
        )}
      </div>
    </Sheet>
  )
}
