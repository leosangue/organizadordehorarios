import { CEDI_GROUPS } from './cediSchedules.js'

export default function GroupSelect({ group, onChange }) {
  return (
    <select value={group} onChange={e => onChange(e.target.value)}>
      {CEDI_GROUPS.map(item => (
        <option key={item}>{item}</option>
      ))}
    </select>
  )
}
