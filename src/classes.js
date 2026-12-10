import { getCediScheduleEntries } from './cediSchedules.js'

export function classesFor(group, weekday, schedules) {
  const entries = schedules
    ? schedules.filter(e => e.grupo === group && e.weekday === weekday)
    : getCediScheduleEntries(group).filter(e => e.day === weekday - 1)
  return entries.map(entry => ({
    id: entry.id ?? [group, weekday, entry.startTime].join('-'),
    titulo: entry.subject,
    categoriaId: 'cat-class',
    startTime: entry.startTime,
    endTime: entry.endTime,
    fuente: 'CEDI',
  }))
}
