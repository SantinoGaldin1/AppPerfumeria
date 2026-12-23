const DISTANCE = 0.3 // parte del ancho que alcanza para cambiar de pantalla
const FLICK = 0.3 // px por milisegundo: un golpe rápido cambia aunque sea corto

/**
 * A qué pantalla queda al soltar, tras arrastrar "dx" píxeles en "ms" milisegundos
 * (negativo = hacia la izquierda, o sea la siguiente).
 */
export function swipeIndex(
  index: number,
  dx: number,
  ms: number,
  width: number,
  count: number,
): number {
  const flick = Math.abs(dx) > 20 && Math.abs(dx) / ms > FLICK
  if (!flick && Math.abs(dx) < width * DISTANCE) return index
  return Math.min(count - 1, Math.max(0, index + (dx < 0 ? 1 : -1)))
}
