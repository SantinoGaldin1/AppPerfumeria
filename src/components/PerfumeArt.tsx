import { BottleIllustration } from './BottleIllustration.tsx'

/** La foto que sacó el usuario; si no hay, el frasco dibujado con el color de la familia. */
export function PerfumeArt({
  photo,
  family,
}: {
  photo?: string | null
  family?: string
}) {
  // alt vacío: es decorativa, el nombre del perfume está al lado
  if (photo) return <img className="perfume-photo" src={photo} alt="" />
  return (
    <span data-family={family}>
      <BottleIllustration />
    </span>
  )
}
