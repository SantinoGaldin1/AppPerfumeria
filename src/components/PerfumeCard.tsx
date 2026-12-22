import { Link } from 'react-router'
import type { CollectionItem } from '../services/collection.ts'
import { BottleIllustration } from './BottleIllustration.tsx'
import { IntensityBar } from './IntensityBar.tsx'

/** Tarjeta de la grilla. El frasco toma el color de la primera familia. */
export function PerfumeCard({ item }: { item: CollectionItem }) {
  const perfume = item.perfumes

  return (
    <Link className="card perfume-card" to={`/perfume/${item.id}`}>
      <span data-family={perfume.familias[0]}>
        <BottleIllustration />
      </span>
      <span className="perfume-card__brand">{perfume.marca}</span>
      <span className="perfume-card__name">{perfume.nombre}</span>
      <IntensityBar intensity={perfume.intensidad} />
    </Link>
  )
}
