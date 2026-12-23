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

export type Crop = { x: number; y: number; width: number; height: number }
/** Qué esquina se arrastra: arriba/abajo (n/s) e izquierda/derecha (w/e). */
export type Corner = 'nw' | 'ne' | 'sw' | 'se'

/**
 * Mueve una esquina del marco de recorte dentro de un cuadrado de lado "side". La esquina
 * opuesta queda quieta y el marco no se hace más chico que "min".
 */
export function resizeCrop(
  crop: Crop,
  corner: Corner,
  dx: number,
  dy: number,
  side: number,
  min: number,
): Crop {
  const clamp = (value: number, low: number, high: number) =>
    Math.min(high, Math.max(low, value))
  let left = crop.x
  let top = crop.y
  let right = crop.x + crop.width
  let bottom = crop.y + crop.height
  if (corner.includes('w')) left = clamp(left + dx, 0, right - min)
  else right = clamp(right + dx, left + min, side)
  if (corner.startsWith('n')) top = clamp(top + dy, 0, bottom - min)
  else bottom = clamp(bottom + dy, top + min, side)
  return { x: left, y: top, width: right - left, height: bottom - top }
}

/** Zona central de la foto con la proporción pedida: lo mismo que se ve en el visor. */
export function centerCrop(width: number, height: number, ratio: number) {
  const w = Math.round(Math.min(width, height * ratio))
  const h = Math.round(Math.min(height, width / ratio))
  return {
    x: Math.round((width - w) / 2),
    y: Math.round((height - h) / 2),
    width: w,
    height: h,
  }
}

/** true si la imagen (píxeles RGBA) es tan oscura que conviene avisar. */
export function isTooDark(pixels: ArrayLike<number>, min = 60) {
  let total = 0
  for (let i = 0; i < pixels.length; i += 4) {
    // El ojo ve el verde más claro que el rojo y el azul
    total += 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]
  }
  return total / (pixels.length / 4) < min
}

/** Caja que encierra lo que no quedó transparente (píxeles RGBA), o null si no quedó nada. */
export function alphaBounds(pixels: ArrayLike<number>, width: number, height: number) {
  let left = width
  let top = height
  let right = -1
  let bottom = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] < 128) continue
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = y
    }
  }
  if (right < 0) return null
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 }
}

/**
 * Pasa un toque en el lienzo cuadrado de lado "side" (con la foto entera y centrada) a
 * coordenadas de la foto, de 0 a 1.
 */
export function toImagePoint(
  x: number,
  y: number,
  side: number,
  width: number,
  height: number,
) {
  const scale = side / Math.max(width, height)
  const unit = (value: number, size: number) =>
    Math.min(1, Math.max(0, (value - (side - size * scale) / 2) / (size * scale)))
  return { x: unit(x, width), y: unit(y, height) }
}
