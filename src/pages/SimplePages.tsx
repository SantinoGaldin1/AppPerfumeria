// Pantallas provisorias de la barra inferior.
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { signOut } from '../services/auth.ts'

/** La recomendación diaria llega en el paso 8. */
export function TodayPage() {
  return (
    <main className="screen">
      <h1>{es.nav.today}</h1>
      <p>{es.comingSoon}</p>
    </main>
  )
}

/** Más adelante: qué perfume se usó cada día. */
export function DiaryPage() {
  return (
    <main className="screen">
      <h1>{es.nav.diary}</h1>
      <p>{es.comingSoon}</p>
    </main>
  )
}

/** Cuenta del usuario. La ciudad para el clima se suma en el paso 7. */
export function ProfilePage() {
  return (
    <main className="screen">
      <h1>{es.nav.profile}</h1>
      <Link to="/cambiar-clave">{es.auth.changeTitle}</Link>
      <button className="button-secondary" type="button" onClick={signOut}>
        {es.auth.signOut}
      </button>
    </main>
  )
}
