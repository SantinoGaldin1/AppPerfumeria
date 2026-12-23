// Punto de entrada: monta la aplicación React en el <div id="root"> de index.html.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.tsx'

// Tras publicar una versión nueva, los archivos viejos ya no existen: se recarga
window.addEventListener('vite:preloadError', () => window.location.reload())

// StrictMode solo actúa en desarrollo: avisa sobre usos problemáticos de React.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
