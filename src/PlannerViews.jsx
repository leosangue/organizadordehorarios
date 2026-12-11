/*IA */

import { useEffect, useRef } from 'react'
import { toIsoDate } from './dates'
import { weekOf } from './planner'

export default function PlannerViews({ view, date, getEvents, select, color, open }) {
  const wrap = useRef(null)
  const selected = toIsoDate(date)
  useEffect(() => {
    const box = wrap.current
    const button = box.querySelector('[aria-pressed=true]')
    if (button) box.scrollLeft = button.offsetLeft - box.clientWidth / 2 + button.offsetWidth / 2
  }, [selected,view])
  const days = view === 'Semana' ? weekOf(date) : [date]
  useEffect(() => { wrap.current.scrollTo({ top: 7 * 54 }) }, [view])
  return <div className="timeline-wrap" ref={wrap}>
    <div className={'timeline ' + (days.length > 1 ? 'weekly' : '')}>
      <div className="hour-head">Hora</div>
      {days.map(day => <button key={toIsoDate(day)} className="hour-head"
        aria-pressed={toIsoDate(day) === toIsoDate(date)} onClick={() => select(toIsoDate(day))}>
        {day.toLocaleDateString('es-MX',{ weekday:'short',day:'numeric' })}
      </button>)}
      {Array.from({ length:24 }, (_, hour) => {
        const label = String(hour).padStart(2, '0')
        return <div key={hour} className="hour-row">
          <span>{label}:00</span>
          {days.map(day => {
            const iso = toIsoDate(day)
            return <div className="hour-cell" key={iso}>
              <button className="slot" aria-label={'Agregar ' + iso + ' ' + label + ':00'}
                onClick={() => open(iso, hour)} />
              {getEvents(day).filter(e => e.startTime.startsWith(label)).map(e =>
                <button className="appointment" key={e.id} style={{ '--tag':color(e.categoriaId) }}
                  onClick={() => select(iso, e)}>
                  <b>{e.startTime} – {e.endTime}</b> {e.titulo}
                </button>)}
            </div>
          })}
        </div>
      })}
    </div>
  </div>
}
