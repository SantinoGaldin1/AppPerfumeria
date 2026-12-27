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
const MAX_INTENSE = 11 // solo pidiendo "Intenso"

// Se evaporan rápido: hace falta un poco más
const VOLATILE: Family[] = ['citrica', 'acuatica', 'fresca']
// Si su frasco proyecta poco, un par más; si proyecta mucho, un par menos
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

/**
 * Siempre un número impar: las zonas van de a pares y la que sobra va a la nuca, así
 * nunca queda sin atomizar (pedido del autor). Los botones suben o bajan de a dos.
 */
export function spraysFor(
  perfume: Perfume,
  climate: Climate | undefined,
  occasion: Occasion,
  presence: Presence = 'normal',
): number {
  const sprays = usual(perfume, climate, occasion)
  const shift = perfume.proyeccion ? BY_PROJECTION[perfume.proyeccion] : 0
  const odd = sprays % 2 ? sprays : sprays + 1
  const normal = Math.min(MAX, Math.max(MIN, odd + 2 * shift))
  if (presence === 'tranquila') return Math.max(MIN, normal - 2)
  if (presence === 'normal') return normal
  // En una salida se nota más la diferencia
  return Math.min(MAX_INTENSE, normal + (occasion === 'salida' ? 4 : 2))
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
  const below = total - above
  // La base también termina en impar: una va siempre a la nuca
  return { base: below % 2 ? below : below + 1, top: above }
}

// Las zonas van de a pares (un lado y el otro), en este orden. Si el total es impar, la
// que sobra va a la nuca, que está al centro. Al combinar, las dos pasan por el pecho.
const PAIRS = {
  solo: ['pecho', 'cuello', 'munecas', 'brazos', 'pecho', 'nuca'],
  base: ['pecho', 'brazos', 'pecho', 'cuello', 'munecas', 'nuca'],
  encima: ['pecho', 'cuello', 'munecas', 'brazos'],
} satisfies Record<string, Zone[]>

/** Cuántas atomizaciones van en cada zona. */
export function sprayZones(count: number, layer: keyof typeof PAIRS = 'solo') {
  const zones = new Map<Zone, number>()
  const add = (zone: Zone, n: number) => zones.set(zone, (zones.get(zone) ?? 0) + n)
  for (const zone of PAIRS[layer].slice(0, Math.floor(count / 2))) add(zone, 2)
  if (count % 2) add('nuca', 1)
  return [...zones]
}
