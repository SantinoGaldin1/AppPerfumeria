import { Droplet, Search } from 'lucide-react'
import { useState } from 'react'
import { CollectionFilter, type Extra } from '../components/CollectionFilter.tsx'
import { DemoChip } from '../components/DemoChip.tsx'
import { EmptyCollection } from '../components/EmptyCollection.tsx'
import { PerfumeCard } from '../components/PerfumeCard.tsx'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { FAMILIES, INTENSITIES, matchesSearch, type Family } from '../lib/perfume.ts'
import { suitsSeason } from '../lib/seasons.ts'
import { listCollection } from '../services/collection.ts'

const t = es.collection

/** Mi colección: grilla con búsqueda por marca o nombre y filtro por familia. */
export function CollectionPage() {
  const state = useLoad(listCollection)
  const [query, setQuery] = useState('')

  const [family, setFamily] = useState<Family>()

  const [extra, setExtra] = useState<Extra>({})

  const items = state?.data
  // Solo se ofrecen las familias que hay en la colección: ningún filtro queda vacío
  const families = FAMILIES.filter((name) =>
    items?.some((item) => item.perfumes.familias.includes(name)),
  )
  const visible = items?.filter(
    ({ perfumes }) =>
      (!family || perfumes.familias.includes(family)) &&
      (!extra.intensity || perfumes.intensidad === extra.intensity) &&
      (!extra.season || suitsSeason(perfumes, extra.season)) &&
      matchesSearch(perfumes, query),
  )
  if (extra.order)
    visible?.sort(
      (a, b) =>
        // Por intensidad: de liviano a pesado, y por nombre dentro de cada una
        (extra.order === 'byIntensity'
          ? INTENSITIES.indexOf(a.perfumes.intensidad) -
            INTENSITIES.indexOf(b.perfumes.intensidad)
          : 0) || a.perfumes.nombre.localeCompare(b.perfumes.nombre, 'es'),
    )

  return (
    <main className="screen">
      <ScreenTitle title={t.title} />
      <DemoChip />
      {!state && <Skeleton kind="grid" />}
      {state?.failed && <p role="alert">{es.perfume.errors.load}</p>}

      {items?.length === 0 && <EmptyCollection />}

      {!!items?.length && (
        <>
          <div className="search">
            <Search aria-hidden="true" />
            <input
              type="search"
              aria-label={t.search}
              placeholder={t.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <CollectionFilter value={extra} onChange={setExtra} />
          </div>
          <div className="filters" role="group" aria-label={t.filters}>
            {[undefined, ...families].map((name) => (
              <button
                type="button"
                key={name ?? 'todos'}
                aria-pressed={family === name}
                onClick={() => setFamily(name)}
              >
                {!name && <Droplet aria-hidden="true" />}
                {name ? es.perfume.familyNames[name] : t.all}
              </button>
            ))}
          </div>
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
