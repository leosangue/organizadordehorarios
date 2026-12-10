import { tasks, updateTasks } from '../server/tasks.js'
import pg from 'pg'
import { createHash, randomBytes } from 'node:crypto'
import { hashPassword, matches } from '../server/password.js'
import { CEDI_GROUPS } from '../src/cediSchedules.js'
import { validateEvent } from '../src/validateEvent.js'

let pool
const digest = token => createHash('sha256').update(token).digest('hex')
const fields = `id, titulo, description, reminder, category AS "categoriaId", to_char(day,'YYYY-MM-DD') AS date,
  to_char(starts,'HH24:MI') AS "startTime", to_char(ends,'HH24:MI') AS "endTime"`

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Content-Type', 'application/json')
  function send(status, data) {
    res.statusCode = status
    res.end(JSON.stringify(data))
  }
  const fail = (status, error) => send(status, { error })
  if (req.method !== 'POST') return fail(405, 'Usa POST.')
  if (req.headers['x-cedi'] !== 'agenda' || req.headers['sec-fetch-site'] === 'cross-site')
    return fail(403, 'Solicitud no permitida.')
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!connectionString) return fail(503, 'Falta conectar la base de datos del proyecto.')
  pool ??= new pg.Pool({ connectionString, max: 3, connectionTimeoutMillis: 8000 })
  const query = (sql, args) => pool.query(sql, args)
  const token = req.headers.cookie?.match(/(?:^|; *)cedi_sid=([a-f0-9]{64})(?:;|$)/)?.[1] || ''
  const setCookie = value => res.setHeader('Set-Cookie',
    `cedi_sid=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${value ? 604800 : 0}${process.env.VERCEL || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`)
  async function agenda(user) {
    const { rows } = await query(`SELECT ${fields} FROM cedi_events WHERE user_id=$1`, [user.id])
    const [categories, schedules, progress] = await Promise.all([
      query('SELECT id,name,color FROM cedi_categories ORDER BY position'),
      query(`SELECT grupo, weekday, subject, to_char(starts,'HH24:MI') AS "startTime",
        to_char(ends,'HH24:MI') AS "endTime" FROM cedi_schedules ORDER BY starts`),
      tasks(query, user.id),
    ])
    send(200, { user, events: rows, categories: categories.rows, schedules: schedules.rows, ...progress })
  }
  try {
    const body = req.body || {}
    const { action, name, group, password } = body
    if (action === 'logout') {
      await query('DELETE FROM cedi_sessions WHERE token_hash=$1', [digest(token)])
      setCookie('')
      return send(200, {})
    }
    if (action === 'signup' || action === 'login') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
          typeof password !== 'string' || password.length < 8 || password.length > 128)
        return fail(400, 'Usa un correo válido y una contraseña de 8 a 128 caracteres.')
      let user
      if (action === 'signup') {
        if (typeof name !== 'string' || !name.trim() || name.length > 80 || !CEDI_GROUPS.includes(group))
          return fail(400, 'Revisa tu nombre y grupo.')
        const result = await query(`INSERT INTO cedi_users(nombre,email,grupo,password_hash)
          VALUES($1,$2,$3,$4) RETURNING id,nombre,grupo`, [name.trim(), email, group, await hashPassword(password)])
        user = result.rows[0]
      } else {
        const { rows } = await query('SELECT * FROM cedi_users WHERE email=$1', [email])
        const row = rows[0]
        if (!row || !await matches(password, row.password_hash))
          return fail(401, 'Correo o contraseña incorrectos.')
        user = { id: row.id, nombre: row.nombre, grupo: row.grupo }
      }
      const next = randomBytes(32).toString('hex')
      await query('DELETE FROM cedi_sessions WHERE token_hash=$1 OR expires_at <= now()', [digest(token)])
      await query('INSERT INTO cedi_sessions(token_hash,user_id) VALUES($1,$2)', [digest(next), user.id])
      setCookie(next)
      return await agenda(user)
    }
    const user = token && (await query(`SELECT u.id,u.nombre,u.grupo FROM cedi_sessions s
      JOIN cedi_users u ON u.id=s.user_id WHERE token_hash=$1 AND expires_at>now()`, [digest(token)])).rows[0]
    if (action === 'session') return user ? await agenda(user) : send(200, { user: null, events: [] })
    if (!user || body.account !== user.id) return fail(401, 'La sesión cambió. Vuelve a entrar.')
    if (['taskAdd','taskMove','taskDelete'].includes(action))
      return await updateTasks(query, user.id, body, send, fail)
    if (action === 'delete') {
      const result = await query('DELETE FROM cedi_events WHERE id::text=$1 AND user_id=$2', [body.id, user.id])
      return result.rowCount ? send(200, {}) : fail(404, 'Evento no encontrado.')
    }
    if (action === 'add' || action === 'edit') {
      const error = validateEvent(body)
      if (error) return fail(400, error)
      const { title, categoryId, date, startTime, endTime, description = '', reminder = null } = body
      const args = [user.id, title.trim(), categoryId, date, startTime, endTime, description.trim(), reminder]
      if (action === 'edit') {
        const result = await query(`UPDATE cedi_events SET titulo=$2,category=$3,day=$4,
          starts=$5,ends=$6,description=$7,reminder=$8 WHERE user_id=$1 AND id::text=$9
          RETURNING ${fields}`, [...args, body.id])
        return result.rowCount ? send(200, result.rows[0]) : fail(404, 'Evento no encontrado.')
      }
      const result = await query(`INSERT INTO cedi_events(user_id,titulo,category,day,starts,ends,description,reminder)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING ${fields}`, args)
      return send(201, result.rows[0])
    }
    return fail(400, 'Acción desconocida.')
  } catch (error) {
    if (error.code === '23505') return fail(409, 'Ese correo ya está registrado.')
    console.error('Error de agenda', error.code)
    fail(503, 'No se pudo consultar la agenda. Revisa la conexión y vuelve a intentar.')
  }
}
