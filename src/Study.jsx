/*IA */
import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { streak } from './planner'

const columns = { todo: 'Por hacer', doing: 'En proceso', done: 'Completado' }

export default function Study({ page, session, run, busy }) {
  const [{ tasks, days }, refresh] = useState(session)
  const [title, setTitle] = useState('')
  const [minutes, setMinutes] = useState(25)
  const [remaining, setRemaining] = useState(1500)
  const [deadline, setDeadline] = useState(null)
  const [today, setToday] = useState(mexicoDate)
  function mexicoDate() {
    return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Mexico_City' })
  }
  useEffect(() => {
    const timer = setInterval(() => {
      setToday(mexicoDate())
      if (!deadline) return
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setRemaining(left)
      if (!left) setDeadline(null)
    }, 500)
    return () => clearInterval(timer)
  }, [deadline])

  function add(e) {
    e.preventDefault()
    run('taskAdd', { title }, result => { refresh(result); setTitle('') })
  }
  const move = (id,status) => run('taskMove', { id,status }, refresh)
  const focus = page === 'Deep Work'
  const count = streak(days,today)
  const clock = [Math.floor(remaining/60), remaining%60].map(n => String(n).padStart(2,'0')).join(':')
  return <>
    <div className="progress-line">
      <strong>Racha · {count} {count === 1 ? 'día' : 'días'}</strong>
      <span>{days.includes(today) ? 'Meta de hoy cumplida' : 'Completa una tarea hoy para sumar un día'}</span>
      {page !== 'Deep Work' && (deadline || !remaining) && <b role="status">{remaining ? 'Enfoque ' + clock : '¡Sesión terminada!'}</b>}
    </div>
    {page !== 'Calendario' && <section className={'study ' + (focus ? 'focus' : '')}>
      {focus && <article className="timer">
        <h1>Deep Work</h1>
        <p>Elige una tarea pendiente y reserva tiempo para concentrarte.</p>
        <select aria-label="Duración" disabled={!!deadline} value={minutes} onChange={e => {
          setMinutes(+e.target.value)
          setRemaining(+e.target.value * 60)
        }}>
          {[1,5,15,25,45,60].map(n => <option key={n} value={n}>{n} min</option>)}
        </select>
        <output aria-live="off">{clock}</output>
        {!remaining && <p role="status">¡Sesión terminada! Toma un descanso.</p>}
        <button onClick={() => {
          if (deadline) setDeadline(null)
          else {
            const seconds = remaining || minutes * 60
            setRemaining(seconds)
            setDeadline(Date.now() + seconds * 1000)
          }
        }}>{deadline ? 'Pausar' : remaining && remaining < minutes*60 ? 'Continuar' : 'Iniciar'}</button>
        <button onClick={() => { setDeadline(null); setRemaining(minutes*60) }}>Reiniciar</button>
      </article>}
      <div>
        <h1>{focus ? 'Tareas pendientes' : 'Tablero Kanban'}</h1>
        <form className="new-task" onSubmit={add}>
          <input required maxLength={120} aria-label="Nueva tarea" placeholder="Nueva tarea" value={title} onChange={e => setTitle(e.target.value)} />
          <button disabled={busy || !title.trim()}>Añadir tarea</button>
        </form>
        <div className="board">
          {Object.entries(columns).filter(([id]) => !focus || id !== 'done').map(([id,label]) => {
            const list = tasks.filter(t => t.status === id)
            return <section key={id}>
              <h2>{label} · {list.length}</h2>
              {!list.length && <small>Sin tareas</small>}
              {list.map(t => <article key={t.id}>
                <strong>{t.title}</strong>
                <select aria-label={'Estado de ' + t.title} disabled={busy} value={id} onChange={e => move(t.id,e.target.value)}>
                  {Object.entries(columns).map(([key,name]) => <option value={key} key={key}>{name}</option>)}
                </select>
                <button aria-label={'Borrar ' + t.title} disabled={busy} onClick={() => {
                  if (confirm('¿Eliminar esta tarea?')) run('taskDelete',{ id:t.id },refresh)
                }}><Trash2 size={15}/></button>
              </article>)}
            </section>
          })}
        </div>
      </div>
    </section>}
  </>
}
