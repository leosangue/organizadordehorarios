import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import OrganizerApp from './OrganizerApp.jsx'

const signup = location.pathname.startsWith('/crear-cuenta')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <OrganizerApp initialMode={signup ? 'signup' : 'login'} />
  </StrictMode>,
)
