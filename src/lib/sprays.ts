// Cuántas atomizaciones conviene usar. Valores iniciales, ajustables sin tocar la interfaz.
import type { Climate, Occasion } from './recommendation.ts'
import type { Intensity } from './perfume.ts'

// Cuanto más pesado, menos hace falta
const BASE: Record<Intensity, number> = { liviano: 4, medio: 3, pesado: 2 }
// Lugares cerrados o cerca de otras personas: menos. Salir de noche: un poco más
const BY_OCCASION: Record<Occasion, number> = {
  diario: 0,
  trabajo: -1,
  salida: 1,
  cita: 0,
  deporte: -1,
}

/** Para usar un perfume solo. Con calor se proyecta más; con frío, menos. */
export function spraysFor(
  intensity: Intensity,
  climate: Climate | undefined,
  occasion: Occasion,
): number {
  const weather = climate === 'calor' ? -1 : climate === 'frio' ? 1 : 0
  return Math.max(1, BASE[intensity] + weather + BY_OCCASION[occasion])
}

/** Al combinar, cada uno va con menos que solo, y el de arriba con menos todavía. */
export function layeringSprays(
  base: Intensity,
  top: Intensity,
  climate: Climate | undefined,
  occasion: Occasion,
) {
  return {
    base: Math.max(1, spraysFor(base, climate, occasion) - 1),
    top: Math.max(1, spraysFor(top, climate, occasion) - 2),
  }
}
