/*IA */
import { toIsoDate } from './dates.js'

export function weekOf(date) {
  const offset = (date.getDay() + 6) % 7
  return Array.from({length: 7}, (_, i) => {
    const day = new Date(date)
    day.setDate(date.getDate() - offset + i)
    return day
  })
}

export function conflicts(draft, events) {
  return events.filter(e => e.id !== draft.id && e.startTime < draft.endTime && draft.startTime < e.endTime)
}

export function streak(days, today) {
  const completed = new Set(days)
  const date = new Date(today + 'T12:00:00')
  const back = () => date.setDate(date.getDate() - 1)
  if (!completed.has(today)) back()
  let count = 0
  while (completed.has(toIsoDate(date))) {
    count++
    back()
  }
  return count
}

export function due(event, now) {
  if (event.reminder == null) return false
  const start = Date.parse(event.date + 'T' + event.startTime)
  const end = Date.parse(event.date + 'T' + event.endTime)
  return now >= start - event.reminder * 60000 && now < end
}
