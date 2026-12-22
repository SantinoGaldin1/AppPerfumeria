// Cálculo del tamaño de una foto reducida. Lógica pura, testeable.

/** Achica para que el lado más largo mida como máximo "max", sin deformar ni agrandar. */
export function fitSize(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

/**
 * Zona de la foto donde está el frasco, con un margen para no cortarlo.
 * La caja viene de la IA como [ymin, xmin, ymax, xmax] de 0 a 1000. Si no sirve
 * (vacía, al revés o demasiado chica), se usa la foto entera.
 */
export function cropBox(box: number[], width: number, height: number, margin = 0.08) {
  const full = { x: 0, y: 0, width, height }
  if (box.length !== 4 || box.some((n) => n < 0 || n > 1000)) return full
  const [top, left, bottom, right] = box.map((n) => n / 1000)
  if (bottom - top < 0.1 || right - left < 0.05) return full

  const padY = (bottom - top) * margin
  const padX = (right - left) * margin
  const x = Math.round(Math.max(0, left - padX) * width)
  const y = Math.round(Math.max(0, top - padY) * height)
  return {
    x,
    y,
    width: Math.round(Math.min(1, right + padX) * width) - x,
    height: Math.round(Math.min(1, bottom + padY) * height) - y,
  }
}

export const DIRECTIONS = ['arriba', 'derecha', 'abajo', 'izquierda'] as const

/**
 * Grados a girar (sentido horario) para que quede arriba lo que en la foto apunta
 * hacia "direction". La IA solo dice hacia dónde apunta: la cuenta la hacemos acá.
 */
export function degreesToUpright(direction: (typeof DIRECTIONS)[number]) {
  return { arriba: 0, derecha: 270, abajo: 180, izquierda: 90 }[direction]
}
