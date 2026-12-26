import { useId } from 'react'
import { BOTTLE_SHAPES, type BottleShape } from '../lib/perfume.ts'

type Shape = {
  body: string
  cap: { x: number; y: number; width: number; height: number; rx: number }
  /** Altura de la etiqueta */
  label: number
}
const cap = (x: number, y: number, width: number, height: number, rx: number) => ({
  x,
  y,
  width,
  height,
  rx,
})

// Cuerpo, tapa y etiqueta de cada dibujo. El cuello va de y=30 a 44: todo cuerpo
// empieza por ahí
const SHAPES: Record<BottleShape, Shape> = {
  rectangular: {
    body: 'M22 44h56a8 8 0 0 1 8 8v72a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10V52a8 8 0 0 1 8-8z',
    cap: cap(34, 8, 32, 26, 4),
    label: 82,
  },
  conico_curvo: {
    body: 'M40 42h20c18 6 28 18 28 40v40c0 8-5 12-12 12H24c-7 0-12-4-12-12V82c0-22 10-34 28-40z',
    cap: cap(38, 10, 24, 22, 10),
    label: 90,
  },
  redondo: {
    body: 'M50 40c24 0 42 20 42 47s-18 47-42 47S8 114 8 87s18-47 42-47z',
    cap: cap(36, 12, 28, 20, 6),
    label: 87,
  },
  torre: {
    body: 'M32 40h36a6 6 0 0 1 6 6v82a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V46a6 6 0 0 1 6-6z',
    cap: cap(30, 6, 40, 24, 3),
    label: 80,
  },
  cilindro: {
    body: 'M28 50c0-6 10-8 22-8s22 2 22 8v78c0 4-10 6-22 6s-22-2-22-6z',
    cap: cap(31, 6, 38, 26, 5),
    label: 82,
  },
  body_splash: {
    body: 'M42 40h16c0 10 12 16 12 30v56a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8V70c0-14 12-20 12-30z',
    cap: cap(39, 10, 22, 22, 4),
    label: 88,
  },
  cuadrado: {
    body: 'M16 44h68v82a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z',
    cap: cap(36, 10, 28, 24, 2),
    label: 78,
  },
  ancho_bajo: {
    body: 'M16 44h68a10 10 0 0 1 10 10v48a12 12 0 0 1-12 12H18a12 12 0 0 1-12-12V54a10 10 0 0 1 10-10z',
    cap: cap(32, 14, 36, 18, 4),
    label: 72,
  },
  ovalado: {
    body: 'M50 40c20 0 32 22 32 47s-12 47-32 47-32-22-32-47 12-47 32-47z',
    cap: cap(39, 10, 22, 22, 11),
    label: 82,
  },
  corazon: {
    body: 'M50 46c8-10 42-8 42 24 0 30-28 50-42 64C36 120 8 100 8 70c0-32 34-34 42-24z',
    cap: cap(40, 12, 20, 20, 10),
    label: 70,
  },
  hexagonal: {
    body: 'M32 42h36l22 46-22 46H32L10 88z',
    cap: cap(36, 12, 28, 20, 3),
    label: 76,
  },
  diamante: {
    body: 'M36 42h28l26 30-40 62L10 72z',
    cap: cap(38, 10, 24, 22, 8),
    label: 66,
  },
  petaca: {
    body: 'M30 42h40c10 0 16 8 16 20v48c0 14-16 24-36 24s-36-10-36-24V62c0-12 6-20 16-20z',
    cap: cap(34, 14, 32, 18, 8),
    label: 78,
  },
  trapecio: {
    body: 'M32 42h36l18 86a5 5 0 0 1-5 6H19a5 5 0 0 1-5-6z',
    cap: cap(37, 8, 26, 24, 3),
    label: 90,
  },
  trapecio_invertido: {
    body: 'M14 44h72l-14 84a7 7 0 0 1-7 6H35a7 7 0 0 1-7-6z',
    cap: cap(34, 10, 32, 24, 4),
    label: 76,
  },
  campana: {
    body: 'M50 40c20 0 28 16 28 40 0 24 4 36 14 46v8H8v-8c10-10 14-22 14-46 0-24 8-40 28-40z',
    cap: cap(40, 12, 20, 20, 5),
    label: 92,
  },
  botella_cuello: {
    body: 'M43 40h14v24c0 8 15 14 15 28v36a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V92c0-14 15-20 15-28z',
    cap: cap(41, 8, 18, 24, 2),
    label: 96,
  },
  manzana: {
    body: 'M50 46c8-8 40-10 40 30 0 34-20 58-32 58-4 0-4-3-8-3s-4 3-8 3c-12 0-32-24-32-58 0-40 32-38 40-30z',
    cap: cap(42, 14, 16, 18, 3),
    label: 78,
  },
  estrella: {
    body: 'M50 40l13 30 31 3-23 22 7 33-28-17-28 17 7-33L6 73l31-3z',
    cap: cap(41, 14, 18, 18, 9),
    label: 76,
  },
  curvas: {
    body: 'M36 42h28c12 12 14 24 4 38-6 10 14 18 14 36 0 12-8 18-18 18H36c-10 0-18-6-18-18 0-18 20-26 14-36-10-14-8-26 4-38z',
    cap: cap(39, 12, 22, 20, 7),
    label: 96,
  },
  arco: {
    body: 'M50 40c22 0 36 16 36 38v50a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V78c0-22 14-38 36-38z',
    cap: cap(35, 14, 30, 18, 9),
    label: 84,
  },
  gota: {
    body: 'M44 40h12c2 24 30 44 30 66 0 18-16 28-36 28s-36-10-36-28c0-22 28-42 30-66z',
    cap: cap(39, 10, 22, 22, 11),
    label: 94,
  },
  reloj_arena: {
    body: 'M20 44h60c0 24-18 32-18 45s18 21 18 45H20c0-24 18-32 18-45S20 68 20 44z',
    cap: cap(33, 10, 34, 22, 4),
    label: 104,
  },
  facetado: {
    body: 'M28 42h44l14 16v60l-14 16H28l-14-16V58z',
    cap: cap(34, 8, 32, 26, 2),
    label: 78,
  },
}

/**
 * Frasco ilustrado (dibujo propio, no es el real). Sin una forma elegida, sale del nombre
 * entre las cuatro primeras, así cada perfume se ve siempre igual. El líquido toma el
 * color elegido o el de su familia.
 */
export function BottleArt({ seed, shape: chosen }: { seed: string; shape?: string }) {
  const id = useId()
  const hash = [...seed].reduce((sum, letter) => sum + letter.charCodeAt(0), 0)
  const shape =
    SHAPES[chosen as BottleShape] ?? SHAPES[BOTTLE_SHAPES[hash % 4] as BottleShape]

  return (
    <svg className="bottle bottle-art" viewBox="0 0 100 140" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={shape.body} />
        </clipPath>
        <linearGradient id={`${id}-liquid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
      </defs>
      {/* Vidrio, líquido y un brillo al costado */}
      <path className="bottle-art__glass" d={shape.body} />
      <g clipPath={`url(#${id}-clip)`}>
        <rect y="62" width="100" height="78" fill={`url(#${id}-liquid)`} />
        <rect className="bottle-art__shine" x="22" y="30" width="9" height="110" />
      </g>
      <path className="bottle-art__edge" d={shape.body} />
      <rect className="bottle-art__neck" x="43" y="30" width="14" height="14" />
      <rect className="bottle-art__cap" {...shape.cap} />
      <rect
        className="bottle-art__label"
        x="34"
        y={shape.label}
        width="32"
        height="24"
        rx="2"
      />
      <text className="bottle-art__letter" x="50" y={shape.label + 17}>
        {seed.charAt(0).toUpperCase()}
      </text>
    </svg>
  )
}
