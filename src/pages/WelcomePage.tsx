import { Link } from 'react-router'
import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { es } from '../i18n/es.ts'
import { signOut } from '../services/auth.ts'

/**
 * Inicio de un usuario con sesión. Provisorio hasta tener la colección.
 * Los textos salen de i18n/es.ts y los estilos de styles/global.css.
 */
export function WelcomePage() {
  return (
    <main className="welcome">
      <BottleIllustration />
      <h1>{es.appName}</h1>
      <p className="welcome__tagline">{es.tagline}</p>
      <p className="welcome__status">{es.comingSoon}</p>
      <Link to="/cambiar-clave">{es.auth.changeTitle}</Link>
      <button className="button-secondary" type="button" onClick={signOut}>
        {es.auth.signOut}
      </button>
    </main>
  )
}
