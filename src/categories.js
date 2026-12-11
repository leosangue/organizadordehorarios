 //IVAN

 // Lista de categorías para clasificar las actividades con su ID, nombre y color.
export const categories = [

  //id, name, color en hex
  { id: 'cat-class', name: 'Clase', color: '#16834b' },
  { id: 'cat-homework', name: 'Tarea', color: '#d97706' },
  { id: 'cat-exam', name: 'Examen', color: '#dc2626' },
  { id: 'cat-personal', name: 'Personal', color: '#2563eb' },
]

 // Busca y devuelve la categoría que coincida con el ID que se le pase.
export function categoryFor(id) {


  return categories.find(category=>category.id===id)
}
