import { useState } from 'react'
import { useTrophySrc } from '../imagestore.js'
import { trophiesToOpen } from '../rewards.js'
import { deleteTrophy } from '../store.js'
import { albums, forgetImage } from '../trophies.js'
import Sheet from './Sheet.jsx'

function Thumb({ trophy, onClick }) {
  const src = useTrophySrc(trophy)
  return (
    <button className="gallery-item" aria-label={`Ver ${trophy.title || 'foto'}`} onClick={onClick}>
      {src && <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" />}
    </button>
  )
}

function Cover({ trophy }) {
  const src = useTrophySrc(trophy)
  return src ? <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null
}

function Viewer({ trophy, isNew, onClose }) {
  const src = useTrophySrc(trophy)
  const remove = async () => {
    if (!window.confirm('¿Borrar esta foto de tu galería?')) return
    await forgetImage(trophy)
    deleteTrophy(trophy.id)
    onClose()
  }
  return (
    <Sheet title={isNew ? '¡Guardada en tu galería!' : trophy.theme || 'Foto'} onClose={onClose}>
      <div className="sheet-body">
        {src && <img className="trophy-big" src={src} alt={trophy.title} referrerPolicy="no-referrer" />}
        <div className="card-title">
          {trophy.title && <span className="row-name">{trophy.title}</span>}
          <span className="muted">
            {[trophy.creator && `Foto: ${trophy.creator}`, trophy.source && `De: ${trophy.source}`, trophy.license]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </div>
        {trophy.landing && (
          <a className="btn btn-soft link-as-btn" href={trophy.landing} target="_blank" rel="noopener noreferrer">
            Ver original
          </a>
        )}
        {!isNew && (
          <button className="btn btn-danger-soft" onClick={remove}>
            Borrar de la galería
          </button>
        )}
      </div>
    </Sheet>
  )
}

/** Galería de imágenes ganadas, en álbumes por tema. */
export default function Trophies({ data, today, onPick, justSaved, onCloseSaved }) {
  const { trophies } = data
  const toOpen = trophiesToOpen(data, today)
  const [album, setAlbum] = useState(null) // nombre del álbum abierto ('*' = todas)
  const [viewing, setViewing] = useState(null)
  const groups = albums(trophies)
  const all = [...trophies].reverse()
  const albumItems = album === '*' ? all : groups.find((g) => g.name === album)?.items || []
  const current = viewing && trophies.find((t) => t.id === viewing.id)

  return (
    <section>
      <div className="section-head">
        <h2>Mi galería</h2>
        {trophies.length > 0 && <span className="muted">{trophies.length === 1 ? '1 foto' : `${trophies.length} fotos`}</span>}
      </div>

      {toOpen > 0 ? (
        <div className="trophy-ready">
          <span className="card-title">
            <span className="row-name">
              {toOpen === 1 ? 'Tienes una imagen por elegir' : `Tienes ${toOpen} imágenes por elegir`}
            </span>
            <span className="muted">Del tema que quieras, de toda internet</span>
          </span>
          <button className="btn btn-small btn-gold" onClick={onPick}>
            Elegir
          </button>
        </div>
      ) : (
        <p className="hint">
          Ganas una imagen con cada medalla y cada 7 días seguidos con todo hecho. También puedes canjear una en la
          tienda.
        </p>
      )}

      {groups.length > 0 && (
        <ul className="albums">
          {groups.length > 1 && (
            <li>
              <button className="album" onClick={() => setAlbum('*')}>
                <span className="album-cover">
                  <Cover trophy={all[0]} />
                </span>
                <span className="album-name">Todas</span>
                <span className="muted">{all.length}</span>
              </button>
            </li>
          )}
          {groups.map((g) => (
            <li key={g.name}>
              <button className="album" onClick={() => setAlbum(g.name)}>
                <span className="album-cover">
                  <Cover trophy={g.items[0]} />
                </span>
                <span className="album-name">{g.name}</span>
                <span className="muted">{g.items.length}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {album && !current && (
        <Sheet title={album === '*' ? 'Todas' : album} onClose={() => setAlbum(null)}>
          <div className="sheet-body">
            {albumItems.length === 0 ? (
              <p className="hint center">Este álbum quedó vacío.</p>
            ) : (
              <ul className="gallery">
                {albumItems.map((t) => (
                  <li key={t.id}>
                    <Thumb trophy={t} onClick={() => setViewing(t)} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Sheet>
      )}

      {current && <Viewer trophy={current} onClose={() => setViewing(null)} />}
      {justSaved && <Viewer trophy={justSaved} isNew onClose={onCloseSaved} />}
    </section>
  )
}
