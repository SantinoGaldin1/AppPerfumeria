import { Navigate, Outlet } from 'react-router'
import { es } from '../i18n/es.ts'
import { useSession } from './useSession.ts'

/**
 * Guardián de rutas. Con requireSession, sin sesión manda al inicio de sesión;
 * sin requireSession (login, registro), con sesión manda al inicio.
 * Es solo comodidad de navegación: los datos los protege RLS en la base.
 */
export function SessionRoute({ requireSession }: { requireSession: boolean }) {
  const session = useSession()

  if (session === undefined) return <p role="status">{es.auth.loading}</p>
  if (requireSession && !session) return <Navigate to="/login" replace />
  if (!requireSession && session) return <Navigate to="/" replace />
  return <Outlet />
}
