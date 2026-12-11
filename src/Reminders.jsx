// HERIBERTO


import {useEffect,useState} from 'react'
import {due} from './planner'




export default function Reminders({ events, account }) { // Avisos de la agenda
  const [alerts, setAlerts] = useState([]) // Alertas activas
  const [message, setMessage] = useState('') // Estado para el usuario

  useEffect(() => { // Vigila recordatorios





    function check() { // Busca eventos por avisar
      for (const event of events) { //Recorre eventos
        if (!due(event, Date.now())) continue // Salta si aún no toca

        // ID único para no repetir el aviso
        const key = [account, event.id, event.date, event.startTime, event.reminder].join('/')
        if (sessionStorage.getItem(key)) continue // Ignora si ya salió
        sessionStorage.setItem(key, '1') // Marca como ya mostrado
        setAlerts(old => [...old, { key, event }]) // Muestra el aviso








        if (window.Notification?.permission === 'granted') { // Revisa permiso del navegador
          try {
            //  Muestra aviso del sistema
            new Notification('CEDI Agenda', { body:event.titulo + ' · ' +event.startTime, tag: key })
          } catch {
            setMessage('Avisos disponibles dentro de la agenda.') // Queda solo en la agenda
          }
        }
      }
    }






    const first = setTimeout(check, 0) // Revisa al entrar
    const timer = setInterval(check, 10000) //  Revisa cada 10 s
    window.addEventListener('focus', check) //  Revisa al volver a la pestaña

    return () => { // Limpia tiempos y eventos
      clearTimeout(first)
      clearInterval(timer)
      window.removeEventListener('focus', check)
    }
  }, [events, account]) // Actualiza si cambian eventos o cuenta

  async function enable() { //  Pide permiso de notificaciones
    try {
      const permission = await Notification.requestPermission() // Pide permiso al usuario
      setMessage(
        permission === 'granted'
          ? 'Avisos del navegador activados.'
          : 'Solo se mostrarán avisos en la agenda.'
      ) //  Guarda el resultado
    } catch {
      setMessage('Este navegador solo admite avisos en la agenda.') // Sin soporte nativo
    }
  }

  return ( //  Dibuja controles y alertas
    <div className="reminders">
      <button onClick={enable}>Activar notificaciones</button> {/* Pide permiso */}
      <small role="status">{message || 'Mantén la agenda abierta para recibir avisos.'}</small> {/* Texto de ayuda */}
      <div className="notices" aria-live="polite"> {/* Contenedor de alertas */}
        {alerts
          .filter(a => events.includes(a.event)) // Muestra solo eventos vigentes
          .map(({ key, event }) => ( //  Dibuja cada alerta
            <button
              key={key}
              onClick={() => setAlerts(all => all.filter(a => a.key !== key))} // Quita la alerta
            >
              Recordatorio · {event.titulo} · {event.date} {event.startTime} ×
            </button>
          ))}
      </div>
    </div>
  )
}