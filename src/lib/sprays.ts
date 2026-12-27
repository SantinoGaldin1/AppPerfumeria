// Cuántas atomizaciones usar. Los guías suelen recomendar menos; estos valores se fijaron
// para que el perfume se sienta bien y se ajustan acá sin tocar la interfaz.
import type { Zone } from './body3d.ts'
import type { Climate, Occasion } from './recommendation.ts'
import type { Family, Intensity, Projection } from './perfume.ts'

/** "tranquila" y "presencia" los elige el usuario con los botones de Hoy. */
export type Presence = 'tranquila' | 'normal' | 'presencia'

type Perfume = {
  intensidad: Intensity
  familias: Family[]
  concentracion: string
  /** Lo que la persona anotó de su frasco */
  proyeccion?: Projection | null
}

const MIN = 5
const MAX = 9
const MAX_NIGHT_OUT = 12 // solo en una salida en la que se pide presencia

// Se evaporan rápido: hace falta un poco más
const VOLATILE: Family[] = ['citrica', 'acuatica', 'fresca']
// Si su frasco proyecta poco, una más; si proyecta mucho, una menos
const BY_PROJECTION: Record<Projection, number> = { suave: 1, moderada: 0, fuerte: -1 }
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
  // El body splash es el más suave de todos
  if (perfume.concentracion === 'Body Splash') sprays += 1
  // Con frío proyecta menos; con calor, un pesado satura y un liviano se va antes
  if (climate === 'frio') sprays += 0.5
  if (climate === 'calor') sprays += perfume.intensidad === 'pesado' ? -1 : 0.5
  return Math.min(MAX - 1, Math.max(MIN + 1, Math.round(sprays)))
}

export function spraysFor(
  perfume: Perfume,
  climate: Climate | undefined,
  occasion: Occasion,
  presence: Presence = 'normal',
): number {
  const max = occasion === 'salida' && presence === 'presencia' ? MAX_NIGHT_OUT : MAX
  const shift = perfume.proyeccion ? BY_PROJECTION[perfume.proyeccion] : 0
  const sprays = byPresence(perfume, climate, occasion, presence) + shift
  return Math.min(max, Math.max(MIN, sprays))
}

/**
 * "presencia" recorre parte del camino hasta el máximo y "tranquila" hasta el mínimo.
 * Cuánto depende del clima y del perfume, y siempre cambia al menos una.
 */
function byPresence(
  perfume: Perfume,
  climate: Climate | undefined,
  occasion: Occasion,
  presence: Presence,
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

const MAX_LAYERING = 12

/**
 * Al combinar van más que con uno solo (pedido del autor): el promedio de los dos más
 * tres. La base se lleva alrededor del 60 %.
 */
export function layeringSprays(
  base: Perfume,
  top: Perfume,
  climate: Climate | undefined,
  occasion: Occasion,
  presence: Presence = 'normal',
) {
  const average =
    (spraysFor(base, climate, occasion, presence) +
      spraysFor(top, climate, occasion, presence)) /
    2
  const total = Math.min(MAX_LAYERING, Math.round(average) + 3)
  const above = Math.round(total * 0.4)
  return { base: total - above, top: above }
}

// En qué orden se van ocupando las zonas: cada atomización suma la siguiente de la lista.
// Al combinar, las dos listas pasan por el pecho (y la nuca): ahí se mezclan.
const ORDER = {
  solo: [
    'pecho',
    'cuello',
    'cuello',
    'nuca',
    'pecho',
    'munecas',
    'munecas',
    'brazos',
    'brazos',
    'pecho',
    'nuca',
    'brazos',
  ],
  base: ['pecho', 'pecho', 'nuca', 'brazos', 'brazos', 'pecho', 'nuca', 'cuello'],
  encima: ['pecho', 'cuello', 'cuello', 'munecas', 'munecas', 'nuca'],
} satisfies Record<string, Zone[]>

/** Cuántas atomizaciones van en cada zona. */
export function sprayZones(count: number, layer: keyof typeof ORDER = 'solo') {
  const zones = new Map<Zone, number>()
  for (const zone of ORDER[layer].slice(0, count)) {
    zones.set(zone, (zones.get(zone) ?? 0) + 1)
  }
  return [...zones]
}
