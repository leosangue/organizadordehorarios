//LEO
//


const days = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'] //Definimos un ARRAY (los dias de la semana)

export default function Weekdays() {
  return (
    <div className="weekday-row"> {/* div que contiene los dias de la semana */}
  {days.map(day => <span key={day}>{day}</span>)}{/* Recorremos el ARRAY y mostramos cada dia en un span */}






    </div>
  )
}
