import { useState } from 'react'
import { Link } from 'react-router'
import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { PerfumeCard } from '../components/PerfumeCard.tsx'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { normalize } from '../lib/perfume.ts'
import { listCollection } from '../services/collection.ts'

const t = es.collection

/** Mi colección: grilla con búsqueda por marca o nombre. */
export function CollectionPage() {
  const state = useLoad(listCollection)
  const [query, setQuery] = useState('')

  const items = state?.data
  const visible = items?.filter(({ perfumes }) =>
    normalize(`${perfumes.marca} ${perfumes.nombre}`).includes(normalize(query)),
  )

  return (
    <main className="screen">
      <ScreenTitle title={t.title} />
      {!state && <p role="status">{es.auth.loading}</p>}
      {state?.failed && <p role="alert">{es.perfume.errors.load}</p>}

      {items?.length === 0 && (
        <div className="empty">
          <BottleIllustration />
          <h2>{t.emptyTitle}</h2>
          <p>{t.emptyText}</p>
          <Link className="button-primary" to="/agregar">
            {t.addFirst}
          </Link>
        </div>
      )}

      {!!items?.length && (
        <>
          <input
            className="input"
            type="search"
            aria-label={t.search}
            placeholder={t.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {visible?.length === 0 && <p>{t.noResults}</p>}
          <ul className="grid">
            {visible?.map((item) => (
              <li key={item.id}>
                <PerfumeCard item={item} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
