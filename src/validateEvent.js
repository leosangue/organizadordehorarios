/*IA */
import { categoryFor } from './categories.js'

export function validateEvent({ title, date, categoryId, startTime, endTime, description = '', reminder = null }) {
  if (typeof title !== 'string' || !title.trim() || title.length > 120)
    return 'Escribe un título de 1 a 120 caracteres.'
  if (typeof description !== 'string' || description.length > 1000) return 'Descripción inválida.'
  if (![null,0,5,10,15,30,60,1440].includes(reminder)) return 'Recordatorio inválido.'
  if (!categoryFor(categoryId)) return 'Selecciona una categoría.'
  const day = new Date(date + 'T12:00:00Z')
  if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(date) || isNaN(day) || day.toISOString().slice(0, 10) !== date)
    return 'Selecciona una fecha válida.'
  const time = /^([01]\d|2[0-3]):[0-5]\d$/
  if (![startTime, endTime].every(t => typeof t === 'string' && time.test(t)))
    return 'Completa las dos horas.'
  if (endTime <= startTime) return 'La hora final debe ser posterior al inicio.'
}
