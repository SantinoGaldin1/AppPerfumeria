import { es } from '../i18n/es.ts'
import { BOTTLE_COLORS, BOTTLE_SHAPES } from '../lib/perfume.ts'
import { PerfumeArt } from './PerfumeArt.tsx'

export type Look = { forma: string; color: string }

type Props = {
  value: Look
  onChange: (look: Look) => void
  /** Marca y familia: definen el dibujo automático */
  seed: string
  family?: string
}

const t = es.look

/** Catálogo de frascos y colores. Plegado muestra cómo va quedando. */
export function LookPicker({ value, onChange, seed, family }: Props) {
  return (
    <details className="card look">
      <summary>
        <PerfumeArt
          seed={seed}
          family={family}
          shape={value.forma}
          color={value.color || undefined}
        />
        <span>{t.title}</span>
      </summary>
      <div className="look__shapes" role="group" aria-label={t.shape}>
        {BOTTLE_SHAPES.map((shape) => (
          <button
            type="button"
            key={shape}
            aria-label={t.shapes[shape]}
            aria-pressed={value.forma === shape}
            onClick={() => onChange({ ...value, forma: shape })}
          >
            <PerfumeArt
              seed={seed}
              family={family}
              shape={shape}
              color={value.color || undefined}
            />
          </button>
        ))}
      </div>
      <div className="look__colors" role="group" aria-label={t.color}>
        {BOTTLE_COLORS.map((color) => (
          <button
            type="button"
            key={color}
            data-color={color}
            aria-label={t.colors[color]}
            aria-pressed={value.color === color}
            onClick={() => onChange({ ...value, color })}
          />
        ))}
      </div>
      <button
        className="look__auto"
        type="button"
        onClick={() => onChange({ forma: '', color: '' })}
      >
        {t.auto}
      </button>
    </details>
  )
}
