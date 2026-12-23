import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'

/** "Volver", arriba a la izquierda. */
export function BackLink({ to }: { to: string }) {
  return (
    <Link className="back-link" to={to}>
      <ChevronLeft aria-hidden="true" />
      {es.perfume.back}
    </Link>
  )
}
