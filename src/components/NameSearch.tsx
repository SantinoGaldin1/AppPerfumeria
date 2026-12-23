import { useEffect, useState, type FormEvent } from 'react'
import { es } from '../i18n/es.ts'
import { searchCatalog, type CatalogPerfume } from '../services/collection.ts'

const t = es.nameSearch

type Props = {
  onPick: (perfume: CatalogPerfume) => void
  onAi: (query: string) => void
}

/**
 * Buscar sin foto. Mientras se escribe muestra lo que ya está en el catálogo (gratis);
 * la IA se usa solo si el usuario la pide.
 */
export function NameSearch({ onPick, onAi }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<CatalogPerfume[]>([])
  const text = query.trim()
  const ready = text.length >= 3

  useEffect(() => {
    if (!ready) return
    let active = true
    // Espera a que se deje de escribir para no consultar en cada letra
    const timer = setTimeout(() => {
      searchCatalog(text).then(
        (found) => active && setResults(found),
        () => active && setResults([]),
      )
    }, 300)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [text, ready])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (ready) onAi(text)
  }

  return (
    <form className="name-search" onSubmit={submit} role="search">
      <label>
        {t.label}
        <input
          className="input"
          type="search"
          value={query}
          maxLength={80}
          placeholder={t.placeholder}
          enterKeyHint="search"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {ready &&
        results.map((perfume) => (
          <button
            className="name-search__result"
            type="button"
            key={perfume.id}
            onClick={() => onPick(perfume)}
          >
            <span className="perfume-card__brand">{perfume.marca}</span>
            <strong>
              {perfume.nombre} {perfume.concentracion}
            </strong>
          </button>
        ))}
      {ready && (
        <button className="button-secondary" type="submit">
          {t.ai}
        </button>
      )}
      <small>
        <a
          href="https://www.scento.com/perfume-database"
          target="_blank"
          rel="noreferrer"
        >
          {t.attribution}
        </a>
      </small>
    </form>
  )
}
