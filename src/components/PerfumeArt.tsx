import { BottleArt } from './BottleArt.tsx'

type Props = {
  photo?: string | null
  family?: string
  /** La marca: define la forma del frasco dibujado y la letra de la etiqueta */
  seed: string
  /** Dibujo y color elegidos; sin ellos, automáticos */
  shape?: string
  color?: string
  /** El frasco suelto, con un destello de su color detrás */
  glow?: boolean
}

/** La foto del usuario; si no hay, un frasco dibujado con el color de la familia. */
export function PerfumeArt({ photo, family, seed, shape, color, glow }: Props) {
  // alt vacío: es decorativa, el nombre del perfume está al lado
  const art = photo ? (
    <img className="perfume-photo" src={photo} alt="" />
  ) : (
    <span className="perfume-art" data-family={family} data-color={color}>
      <BottleArt seed={seed} shape={shape} />
    </span>
  )
  if (!glow) return art
  return (
    <span className="glow" data-family={family} data-color={color}>
      {/* La misma foto, muy desenfocada: el destello sale del color del frasco */}
      {photo && <img className="glow__light" src={photo} alt="" />}
      {art}
    </span>
  )
}
