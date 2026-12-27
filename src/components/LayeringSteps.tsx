import { ArrowDown } from 'lucide-react'
import { es } from '../i18n/es.ts'
import { lookOf, photoOf } from '../lib/perfume.ts'
import { prefersDrawings } from '../lib/preferences.ts'
import { sprayZones } from '../lib/sprays.ts'
import type { CollectionItem } from '../services/collection.ts'
import { PerfumeArt } from './PerfumeArt.tsx'
import { SprayZones } from './SprayZones.tsx'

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
        <div>
          <strong>{t.base(sprays.base)}</strong>
          <span>{base.perfumes.nombre}</span>
          <SprayZones zones={sprayZones(sprays.base, 'base')} />
        </div>
      </li>
      <li className="combine__wait">
        <ArrowDown aria-hidden="true" />
        {t.wait}
      </li>
      <li>
        {art(top)}
        <div>
          <strong>{t.top(sprays.top)}</strong>
          <span>{top.perfumes.nombre}</span>
          <SprayZones zones={sprayZones(sprays.top, 'encima')} />
          <small>{t.onTop}</small>
        </div>
      </li>
    </ol>
  )
}
