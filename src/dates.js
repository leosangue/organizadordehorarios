//LEO

export function toIsoDate(date){ // Convierte un objeto Date a una cadena en formato ISO (YYYY-MM-DD)
  const year=date.getFullYear()
  const month=String(date.getMonth()+1).padStart(2,'0')    //padStart(2, '0') asegura que el mes tenga dos dígitos
  const day=String(date.getDate()).padStart(2, '0')


  return `${year}-${month}-${day}`





}

export function monthDays(date) { //devuelve un arreglo con todos los días del mes de la fecha proporcionada, incluyendo días de la semana anteriores y posteriores para completar la semana.
  const year=date.getFullYear()
  const month=date.getMonth()

  const first=new Date(year,month,1) //primer día del mes



  const offset=(first.getDay()+ 6)% 7
  return Array.from({length:42}, (_,i)=>//devuelve un arreglo de 42 elementos (6 semanas) y para cada elemento calcula la fecha correspondiente
    new Date(year, month,1-offset+i,12) //.from sirve para crear un arreglo a partir de un objeto iterable
  )
}
