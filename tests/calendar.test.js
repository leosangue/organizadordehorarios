import test from 'node:test'
import assert from 'node:assert/strict'
import { classesFor } from '../src/classes.js'
import { CEDI_GROUPS } from '../src/cediSchedules.js'
import { eventsFor } from '../src/agenda.js'
import { monthDays, toIsoDate } from '../src/dates.js'
import { validateEvent } from '../src/validateEvent.js'

test('Cada grupo tiene seis clases por día hábil y ninguna en fin de semana', () => {
  for (const group of CEDI_GROUPS) {
    for (let day = 0; day < 7; day++) {
      assert.equal(classesFor(group, day).length, day === 0 || day === 6 ? 0 : 6)
    }
  }
  assert.equal(classesFor('5C', 4)[4].titulo, 'DSW')
})

test('El calendario empieza en lunes y cruza correctamente el año', () => {
  const days = monthDays(new Date(2026, 11, 10))
  assert.equal(toIsoDate(days[0]), '2026-11-30')
  assert.equal(toIsoDate(days.at(-1)), '2027-01-10')
})

test('Se combinan exclusivamente las actividades del día y se ordenan', () => {
  const events = [{ date: '2026-12-10', startTime: '07:00' }, { date: '2026-12-11' }]
  const day = eventsFor(events, '2026-12-10', classesFor('5C', 4))
  assert.equal(day.length, 7)
  assert.equal(day[0], events[0])
})

test('Rechaza fechas imposibles, campos vacíos y horas invertidas', () => {
  const event = { title: 'Tarea', categoryId: 'cat-homework', date: '2028-02-29', startTime: '12:00', endTime: '13:00' }
  assert.equal(validateEvent(event), undefined)
  for (const invalid of [{ date: '2026-02-29' }, { title: ' ' }, { endTime: '11:00' }, { startTime: '' }])
    assert.ok(validateEvent({ ...event, ...invalid }))
})

import { conflicts, due, streak, weekOf } from '../src/planner.js'

test('Semana de lunes a domingo incluso al cambiar de año', () => {
  const week = weekOf(new Date(2027,0,3))
  assert.equal(toIsoDate(week[0]), '2026-12-28')
  assert.equal(toIsoDate(week[6]), '2027-01-03')
})

test('Distingue empalmes, una edición propia y actividades contiguas', () => {
  const draft = { id: 'a', startTime: '09:00', endTime: '10:00' }
  const other = { id: 'b', startTime: '08:55', endTime: '09:01' }
  const later = { id: 'c', startTime: '10:00', endTime: '11:00' }
  assert.deepEqual(conflicts(draft,[draft,other,later]), [other])
})

test('El aviso se activa en su intervalo y caduca al terminar', () => {
  const e = { date:'2026-12-10',startTime:'10:00',endTime:'11:00',reminder:15 }
  const at = time => Date.parse(e.date + 'T' + time)
  assert.equal(due(e,at('09:44')),false)
  assert.equal(due(e,at('09:45')),true)
  assert.equal(due(e,at('11:00')),false)
  assert.equal(due({...e,reminder:null},at('10:00')),false)
})

test('Racha diaria sin duplicar tareas y con margen hasta el final de hoy', () => {
  const days = ['2026-12-30','2026-12-31','2026-12-31']
  assert.equal(streak(days,'2027-01-01'),2)
  assert.equal(streak(days,'2027-01-02'),0)
})
