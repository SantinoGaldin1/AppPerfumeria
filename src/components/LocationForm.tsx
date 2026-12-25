import { MapPin } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { es } from '../i18n/es.ts'
import { getLocation, saveLocation } from '../services/profile.ts'
import { searchCities, type City } from '../services/weather/index.ts'
import { useLoad } from './useLoad.ts'

const t = es.weather

/** Elegir la ciudad para el clima. */
export function LocationForm() {
  const state = useLoad(getLocation)
  const [chosen, setChosen] = useState<City>()
  const [cities, setCities] = useState<City[]>()
  const [error, setError] = useState('')
  const current = chosen ?? state?.data

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = String(new FormData(event.currentTarget).get('city')).trim()
    if (query.length < 2) return
    setError('')
    try {
      setCities(await searchCities(query))
    } catch {
      setError(t.error)
    }
  }

  async function choose(city: City) {
    setError('')
    try {
      await saveLocation(city)
      setChosen(city)
      setCities(undefined)
    } catch {
      setError(t.error)
    }
  }

  return (
    <section className="card location">
      <h2>{t.title}</h2>
      {state && (
        <p role="status" className="location__current">
          <MapPin aria-hidden="true" />
          {current ? current.name : t.none}
        </p>
      )}
      <form onSubmit={search}>
        <input
          className="input"
          name="city"
          aria-label={t.search}
          placeholder={t.search}
          maxLength={80}
        />
        <button className="button-secondary" type="submit">
          {t.searchButton}
        </button>
      </form>
      {cities?.length === 0 && <p>{t.noResults}</p>}
      {cities?.map((city) => (
        <button
          className="location__option"
          type="button"
          key={`${city.latitude},${city.longitude}`}
          onClick={() => choose(city)}
        >
          {city.name}
        </button>
      ))}
      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}
      <small>
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          {t.attribution}
        </a>
      </small>
    </section>
  )
}
