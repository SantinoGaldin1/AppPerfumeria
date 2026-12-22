import { WelcomePage } from './pages/WelcomePage.tsx'

/**
 * Componente raíz. Cuando haya más de una pantalla, acá van las rutas
 * (incluidas las protegidas, que exigen sesión iniciada).
 */
function App() {
  return <WelcomePage />
}

export default App
