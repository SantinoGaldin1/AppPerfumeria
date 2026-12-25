import { MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { isNight } from '../lib/recommendation.ts'
import { getLocation } from '../services/profile.ts'
import { getWeather } from '../services/weather/index.ts'
import { Bell } from './Bell.tsx'
import { SkyIcon } from './SkyIcon.tsx'
import { useLoad } from './useLoad.ts'

async function loadWeather() {
  const city = await getLocation()
  if (!city) return null
  const { temperature, code } = await getWeather(city)
  return { city: city.name.split(',')[0], degrees: Math.round(temperature), code }
}

/** Título centrado: a la izquierda el clima (lleva a Hoy) y a la derecha la campanita. */
export function ScreenTitle({ title }: { title: string }) {
  const state = useLoad(loadWeather)
  const weather = state?.data

  return (
    <header className="screen-title">
      {/* Mientras carga o si falla, queda el hueco: no es esencial */}
      {state && !state.failed ? (
        <Link
          className="weather"
          to="/hoy"
          aria-label={
            weather
              ? es.weather.label(weather.degrees, weather.city)
              : es.weather.seeToday
          }
        >
          {weather ? (
            <>
              <SkyIcon code={weather.code} night={isNight(new Date().getHours())} />
              <span className="weather__city">{weather.city}</span>
              <span>{weather.degrees}°C</span>
            </>
          ) : (
            <MapPin aria-hidden="true" />
          )}
        </Link>
      ) : (
        <span />
      )}
      <h1>{title}</h1>
      <Bell />
    </header>
  )
}
