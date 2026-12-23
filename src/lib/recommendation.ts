// Recomendación diaria por reglas propias, sin IA. Lógica pura y testeable.
// Los valores son iniciales: se ajustan acá sin tocar la interfaz.
import { INTENSITIES, type Family, type Intensity } from './perfume.ts'

export const OCCASIONS = ['diario', 'trabajo', 'salida', 'cita', 'deporte'] as const
export type Occasion = (typeof OCCASIONS)[number]

const HOT = 24 // °C: de acá para arriba hace calor
const COLD = 15 // °C: de acá para abajo hace frío
const FRESH: Family[] = ['citrica', 'acuatica', 'fresca']
const WARM: Family[] = ['ambar', 'amaderada', 'gourmand']

/** Cuánto sube o baja la intensidad ideal y qué familias suma cada ocasión. */
const BY_OCCASION: Record<Occasion, { shift: number; families: Family[] }> = {
  diario: { shift: 0, families: [] },
  trabajo: { shift: -0.5, families: ['citrica', 'fresca', 'floral'] },
  salida: { shift: 0.25, families: ['frutal', 'especiada'] },
  cita: { shift: 0.5, families: ['ambar', 'gourmand', 'floral'] },
  deporte: { shift: -1, families: FRESH },
}

export type Context = {
  /** undefined si no hay ciudad cargada o falló el clima */
  temperature?: number
  rain: boolean
  night: boolean
  occasion: Occasion
}

export type Climate = 'calor' | 'frio' | 'templado'

export type Sky = 'despejado' | 'nublado' | 'niebla' | 'lluvia' | 'nieve' | 'tormenta'

/** Traduce el código WMO que devuelve el proveedor de clima. */
export function skyOf(code: number): Sky {
  if (code <= 1) return 'despejado'
  if (code <= 3) return 'nublado'
  if (code <= 48) return 'niebla'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'nieve'
  return code >= 95 ? 'tormenta' : 'lluvia'
}

export const isNight = (hour: number) => hour >= 19 || hour < 6

export function climateOf(temperature?: number): Climate | undefined {
  if (temperature === undefined) return undefined
  if (temperature >= HOT) return 'calor'
  return temperature <= COLD ? 'frio' : 'templado'
}

type Perfume = {
  familias: Family[]
  intensidad: Intensity
  /** Se usó hace poco (ver el Diario): conviene variar */
  recentlyUsed?: boolean
}

function score(perfume: Perfume, context: Context): number {
  const climate = climateOf(context.temperature)
  const occasion = BY_OCCASION[context.occasion]
  const has = (families: Family[]) =>
    perfume.familias.some((family) => families.includes(family))

  // Intensidad ideal: 0 liviano, 1 medio, 2 pesado
  let target = climate === 'calor' ? 0 : climate === 'frio' ? 1.5 : 1
  target += occasion.shift + (context.night ? 0.5 : 0)
  target = Math.min(2, Math.max(0, target))

  let points = -2 * Math.abs(INTENSITIES.indexOf(perfume.intensidad) - target)
  if (climate === 'calor' && has(FRESH)) points += 2
  if (climate === 'frio' && has(WARM)) points += 2
  if (context.rain && has(['amaderada', 'especiada'])) points += 1
  if (has(occasion.families)) points += 1
  if (perfume.recentlyUsed) points -= 2
  return points
}

/**
 * Ordena del más al menos recomendable. "day" rota los empates para que no salga
 * siempre el mismo perfume.
 */
export function rankPerfumes<T>(
  items: T[],
  perfumeOf: (item: T) => Perfume,
  context: Context,
  day: number,
): T[] {
  const start = items.length ? day % items.length : 0
  const rotated = [...items.slice(start), ...items.slice(0, start)]
  return rotated.sort(
    (a, b) => score(perfumeOf(b), context) - score(perfumeOf(a), context),
  )
}
