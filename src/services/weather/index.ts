// Clima con Open-Meteo (gratis, sin clave, uso no comercial, pide atribución).
// Las pantallas usan estas funciones y no saben qué proveedor hay detrás.
import { z } from 'zod'

export type City = { name: string; latitude: number; longitude: number }

const citiesSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string(),
        admin1: z.string().optional(),
        country: z.string().optional(),
        latitude: z.number(),
        longitude: z.number(),
      }),
    )
    .default([]),
})
const forecastSchema = z.object({
  current: z.object({ temperature_2m: z.number(), weather_code: z.number() }),
  hourly: z.object({ temperature_2m: z.array(z.number()).min(24) }),
  daily: z.object({
    temperature_2m_min: z.array(z.number()).min(1),
    temperature_2m_max: z.array(z.number()).min(1),
  }),
})
const weatherSchema = z.object({
  temperature: z.number(),
  code: z.number(), // código WMO del estado del cielo
  min: z.number(),
  max: z.number(),
  evening: z.number(), // a las 21, para recomendar la noche desde temprano
})
export type Weather = z.infer<typeof weatherSchema>

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`Open-Meteo ${response.status}`)
  return response.json()
}

export async function searchCities(query: string): Promise<City[]> {
  const params = new URLSearchParams({ name: query, count: '5', language: 'es' })
  const data = await getJson(`https://geocoding-api.open-meteo.com/v1/search?${params}`)
  return citiesSchema.parse(data).results.map((city) => ({
    // "Córdoba, Córdoba, Argentina": para distinguir ciudades con el mismo nombre
    name: [city.name, city.admin1, city.country].filter(Boolean).join(', '),
    latitude: city.latitude,
    longitude: city.longitude,
  }))
}

/** Clima actual en °C. Se guarda por ciudad y hora para no repetir pedidos. */
export async function getWeather(city: City): Promise<Weather> {
  const hour = new Date().toISOString().slice(0, 13)
  const key = `clima:${city.latitude},${city.longitude}`
  const [savedHour, saved] = (localStorage.getItem(key) ?? '').split('|')
  if (savedHour === hour) {
    const cached = weatherSchema.safeParse(JSON.parse(saved || 'null'))
    if (cached.success) return cached.data
  }

  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'temperature_2m,weather_code',
    hourly: 'temperature_2m',
    daily: 'temperature_2m_min,temperature_2m_max',
    timezone: 'auto',
    forecast_days: '1',
  })
  const data = await getJson(`https://api.open-meteo.com/v1/forecast?${params}`)
  const { current, hourly, daily } = forecastSchema.parse(data)
  const weather = {
    temperature: current.temperature_2m,
    code: current.weather_code,
    min: daily.temperature_2m_min[0]!,
    max: daily.temperature_2m_max[0]!,
    evening: hourly.temperature_2m[21]!,
  }
  localStorage.setItem(key, `${hour}|${JSON.stringify(weather)}`)
  return weather
}
