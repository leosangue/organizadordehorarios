import { getCediScheduleEntries } from './cediSchedules.js'

export function classesFor(group, weekday) {
  const day = weekday - 1
  return getCediScheduleEntries(group)
    .filter(entry => entry.day === day)
    .map(entry => ({
      id: entry.id,
      titulo: entry.subject,
      categoriaId: 'cat-class',
      startTime: entry.startTime,
      endTime: entry.endTime,
      fuente: 'CEDI',
    }))
}
