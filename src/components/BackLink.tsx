import { ChevronLeft } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { es } from '../i18n/es.ts'

/**
 * "Volver" a la pantalla anterior. "to" solo se usa si se entró directo a esta
 * dirección y no hay una anterior dentro de la app.
 */
export function BackLink({ to }: { to: string }) {
  const navigate = useNavigate()
  const { key } = useLocation()

  function handleClick(event: MouseEvent) {
    if (key === 'default') return
    event.preventDefault()
    void navigate(-1)
  }

  return (
    <Link className="back-link" to={to} onClick={handleClick}>
      <ChevronLeft aria-hidden="true" />
      {es.perfume.back}
    </Link>
  )
}
