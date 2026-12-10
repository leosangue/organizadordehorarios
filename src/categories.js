export const categories = [
  { id: 'cat-class', name: 'Clase', color: '#16834b' },
  { id: 'cat-homework', name: 'Tarea', color: '#d97706' },
  { id: 'cat-exam', name: 'Examen', color: '#dc2626' },
  { id: 'cat-personal', name: 'Personal', color: '#2563eb' },
]

export function categoryFor(id) {
  return categories.find(category => category.id === id)
}
