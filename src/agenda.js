//GAUSS


//Función eventsFor para juntar los eventos personales y las clases, y ordenarlos cronológicamente.
export function eventsFor(events,date,classes) {


  //Creamos un nuevo arreglo llamado personal con los eventos que cumplen con la fecha determinada.
  const personal=events.filter(event=>event.date===date)


  //Combina ambos arreglos y los ordena por fecha.
  return [...personal, ...classes].sort((a, b)=>
    a.startTime.localeCompare(b.startTime)
  )
}