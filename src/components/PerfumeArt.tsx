import { BottleArt } from './BottleArt.tsx'

type Props = {
  photo?: string | null
  family?: string
  /** La marca: define la forma del frasco dibujado y la letra de la etiqueta */
  seed: string
}

/** La foto del usuario; si no hay, un frasco dibujado con el color de la familia. */
export function PerfumeArt({ photo, family, seed }: Props) {
  // alt vacío: es decorativa, el nombre del perfume está al lado
  if (photo) return <img className="perfume-photo" src={photo} alt="" />
  return (
    <span className="perfume-art" data-family={family}>
      <BottleArt seed={seed} />
    </span>
  )
}
