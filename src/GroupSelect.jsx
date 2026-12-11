//LEO

import {CEDI_GROUPS} from './cediSchedules.js'






export default function GroupSelect({group,onChange}) { //función recibe dos props: group (el grupo seleccionado) y onChange
  return (
    <select value={group} onChange={e=>onChange(e.target.value)}> {/*Select que muestra las opciones de grupos*/}
      {CEDI_GROUPS.map(item => (




        <option key={item}>{item}</option>  //opción para cada grupo en el select, con key y valor igual al nombre del grupo
      ))}
    </select>
  )




}
