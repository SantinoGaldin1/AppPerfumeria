import { es } from '../i18n/es.ts'
import type { Zone } from '../lib/body3d.ts'

/** En qué zonas van las atomizaciones, una pastilla por zona. */
export function SprayZones({ zones }: { zones: [Zone, number][] }) {
  return (
    <ul className="zones">
      {zones.map(([zone, count]) => (
        <li key={zone}>
          <b>{es.zones[zone].name}</b>
          <span>{es.zones[zone].each(count)}</span>
        </li>
      ))}
    </ul>
  )
}
