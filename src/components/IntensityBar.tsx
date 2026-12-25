import { es } from '../i18n/es.ts'
import { INTENSITIES, type Intensity } from '../lib/perfume.ts'

/** Barra de 3 segmentos (liviano, medio, pesado) con su nombre. */
export function IntensityBar({ intensity }: { intensity: Intensity }) {
  const level = INTENSITIES.indexOf(intensity)

  return (
    <span className="intensity">
      <span className="intensity__bar" aria-hidden="true">
        {INTENSITIES.map((name, index) => (
          <span key={name} data-filled={index <= level || undefined} />
        ))}
      </span>
      <span className="intensity__label">
        {es.perfume.intensity}: <b>{es.perfume.intensityNames[intensity]}</b>
      </span>
    </span>
  )
}
