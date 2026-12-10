import { useEffect, useState } from 'react'
import { due } from './planner'

export default function Reminders({ events, account }) {
  const [alerts, setAlerts] = useState([])
  const [message, setMessage] = useState('')
  useEffect(() => {
    function check() {
      for (const event of events) {
        if (!due(event, Date.now())) continue
        const key = [account,event.id,event.date,event.startTime,event.reminder].join('/')
        if (sessionStorage.getItem(key)) continue
        sessionStorage.setItem(key,'1')
        setAlerts(old => [...old, { key, event }])
        if (window.Notification?.permission === 'granted') {
          try {
            new Notification('CEDI Agenda', { body: event.titulo + ' · ' + event.startTime, tag: key })
          } catch { setMessage('Avisos disponibles dentro de la agenda.') }
        }
      }
    }
    const first = setTimeout(check, 0)
    const timer = setInterval(check, 10000)
    window.addEventListener('focus', check)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
      window.removeEventListener('focus', check)
    }
  }, [events, account])

  async function enable() {
    try {
      const permission = await Notification.requestPermission()
      setMessage(permission === 'granted' ? 'Avisos del navegador activados.' : 'Solo se mostrarán avisos en la agenda.')
    } catch { setMessage('Este navegador solo admite avisos en la agenda.') }
  }
  return <div className="reminders">
    <button onClick={enable}>Activar notificaciones</button>
    <small role="status">{message || 'Mantén la agenda abierta para recibir avisos.'}</small>
    <div className="notices" aria-live="polite">
      {alerts.filter(a => events.includes(a.event)).map(({ key, event }) =>
        <button key={key} onClick={() => setAlerts(all => all.filter(a => a.key !== key))}>
          Recordatorio · {event.titulo} · {event.date} {event.startTime} ×
        </button>)}
    </div>
  </div>
}
