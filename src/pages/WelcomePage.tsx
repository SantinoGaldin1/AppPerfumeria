import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { es } from '../i18n/es.ts'

/**
 * Pantalla de bienvenida: lo único que muestra la app por ahora.
 * Los textos salen de i18n/es.ts y los estilos de styles/global.css.
 */
export function WelcomePage() {
  return (
    <main className="welcome">
      <BottleIllustration />
      <h1>{es.appName}</h1>
      <p className="welcome__tagline">{es.tagline}</p>
      <p className="welcome__status">{es.comingSoon}</p>
    </main>
  )
}
