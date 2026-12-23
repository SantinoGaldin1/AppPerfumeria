import { MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { getLocation } from '../services/profile.ts'
import { getWeather } from '../services/weather/index.ts'
import { useLoad } from './useLoad.ts'

async function loadWeather() {
  const city = await getLocation()
  if (!city) return null
  const { temperature } = await getWeather(city)
  return { city: city.name, degrees: Math.round(temperature) }
}

/** Título centrado, con el clima en un círculo al costado. Tocarlo lleva a Perfil. */
export function ScreenTitle({ title }: { title: string }) {
  const state = useLoad(loadWeather)
  const weather = state?.data

  return (
    <header className="screen-title">
      <h1>{title}</h1>
      {/* Mientras carga o si falla, no se muestra nada: no es esencial */}
      {state && !state.failed && (
        <Link
          className="weather"
          to="/perfil"
          aria-label={
            weather
              ? es.weather.label(weather.degrees, weather.city)
              : es.weather.addLocation
          }
        >
          {weather ? `${weather.degrees}°C` : <MapPin aria-hidden="true" />}
        </Link>
      )}
    </header>
  )
}
