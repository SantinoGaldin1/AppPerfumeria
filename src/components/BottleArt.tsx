import { useId } from 'react'

// Cuatro formas de frasco: cuerpo, tapa y altura del líquido y de la etiqueta
const SHAPES = [
  {
    body: 'M22 44h56a8 8 0 0 1 8 8v72a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10V52a8 8 0 0 1 8-8z',
    cap: { x: 34, y: 8, width: 32, height: 26, rx: 4 },
    label: 82,
  },
  {
    body: 'M40 42h20c18 6 28 18 28 40v40c0 8-5 12-12 12H24c-7 0-12-4-12-12V82c0-22 10-34 28-40z',
    cap: { x: 38, y: 10, width: 24, height: 22, rx: 10 },
    label: 90,
  },
  {
    body: 'M50 40c24 0 42 20 42 47s-18 47-42 47S8 114 8 87s18-47 42-47z',
    cap: { x: 36, y: 12, width: 28, height: 20, rx: 6 },
    label: 87,
  },
  {
    body: 'M32 40h36a6 6 0 0 1 6 6v82a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V46a6 6 0 0 1 6-6z',
    cap: { x: 30, y: 6, width: 40, height: 24, rx: 3 },
    label: 80,
  },
]

/**
 * Frasco ilustrado (dibujo propio, no es el real). La forma sale del nombre, así cada
 * perfume se ve siempre igual, y el líquido toma el color de su familia.
 */
export function BottleArt({ seed }: { seed: string }) {
  const id = useId()
  const hash = [...seed].reduce((sum, letter) => sum + letter.charCodeAt(0), 0)
  const shape = SHAPES[hash % SHAPES.length]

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
