import { useCallback, useEffect, useState } from 'react'
import HabitEditor from './components/HabitEditor.jsx'
import NotificationSettings from './components/NotificationSettings.jsx'
import Icon, { PATHS } from './components/Icon.jsx'
import { dateKey } from './logic.js'
import Habits from './pages/Habits.jsx'
import Progress from './pages/Progress.jsx'
import Rewards from './pages/Rewards.jsx'
import Today from './pages/Today.jsx'
import { syncNotifications } from './notify.js'
import { blankHabit, useStore } from './store.js'

const TABS = [
  { id: 'hoy', label: 'Hoy', icon: PATHS.home },
  { id: 'progreso', label: 'Progreso', icon: PATHS.chart },
  { id: 'premios', label: 'Premios', icon: PATHS.premio },
  { id: 'habitos', label: 'Hábitos', icon: PATHS.list },
]

/** Fecha de hoy que se actualiza al volver a la app o al pasar la medianoche. */
function useToday() {
  const [today, setToday] = useState(dateKey)
  useEffect(() => {
    const refresh = () => setToday(dateKey())
    const timer = setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return today
}

export default function App() {
  const data = useStore()
  const { habits, log } = data
  const today = useToday()
  const [tab, setTab] = useState('hoy')
  const [editing, setEditing] = useState(null)
  const [notifOpen, setNotifOpen] = useState(false)
  const notifOn = data.settings.notifEnabled

  // Con avisos activados, mantiene al servidor al día (qué falta hoy, horas, racha).
  useEffect(() => {
    if (!notifOn) return
    const t = setTimeout(() => syncNotifications(data, today).catch(() => {}), 1500)
    return () => clearTimeout(t)
  }, [data, today, notifOn])

  const openNew = () => setEditing(blankHabit())
  const close = useCallback(() => setEditing(null), [])

  const change = (id) => {
    setTab(id)
    window.scrollTo(0, 0)
  }

  return (
    <div className="app">
      <main>
        <a className="home-link" href="https://rudygguer.github.io/">🏠 Mis apps</a>
        {tab === 'hoy' && <Today data={data} today={today} onNew={openNew} onGo={change} />}
        {tab === 'progreso' && <Progress habits={habits} log={log} today={today} />}
        {tab === 'premios' && <Rewards data={data} today={today} />}
        {tab === 'habitos' && (
          <Habits
            habits={habits}
            onNew={openNew}
            onEdit={setEditing}
            onNotifications={() => setNotifOpen(true)}
            notifOn={notifOn}
          />
        )}
      </main>

      <nav className="nav" aria-label="Secciones">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`nav-btn${tab === t.id ? ' active' : ''}`}
            aria-current={tab === t.id ? 'page' : undefined}
            aria-label={t.label}
            onClick={() => change(t.id)}
          >
            <Icon d={t.icon} size={22} />
            {tab === t.id && <span>{t.label}</span>}
          </button>
        ))}
      </nav>

      {editing && <HabitEditor habit={editing} onClose={close} />}
      {notifOpen && <NotificationSettings data={data} onClose={() => setNotifOpen(false)} />}
    </div>
  )
}
