import { useState } from 'react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { signInWithGoogle } from '../services/auth.ts'

/** Acceso con Google (sirve para entrar y para registrarse) y aviso legal. */
export function GoogleButton() {
  const [error, setError] = useState<string | null>(null)

  return (
    <>
      <button
        className="button-secondary"
        type="button"
        onClick={async () => setError(await signInWithGoogle())}
      >
        {es.auth.google}
      </button>
      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}
      <p className="auth__legal">
        {es.auth.accept} <Link to="/terminos">{es.legal.terms.title}</Link> {es.auth.and}{' '}
        <Link to="/privacidad">{es.legal.privacy.title}</Link>.
      </p>
    </>
  )
}
