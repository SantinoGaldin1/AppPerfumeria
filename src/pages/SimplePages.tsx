// Pantallas provisorias de la barra inferior.
import { Link } from 'react-router'
import { LocationForm } from '../components/LocationForm.tsx'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { es } from '../i18n/es.ts'
import { signOut } from '../services/auth.ts'

/** Más adelante: qué perfume se usó cada día. */
export function DiaryPage() {
  return (
    <main className="screen">
      <ScreenTitle title={es.nav.diary} />
      <p>{es.comingSoon}</p>
    </main>
  )
}

/** Perfumes que me gustaron y quiero comprar. Todavía sin contenido. */
export function WishlistPage() {
  return (
    <main className="screen">
      <ScreenTitle title={es.addMenu.wishlist} />
      <p>{es.comingSoon}</p>
    </main>
  )
}

/** Cuenta del usuario. Acá se carga la ciudad para el clima. */
export function ProfilePage() {
  return (
    <main className="screen">
      <h1>{es.nav.profile}</h1>
      <LocationForm />
      <Link to="/cambiar-clave">{es.auth.changeTitle}</Link>
      <button className="button-secondary" type="button" onClick={signOut}>
        {es.auth.signOut}
      </button>
    </main>
  )
}
