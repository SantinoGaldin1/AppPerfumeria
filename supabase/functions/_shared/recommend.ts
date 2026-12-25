// Recomendación diaria por reglas propias, sin IA. Lógica pura y testeable.
// Está acá para que la use también la función que manda las notificaciones; la app la
// importa desde src/lib/recommendation.ts.
// Los valores son iniciales: se ajustan acá sin tocar la interfaz.
import { FAMILIES, INTENSITIES } from './lists.ts'

type Family = (typeof FAMILIES)[number]
type Intensity = (typeof INTENSITIES)[number]

export const OCCASIONS = ['diario', 'trabajo', 'salida', 'cita', 'deporte'] as const
export type Occasion = (typeof OCCASIONS)[number]

const HOT = 24 // °C: de acá para arriba hace calor
const COLD = 15 // °C: de acá para abajo hace frío
const FRESH: Family[] = ['citrica', 'acuatica', 'fresca']
const WARM: Family[] = ['ambar', 'amaderada', 'gourmand']

/**
 * Qué pide cada ocasión: cuánto sube o baja la intensidad ideal, qué familias le quedan
 * bien y cuáles no. Así un mismo perfume no gana en todas.
 */
const BY_OCCASION: Record<Occasion, { shift: number; good: Family[]; bad: Family[] }> = {
  diario: {
    shift: 0,
    good: ['amaderada', 'floral', 'fresca', 'citrica', 'frutal'],
    bad: [],
  },
  trabajo: {
    shift: -0.5,
    good: ['citrica', 'fresca', 'acuatica', 'floral'],
    bad: ['gourmand', 'ambar', 'especiada'],
  },
  salida: {
    shift: 0.75,
    good: ['gourmand', 'ambar', 'frutal'],
    bad: ['acuatica', 'fresca'],
  },
  cita: { shift: 0.5, good: ['ambar', 'gourmand', 'floral'], bad: ['acuatica'] },
  deporte: {
    shift: -1,
    good: FRESH,
    bad: ['gourmand', 'ambar', 'especiada', 'amaderada'],
  },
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
  /** Puntos que suman o restan las opiniones de la persona (ver feedbackPoints) */
  feedback?: number
}

/** Intensidad ideal para el momento: 0 liviano, 1 medio, 2 pesado. */
function idealIntensity(context: Context): number {
  const climate = climateOf(context.temperature)
  let target = climate === 'calor' ? 0 : climate === 'frio' ? 1.5 : 1
  target += BY_OCCASION[context.occasion].shift + (context.night ? 0.5 : 0)
  return Math.min(2, Math.max(0, target))
}

const has = (perfume: Perfume, families: Family[]) =>
  perfume.familias.some((family) => families.includes(family))

/** ¿Acompaña bien la ocasión? Si ni el primero lo hace, la app lo avisa. */
export function suits(perfume: Perfume, context: Context): boolean {
  const distance = Math.abs(
    INTENSITIES.indexOf(perfume.intensidad) - idealIntensity(context),
  )
  const { good, bad } = BY_OCCASION[context.occasion]
  // Una familia que no va solo se perdona si además tiene una que sí
  return distance <= 1 && (has(perfume, good) || !has(perfume, bad))
}

function score(perfume: Perfume, context: Context): number {
  const climate = climateOf(context.temperature)
  const { good, bad } = BY_OCCASION[context.occasion]

  let points =
    -1.5 * Math.abs(INTENSITIES.indexOf(perfume.intensidad) - idealIntensity(context))
  if (has(perfume, good)) points += 2
  if (has(perfume, bad)) points -= 2
  if (climate === 'calor' && has(perfume, FRESH)) points += 2.5
  if (climate === 'frio' && has(perfume, WARM)) points += 2.5
  if (context.rain && has(perfume, ['amaderada', 'especiada'])) points += 0.5
  if (perfume.recentlyUsed) points -= 1.5
  return points + (perfume.feedback ?? 0)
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

/** Un "me gustó" o "no era para hoy", con la situación en que se dijo. */
export type Opinion = {
  perfume_id: string
  ocasion: string
  clima: string
  gusta: boolean
}

/** Con qué nombre se guarda una opinión: el día a día de noche va aparte. */
export const opinionKey = (context: Context) =>
  context.occasion === 'diario' && context.night ? 'noche' : context.occasion

/**
 * Cuánto cambia un perfume según lo que la persona opinó en una situación igual: la misma
 * ocasión y el mismo clima. Lo que no gustó pesa el doble que lo que gustó.
 */
export function feedbackPoints(
  opinions: Opinion[],
  perfumeId: string,
  context: Context,
): number {
  const climate = climateOf(context.temperature) ?? 'sin_dato'
  return opinions
    .filter(
      (o) =>
        o.perfume_id === perfumeId &&
        o.ocasion === opinionKey(context) &&
        o.clima === climate,
    )
    .reduce((sum, o) => sum + (o.gusta ? 1.5 : -3), 0)
}
