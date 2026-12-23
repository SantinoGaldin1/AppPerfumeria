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
const currentSchema = z.object({ current: z.object({ temperature_2m: z.number() }) })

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

/** Temperatura actual en °C. Se guarda por ciudad y hora para no repetir pedidos. */
export async function getTemperature(city: City): Promise<number> {
  const hour = new Date().toISOString().slice(0, 13)
  const key = `clima:${city.latitude},${city.longitude}`
  const [savedHour, saved] = (localStorage.getItem(key) ?? '').split('|')
  if (savedHour === hour) return Number(saved)

  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'temperature_2m',
  })
  const data = await getJson(`https://api.open-meteo.com/v1/forecast?${params}`)
  const temperature = currentSchema.parse(data).current.temperature_2m
  localStorage.setItem(key, `${hour}|${temperature}`)
  return temperature
}
