import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { lookOf, photoOf } from '../lib/perfume.ts'
import { prefersDrawings } from '../lib/preferences.ts'
import type { CollectionItem } from '../services/collection.ts'
import { IntensityBar } from './IntensityBar.tsx'
import { PerfumeArt } from './PerfumeArt.tsx'

/** Tarjeta de la grilla. El frasco toma el color de la primera familia. */
export function PerfumeCard({ item }: { item: CollectionItem }) {
  const perfume = item.perfumes

  return (
    <Link className="card perfume-card" to={`/perfume/${item.id}`}>
      <PerfumeArt
        photo={photoOf(item, prefersDrawings())}
        family={perfume.familias[0]}
        seed={perfume.marca}
        {...lookOf(item)}
        glow
      />
      {(item.es_dupe || item.no_original) && (
        <span className="perfume-card__dupe">
          {item.es_dupe ? es.bottle.dupe : es.bottle.notOriginal}
        </span>
      )}
      <span className="perfume-card__brand">{perfume.marca}</span>
      <span className="perfume-card__name">{perfume.nombre}</span>
      <IntensityBar intensity={perfume.intensidad} />
    </Link>
  )
}
