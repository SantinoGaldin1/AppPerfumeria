// Cálculo del tamaño de una foto reducida. Lógica pura, testeable.

/** Achica para que el lado más largo mida como máximo "max", sin deformar ni agrandar. */
export function fitSize(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}
