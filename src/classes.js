//IVAN
import {getCediScheduleEntries} from './cediSchedules.js'







// Obtiene las clases de un grupo para un día específico (1 = Lunes, 5 = Viernes).
export function classesFor(group, weekday, schedules) {
    // Si recibe horarios externos los filtra; si no, usa los horarios por defecto del CEDI.
  const entries = schedules?schedules.filter(e => e.grupo === group && e.weekday === weekday)    : getCediScheduleEntries(group).filter(e => e.day === weekday - 1)



  // Le da a cada clase el formato estándar que necesita la aplicación para mostrarla.
  return entries.map(entry => ({
    id: entry.id ?? [group, weekday, entry.startTime].join('-'), //asi se asegura que cada clase tenga un id único, si no tiene id, se genera uno a partir del grupo, el día de la semana y la hora de inicio
    titulo: entry.subject,
    categoriaId: 'cat-class',

    
    startTime: entry.startTime,
    endTime: entry.endTime,



    fuente: 'CEDI',
  }))
}
