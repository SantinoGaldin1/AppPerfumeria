import { RotateCw } from 'lucide-react'
import { es } from '../i18n/es.ts'

/** La foto del usuario, con un botón por si hay que enderezarla a mano. */
export function ResultPhoto({
  photo,
  onRotate,
}: {
  photo: string
  onRotate: () => void
}) {
  return (
    <div className="result-photo">
      <img src={photo} alt={es.confirm.photoAlt} />
      <button type="button" onClick={onRotate} aria-label={es.confirm.rotate}>
        <RotateCw aria-hidden="true" />
      </button>
    </div>
  )
}
