export function eventsFor(events, date, classes) {
  const personal = events.filter(event => event.date === date)
  return [...personal, ...classes].sort((a, b) =>
    a.startTime.localeCompare(b.startTime)
  )
}
