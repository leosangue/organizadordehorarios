/*IA */
export async function tasks(query, userId) {
  const { rows } = await query('SELECT id,title,status FROM cedi_tasks WHERE user_id=$1 ORDER BY created_at', [userId])
  const days = await query("SELECT to_char(day,'YYYY-MM-DD') AS date FROM cedi_progress WHERE user_id=$1", [userId])
  return { tasks: rows, days: days.rows.map(row => row.date) }
}

export async function updateTasks(query, userId, body, send, fail) {
  const { action, title, status, id } = body
  if (action === 'taskAdd') {
    if (typeof title !== 'string' || !title.trim() || title.length > 120)
      return fail(400, 'Escribe una tarea de hasta 120 caracteres.')
    await query('INSERT INTO cedi_tasks(user_id,title) VALUES($1,$2)', [userId, title.trim()])
  } else if (action === 'taskDelete') {
    const result = await query('DELETE FROM cedi_tasks WHERE user_id=$1 AND id::text=$2', [userId,id])
    if (!result.rowCount) return fail(404, 'Tarea no encontrada.')
  } else {
    if (!['todo','doing','done'].includes(status)) return fail(400, 'Estado inválido.')
    const result = await query(`WITH moved AS (
      UPDATE cedi_tasks SET status=$3 WHERE user_id=$1 AND id::text=$2 AND status<>$3 RETURNING user_id
    ), progress AS (
      INSERT INTO cedi_progress(user_id,day)
      SELECT user_id,(now() AT TIME ZONE 'America/Mexico_City')::date FROM moved WHERE $3='done'
      ON CONFLICT DO NOTHING
    ) SELECT * FROM moved`, [userId,id,status])
    if (!result.rowCount) return fail(404, 'La tarea no existe o ya cambió.')
  }
  send(200, await tasks(query, userId))
}

//Este codigo sirve para manejar las tareas del usuario, incluyendo agregar, eliminar y actualizar
// el estado de las tareas. También registra el progreso diario cuando una tarea se marca como completada.
