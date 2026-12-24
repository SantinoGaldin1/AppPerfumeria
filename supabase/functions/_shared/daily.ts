// Qué dice la notificación del día. Lógica pura, probada desde src/lib/daily.test.ts.
import { FAMILIES, INTENSITIES } from './lists.ts'
import {
  climateOf,
  feedbackPoints,
  isNight,
  rankPerfumes,
  skyOf,
  type Opinion,
} from './recommend.ts'

const FORGOTTEN_DAYS = 30
const RECENT_DAYS = 3

export type Owned = {
  agregado_en: string
  perfumes: {
    id: string
    marca: string
    nombre: string
    familias: (typeof FAMILIES)[number][]
    intensidad: (typeof INTENSITIES)[number]
  }
}

export type DailyData = {
  items: Owned[]
  uses: { perfume_id: string; fecha: string }[]
  opinions: Opinion[]
  corrections: {
    perfume_id: string
    intensidad: Owned['perfumes']['intensidad']
    familias: Owned['perfumes']['familias']
  }[]
  weather?: { temperature: number; code: number }
  /** Fecha y minuto del día en la hora del celular */
  local: { date: string; minutes: number }
}

export type Message = { title: string; body: string; url: string; useUrl?: string }

export const GENERIC: Message = {
  title: '✨ FragApp',
  body: 'Tu recomendación de perfume te está esperando 🧴',
  url: '/hoy',
}

const dayNumber = (date: string) => Math.floor(Date.parse(date.slice(0, 10)) / 86_400_000)
const markUrl = (id: string) => `/hoy?usar=${id}`

/** El que hace más de un mes que no se usa (y no es recién cargado). */
function forgotten(data: DailyData) {
  const today = dayNumber(data.local.date)
  const last = new Map<string, number>()
  for (const item of data.uses) {
    const day = dayNumber(item.fecha)
    if (day > (last.get(item.perfume_id) ?? 0)) last.set(item.perfume_id, day)
  }
  // Sin usar el Diario no se sabe qué está olvidado: no se molesta
  if (!last.size) return undefined
  return data.items
    .map((item) => ({
      item,
      since: last.get(item.perfumes.id) ?? dayNumber(item.agregado_en),
    }))
    .filter(({ since }) => today - since > FORGOTTEN_DAYS)
    .sort((a, b) => a.since - b.since)[0]?.item
}

export function dailyMessage(data: DailyData): Message | null {
  // Sin perfumes no hay nada que recomendar: no se manda nada
  if (!data.items.length) return null
  const today = dayNumber(data.local.date)

  // Los domingos, en vez de la recomendación, se rescata uno olvidado
  const isSunday = new Date(`${data.local.date}T00:00:00Z`).getUTCDay() === 0
  const old = isSunday ? forgotten(data) : undefined
  if (old) {
    return {
      title: '🕰️ Lo tenés olvidado',
      body: `Hace más de un mes que no usás ${old.perfumes.nombre}.`,
      url: '/hoy',
      useUrl: markUrl(old.perfumes.id),
    }
  }

  const sky = data.weather ? skyOf(data.weather.code) : undefined
  const context = {
    temperature: data.weather?.temperature,
    rain: sky === 'lluvia' || sky === 'tormenta',
    night: isNight(Math.floor(data.local.minutes / 60)),
    occasion: 'diario' as const,
  }
  const recent = new Set(
    data.uses
      .filter((item) => {
        const ago = today - dayNumber(item.fecha)
        return ago > 0 && ago <= RECENT_DAYS
      })
      .map((item) => item.perfume_id),
  )
  const [pick] = rankPerfumes(
    data.items,
    ({ perfumes }) => {
      const own = data.corrections.find((c) => c.perfume_id === perfumes.id)
      return {
        familias: own?.familias ?? perfumes.familias,
        intensidad: own?.intensidad ?? perfumes.intensidad,
        recentlyUsed: recent.has(perfumes.id),
        feedback: feedbackPoints(data.opinions, perfumes.id, context),
      }
    },
    context,
    today,
  )
  const { id, nombre, marca } = pick.perfumes
  const climate = climateOf(context.temperature)
  const icon = climate === 'calor' ? '☀️' : climate === 'frio' ? '❄️' : '✨'
  // Corta: el título dice cuándo y el texto, qué perfume
  return {
    title: data.weather
      ? `${icon} Hoy, ${Math.round(data.weather.temperature)}°`
      : `${icon} Para hoy`,
    body: `${nombre} · ${marca}`,
    url: '/hoy',
    useUrl: markUrl(id),
  }
}
