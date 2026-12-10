export async function request(action, data = {}) {
  const response = await fetch('/api/agenda', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Cedi': 'agenda' },
    body: JSON.stringify({ ...data, action }),
  }).catch(() => { throw new Error('Sin conexión. Intenta de nuevo.') })
  const result = await response.json().catch(() => {
    throw new Error('La API no está disponible. Revisa el despliegue.')
  })
  if (!response.ok) {
    const error = new Error(result.error)
    error.status = response.status
    throw error
  }
  return result
}
