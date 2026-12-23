// Maniquí 3D mínimo, sin librerías: tubos formados por anillos, girados sobre el eje
// vertical. Alcanza para mostrar dónde atomizar y pesa casi nada.

export type Point = { x: number; y: number; z: number }
export type Zone = 'cuello' | 'nuca' | 'munecas' | 'pecho' | 'brazos'
/** Un punto de aplicación: dónde está y hacia dónde mira (para saber si se ve). */
export type Spot = Point & { zone: Zone; nx: number; nz: number }

/** Cada anillo: altura, centro (x, z) y radios. */
type Ring = [y: number, x: number, z: number, rx: number, rz: number]

const SIDES = 18

function tube(rings: Ring[]): Point[][] {
  const loops = rings.map(([y, x, z, rx, rz]) =>
    Array.from({ length: SIDES }, (_, i) => {
      const a = (i / SIDES) * Math.PI * 2
      return { x: x + Math.cos(a) * rx, y, z: z + Math.sin(a) * rz }
    }),
  )
  return loops.slice(1).flatMap((loop, r) =>
    loop.map((point, i) => {
      const next = (i + 1) % SIDES
      return [loops[r][i], loops[r][next], loop[next], point]
    }),
  )
}

// Medidas en un cuerpo de unos 190 de alto, con el centro en y = 0 (y crece hacia abajo)
const head: Ring[] = [
  [-95, 0, 0, 3, 3],
  [-91, 0, 0, 10, 10],
  [-83, 0, 0, 13, 13],
  [-74, 0, 1, 12, 12],
  [-68, 0, 2, 8, 8],
]
const neck: Ring[] = [
  [-70, 0, 0, 7, 7],
  [-57, 0, 0, 8, 7],
]
const torso: Ring[] = [
  [-58, 0, 0, 12, 8],
  [-52, 0, 0, 27, 11],
  [-40, 0, 1, 26, 14],
  [-20, 0, 0, 20, 11],
  [-2, 0, 0, 18, 11],
  [10, 0, 0, 21, 12],
  [18, 0, 0, 20, 11],
]
const limbs = [-1, 1].flatMap((side) => {
  const arm: Ring[] = [
    [-53, side * 28, 0, 4, 5],
    [-48, side * 30, 0, 7, 7],
    [-22, side * 35, 0, 5.5, 5.5],
    [6, side * 39, 2, 3.5, 3.5],
    [10, side * 40, 2, 5, 2.5],
    [20, side * 41, 2, 2, 1.5],
  ]
  const leg: Ring[] = [
    [14, side * 10, 0, 10, 10],
    [52, side * 11, 0, 6.5, 6.5],
    [88, side * 12, 0, 4, 4],
    [94, side * 12, 4, 5, 9],
  ]
  return [...tube(arm), ...tube(leg)]
})

export const BODY: Point[][] = [...tube(head), ...tube(neck), ...tube(torso), ...limbs]

export const SPOTS: Spot[] = [-1, 1].flatMap((side): Spot[] => [
  { zone: 'cuello', x: side * 7.5, y: -63, z: 2, nx: side, nz: 0.3 },
  { zone: 'munecas', x: side * 39, y: 5, z: 6, nx: side * 0.2, nz: 1 },
  { zone: 'pecho', x: side * 16, y: -38, z: 14, nx: side * 0.4, nz: 1 },
  { zone: 'brazos', x: side * 37, y: -38, z: 3, nx: side, nz: 0.2 },
])
SPOTS.push({ zone: 'nuca', x: 0, y: -63, z: -8, nx: 0, nz: -1 })

/** Gira alrededor del eje vertical. z positivo = hacia el que mira. */
export function rotate<T extends Point>(point: T, angle: number): T {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return {
    ...point,
    x: point.x * cos + point.z * sin,
    z: point.z * cos - point.x * sin,
  }
}

/** true si el punto está del lado que se ve con ese giro. */
export function isFacing(spot: Spot, angle: number): boolean {
  return rotate({ x: spot.nx, y: 0, z: spot.nz }, angle).z > 0.15
}
