// Punto de entrada: monta la aplicación React en el <div id="root"> de index.html.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.tsx'
import { watchErrors } from './services/errors.ts'

watchErrors()

// Tras publicar una versión nueva, los archivos viejos ya no existen: se recarga
window.addEventListener('vite:preloadError', () => window.location.reload())

// Solo en la versión publicada: en desarrollo guardaría archivos viejos
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/sw.js')
}

// Mantener apretado no abre el menú del navegador (buscar, abrir en otra pestaña),
// salvo en los campos, donde hace falta para pegar
document.addEventListener('contextmenu', (event) => {
  if (!(event.target as Element).closest?.('input, textarea')) event.preventDefault()
})

// StrictMode solo actúa en desarrollo: avisa sobre usos problemáticos de React.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
