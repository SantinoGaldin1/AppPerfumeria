// Pantallas provisorias de la barra inferior.
import { Link } from 'react-router'
import { DeleteAccount } from '../components/DeleteAccount.tsx'
import { LocationForm } from '../components/LocationForm.tsx'
import { es } from '../i18n/es.ts'
import { signOut } from '../services/auth.ts'

/** Cuenta del usuario. Acá se carga la ciudad para el clima. */
export function ProfilePage() {
  return (
    <main className="screen">
      <h1>{es.nav.profile}</h1>
      <LocationForm />
      <Link to="/cambiar-clave">{es.auth.changeTitle}</Link>
      {/* Acá se llega a los créditos de los datos (licencia del catálogo) */}
      <Link to="/terminos">{es.profile.terms}</Link>
      <button className="button-secondary" type="button" onClick={signOut}>
        {es.auth.signOut}
      </button>
      <DeleteAccount />
    </main>
  )
}
