import { useState } from 'react'
import Icon, { PATHS } from '../components/Icon.jsx'
import ImagePicker from '../components/ImagePicker.jsx'
import RewardSettings from '../components/RewardSettings.jsx'
import Trophies from '../components/Trophies.jsx'
import { DAY_NAMES, fromKey, weekday } from '../logic.js'
import { losesPoints, medals, pointsSummary, punishments, usesRules } from '../rewards.js'
import { addReward, deleteReward, payPunishment, redeem } from '../store.js'

const dayLabel = (k) => `el ${DAY_NAMES[weekday(k)]} ${fromKey(k).getDate()}`

export default function Rewards({ data, today }) {
  const { settings, rewards, redemptions, ruleDone } = data
  const [showSettings, setShowSettings] = useState(false)
  const [name, setName] = useState('')
  const [cost, setCost] = useState('')
  const [picking, setPicking] = useState(false)
  const [justSaved, setJustSaved] = useState(null)

  const points = pointsSummary(data, today)
  const pending = usesRules(settings) ? punishments(data, today).filter((p) => !ruleDone[p.key]) : []
  const list = medals(data, today)
  const unlocked = list.filter((m) => m.unlocked).length
  const validReward = name.trim() !== '' && Number(cost) > 0

  const submitReward = (e) => {
    e.preventDefault()
    if (!validReward) return
    addReward(name, cost)
    setName('')
    setCost('')
  }

  const tryRedeem = (r) => {
    if (window.confirm(`¿Canjear "${r.name}" por ${r.cost} puntos?`)) redeem(r)
  }

  const imageCost = settings.sobreCost
  const imageMissing = imageCost - points.balance
  const redeemImage = () => {
    if (!window.confirm(`¿Canjear una imagen por ${imageCost} puntos?`)) return
    redeem({ name: 'Elegir una imagen', cost: imageCost }, 'sobre')
    setPicking(true)
  }

  return (
    <>
      <header className="top">
        <h1>Premios</h1>
        <button className="icon-btn icon-btn-soft" aria-label="Ajustes de puntos y castigos" onClick={() => setShowSettings(true)}>
          <Icon d={PATHS.settings} size={22} />
        </button>
      </header>

      <section className="stat stat-main points-card">
        <span className="stat-label">Tus puntos</span>
        <span className="stat-num">{points.balance}</span>
        <span className="stat-label">
          Ganados {points.earned}
          {losesPoints(settings) && ` · Perdidos ${points.lost}`} · Canjeados {points.spent}
        </span>
        <span className="stat-label">
          {settings.pointsPerHabit} por hábito · {settings.dayBonus} por día completo · {settings.streakBonus} cada 7 días
          seguidos
        </span>
      </section>

      {pending.length > 0 && (
        <section>
          <h2>Castigos pendientes</h2>
          <ul className="stack">
            {pending.map((p) => (
              <li key={p.key} className="card card-row punish">
                <span className="tile-icon punish-icon">
                  <Icon name="escudo" />
                </span>
                <span className="card-title">
                  <span className="row-name">{p.rule.text}</span>
                  <span className="muted">Por fallar {dayLabel(p.date)}</span>
                </span>
                <button className="btn btn-small" onClick={() => payPunishment(p.key)}>
                  Cumplido
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2>Tienda de premios</h2>
        <ul className="stack">
          <li className="card card-row">
            <span className="tile-icon reward-icon reward-image">
              <Icon name="premio" />
            </span>
            <span className="card-title">
              <span className="row-name">Elegir una imagen</span>
              <span className="muted">
                {imageMissing > 0 ? `${imageCost} pts · te faltan ${imageMissing}` : `${imageCost} pts`} · para tu galería
              </span>
            </span>
            <button className="btn btn-small" disabled={imageMissing > 0} onClick={redeemImage}>
              Canjear
            </button>
          </li>
          {rewards.map((r) => {
            const missing = r.cost - points.balance
            return (
              <li key={r.id} className="card card-row">
                <span className="tile-icon reward-icon">
                  <Icon name="regalo" />
                </span>
                <span className="card-title">
                  <span className="row-name">{r.name}</span>
                  <span className="muted">{missing > 0 ? `${r.cost} pts · te faltan ${missing}` : `${r.cost} pts`}</span>
                </span>
                <button className="btn btn-small" disabled={missing > 0} onClick={() => tryRedeem(r)}>
                  Canjear
                </button>
                <button
                  className="icon-btn"
                  aria-label={`Borrar ${r.name}`}
                  onClick={() => window.confirm(`¿Borrar el premio "${r.name}"?`) && deleteReward(r.id)}
                >
                  <Icon d={PATHS.trash} size={18} />
                </button>
              </li>
            )
          })}
        </ul>
        {rewards.length === 0 && <p className="hint">Agrega premios que quieras darte cuando juntes puntos.</p>}
        <form className="inline-form" onSubmit={submitReward}>
          <label className="sr-only" htmlFor="reward-name">
            Premio
          </label>
          <input
            id="reward-name"
            type="text"
            placeholder="Ej.: Ver una película"
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <label className="sr-only" htmlFor="reward-cost">
            Puntos
          </label>
          <input
            id="reward-cost"
            type="number"
            inputMode="numeric"
            min="1"
            placeholder="Pts"
            className="input-cost"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-small" disabled={!validReward}>
            Agregar
          </button>
        </form>
      </section>

      {redemptions.length > 0 && (
        <section>
          <h2>Últimos canjes</h2>
          <ul className="history">
            {[...redemptions]
              .reverse()
              .slice(0, 5)
              .map((r) => (
                <li key={r.id}>
                  <span>{r.name}</span>
                  <span className="muted">
                    −{r.cost} pts · {fromKey(r.date).toLocaleDateString('es', { day: 'numeric', month: 'short' })}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}

      <Trophies
        data={data}
        today={today}
        onPick={() => setPicking(true)}
        justSaved={justSaved}
        onCloseSaved={() => setJustSaved(null)}
      />
      {picking && (
        <ImagePicker
          data={data}
          onClose={() => setPicking(false)}
          onSaved={(t) => {
            setPicking(false)
            setJustSaved(t)
          }}
        />
      )}

      <section>
        <div className="section-head">
          <h2>Medallas</h2>
          <span className="muted">
            {unlocked} de {list.length}
          </span>
        </div>
        <ul className="medals">
          {list.map((m) => (
            <li key={m.id} className={`medal${m.unlocked ? ' unlocked' : ''}`}>
              <span className="medal-icon">
                <Icon name={m.unlocked ? m.icon : 'candado'} size={24} />
              </span>
              <span className="medal-name">{m.name}</span>
              <span className="medal-desc">{m.unlocked ? m.desc : `${m.desc} · ${m.value}/${m.goal}`}</span>
            </li>
          ))}
        </ul>
      </section>

      {showSettings && <RewardSettings data={data} onClose={() => setShowSettings(false)} />}
    </>
  )
}
