const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

export default function Weekdays() {
  return (
    <div className="weekday-row">
      {days.map(day => <span key={day}>{day}</span>)}
    </div>
  )
}
