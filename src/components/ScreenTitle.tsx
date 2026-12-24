import { MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { getLocation } from '../services/profile.ts'
import { getWeather } from '../services/weather/index.ts'
import { Bell } from './Bell.tsx'
import { useLoad } from './useLoad.ts'

async function loadWeather() {
  const city = await getLocation()
  if (!city) return null
  const { temperature } = await getWeather(city)
  return { city: city.name, degrees: Math.round(temperature) }
}

/** Título centrado: a la izquierda el clima (lleva a Hoy) y a la derecha la campanita. */
export function ScreenTitle({ title }: { title: string }) {
  const state = useLoad(loadWeather)
  const weather = state?.data

  return (
    <header className="screen-title">
      <h1>{title}</h1>
      <Bell />
      {/* Mientras carga o si falla, no se muestra nada: no es esencial */}
      {state && !state.failed && (
        <Link
          className="weather"
          to="/hoy"
          aria-label={
            weather
              ? es.weather.label(weather.degrees, weather.city)
              : es.weather.seeToday
          }
        >
          {weather ? `${weather.degrees}°C` : <MapPin aria-hidden="true" />}
        </Link>
      )}
    </header>
  )
}
