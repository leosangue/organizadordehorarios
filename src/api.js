//GAUSS

// Función request que envía una solicitud a la API de la agenda con la acción y los datos necesarios.
export async function request(action,data={}) {

  // Realiza la petición al servidor utilizando el método POST.
  const response=await fetch('/api/agenda', {


    method: 'POST',
    headers: { 'Content-Type':'application/json','X-Cedi':'agenda' },
    body: JSON.stringify({...data, action }),
  }).catch(() => {


    // Si ocurre un problema de conexión, muestra un mensaje de error.
    throw new Error('Sin conexión. Intenta de nuevo.')
  })
  // Convierte la respuesta del servidor a formato JSON.
  const result=await response.json().catch(() => {


    // Indica si el servidor no devuelve una respuesta válida.
    throw new Error('La API no está disponible. Revisa el despliegue.')
  })
  // Comprueba si la solicitud se realizó correctamente.
  if (!response.ok) {


    // Guarda el mensaje y el código del error para identificar el problema.
    const error=new Error(result.error)
    error.status=response.status
    throw error
  }
  // Devuelve la información recibida para poder utilizarla en la aplicación.
  return result
}