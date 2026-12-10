import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const base = process.env.TEST_URL
test('Dos alumnos del mismo grupo no pueden ver ni borrar eventos ajenos', { skip: !base }, async () => {
  async function call(action, data = {}, cookie = '', expected = 200) {
    const response = await fetch(base + '/api/agenda', {
      method: 'POST',
      headers: { 'X-Cedi': 'agenda', 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ action, ...data }),
    })
    const body = await response.json()
    assert.equal(response.status, expected, JSON.stringify(body))
    return { ...body, cookie: response.headers.get('set-cookie')?.split(';')[0] }
  }
  const student = () => ({ email: randomUUID() + '@example.org', password: randomUUID(), name: 'Test', group: '5A' })
  const first = student()
  const a = await call('signup', first)
  const data = { title: 'Privado', date: '2026-12-10', startTime: '16:00', endTime: '17:00',
    categoryId: 'cat-personal', account: a.user.id }
  await call('add', data, '', 401)
  await call('add', { ...data, endTime: '14:00' }, a.cookie, 400)
  const event = await call('add', data, a.cookie, 201)
  await call('logout', {}, a.cookie)
  assert.equal((await call('session', {}, a.cookie)).user, null)
  const b = await call('signup', student())
  assert.deepEqual(b.events, [])
  assert.deepEqual((await call('session', { account: a.user.id }, b.cookie)).events, [])
  await call('delete', { id: event.id, account: b.user.id }, b.cookie, 404)
  await call('add', data, b.cookie, 401)
  await call('logout', {}, b.cookie)
  await call('login', { ...first, password: 'incorrecta' }, '', 401)
  const again = await call('login', first)
  assert.deepEqual(again.events.map(e => e.id), [event.id])
  await call('delete', { id: event.id, account: a.user.id }, again.cookie)
  assert.deepEqual((await call('session', {}, again.cookie)).events, [])
  await call('logout', {}, again.cookie)
})
