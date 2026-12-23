import { es } from '../i18n/es.ts'
import { BottleIllustration } from './BottleIllustration.tsx'

/** Espera mientras la IA mira la foto: un frasco con un aro que gira. */
export function Analyzing({ message }: { message: string }) {
  return (
    <div className="analyzing" role="status">
      <div className="analyzing__ring">
        <BottleIllustration />
      </div>
      <p>{message}</p>
      <small>{es.photo.wait}</small>
    </div>
  )
}
