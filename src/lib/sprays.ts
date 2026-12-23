// Cuántas atomizaciones usar. Los guías suelen recomendar menos; estos valores se fijaron
// para que el perfume se sienta bien y se ajustan acá sin tocar la interfaz.
import type { Climate, Occasion } from './recommendation.ts'
import type { Family, Intensity } from './perfume.ts'

/** "tranquila" y "presencia" los elige el usuario con los botones de Hoy. */
export type Presence = 'tranquila' | 'normal' | 'presencia'

type Perfume = { intensidad: Intensity; familias: Family[]; concentracion: string }

const MIN = 5
const MAX = 9
const MAX_NIGHT_OUT = 12 // solo en una salida en la que se pide presencia

// Se evaporan rápido: hace falta un poco más
const VOLATILE: Family[] = ['citrica', 'acuatica', 'fresca']
const BY_INTENSITY: Record<Intensity, number> = { liviano: 1, medio: 0, pesado: -0.5 }
const BY_OCCASION: Record<Occasion, number> = {
  diario: 0,
  trabajo: -1, // lugar cerrado y compartido
  salida: 1, // afuera y con ruido: tiene que llegar
  cita: 0, // de cerca no hace falta más
  deporte: -1, // el calor del cuerpo lo proyecta solo
}

/** La cantidad sin pedir nada especial: deja lugar para subir y para bajar. */
function usual(perfume: Perfume, climate: Climate | undefined, occasion: Occasion) {
  let sprays = 7 + BY_INTENSITY[perfume.intensidad] + BY_OCCASION[occasion]
  if (perfume.familias.some((family) => VOLATILE.includes(family))) sprays += 0.5
  if (perfume.concentracion === 'Parfum') sprays -= 0.75
  if (/Toilette|Cologne/.test(perfume.concentracion)) sprays += 0.5
  // Con frío proyecta menos; con calor, un pesado satura y un liviano se va antes
  if (climate === 'frio') sprays += 0.5
  if (climate === 'calor') sprays += perfume.intensidad === 'pesado' ? -1 : 0.5
  return Math.min(MAX - 1, Math.max(MIN + 1, Math.round(sprays)))
}

/**
 * "presencia" recorre parte del camino hasta el máximo y "tranquila" hasta el mínimo.
 * Cuánto depende del clima y del perfume, y siempre cambia al menos una.
 */
export function spraysFor(
  perfume: Perfume,
  climate: Climate | undefined,
  occasion: Occasion,
  presence: Presence = 'normal',
): number {
  const normal = usual(perfume, climate, occasion)
  if (presence === 'normal') return normal

  if (presence === 'presencia') {
    const max = occasion === 'salida' ? MAX_NIGHT_OUT : MAX
    const share =
      climate === 'frio'
        ? 0.9
        : climate === 'calor' && perfume.intensidad === 'pesado'
          ? 0.4
          : 0.7
    return normal + Math.max(1, Math.round((max - normal) * share))
  }

  const share = climate === 'calor' ? 1 : climate === 'frio' ? 0.5 : 0.7
  return normal - Math.max(1, Math.round((normal - MIN) * share))
}

/**
 * Al combinar, el total es el promedio de los dos y se reparte dos a uno: la base
 * manda y el de arriba acompaña.
 */
export function layeringSprays(
  base: Perfume,
  top: Perfume,
  climate: Climate | undefined,
  occasion: Occasion,
  presence: Presence = 'normal',
) {
  const total = Math.round(
    (spraysFor(base, climate, occasion, presence) +
      spraysFor(top, climate, occasion, presence)) /
      2,
  )
  const heavy = Math.round((total * 2) / 3)
  return { base: heavy, top: total - heavy }
}
