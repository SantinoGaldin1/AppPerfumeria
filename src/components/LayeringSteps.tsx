import { ArrowDown } from 'lucide-react'
import { es } from '../i18n/es.ts'
import { lookOf, photoOf } from '../lib/perfume.ts'
import { prefersDrawings } from '../lib/preferences.ts'
import { sprayZones } from '../lib/sprays.ts'
import type { CollectionItem } from '../services/collection.ts'
import { PerfumeArt } from './PerfumeArt.tsx'

const t = es.combine.step

type Props = {
  base: CollectionItem
  top: CollectionItem
  sprays: { base: number; top: number }
}

/** Cómo ponerse dos: la base, la espera y el de arriba, con las zonas de cada uno. */
export function LayeringSteps({ base, top, sprays }: Props) {
  const art = (item: CollectionItem) => (
    <PerfumeArt
      photo={photoOf(item, prefersDrawings())}
      family={item.perfumes.familias[0]}
      seed={item.perfumes.marca}
      {...lookOf(item)}
    />
  )

  return (
    <ol className="combine__steps">
      <li>
        {art(base)}
        <p>
          <strong>{t.base(sprays.base)}</strong>
          {t.baseWhere(base.perfumes.nombre, es.spots(sprayZones(sprays.base, 'base')))}
        </p>
      </li>
      <li className="combine__wait">
        <ArrowDown aria-hidden="true" />
        {t.wait}
      </li>
      <li>
        {art(top)}
        <p>
          <strong>{t.top(sprays.top)}</strong>
          {t.topWhere(top.perfumes.nombre, es.spots(sprayZones(sprays.top, 'encima')))}
        </p>
      </li>
    </ol>
  )
}
