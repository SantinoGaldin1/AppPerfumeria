import { Link } from 'react-router'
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
        photo={prefersDrawings() ? null : item.foto}
        family={perfume.familias[0]}
        seed={perfume.marca}
        glow
      />
      <span className="perfume-card__brand">{perfume.marca}</span>
      <span className="perfume-card__name">{perfume.nombre}</span>
      <IntensityBar intensity={perfume.intensidad} />
    </Link>
  )
}
