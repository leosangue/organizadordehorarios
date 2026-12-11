//LEO

import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'


import OrganizerApp from './OrganizerApp.jsx'







const signup = location.pathname.startsWith('/crear-cuenta') //verifica si la ruta actual comienza con '/crear-cuenta', lo que indica que el usuario está en la página de registro


createRoot(document.getElementById('root')).render(
  <StrictMode> {/*Strict Mode para React 18, hace que se muestren advertencias sobre posibles problemas en la aplicación */}
    <OrganizerApp initialMode={signup?'signup':'login'} />
    // Renderiza el componente OrganizerApp y le pasa la prop initialMode, que se establece en 'signup' si el usuario está en la página de registro, o 'login' si está en la página de inicio de sesión.
  </StrictMode>,
)
