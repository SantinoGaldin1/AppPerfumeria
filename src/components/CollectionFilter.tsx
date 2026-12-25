import { SlidersHorizontal } from 'lucide-react'
import { useRef } from 'react'
import { es } from '../i18n/es.ts'
import { INTENSITIES, type Intensity } from '../lib/perfume.ts'
import { SEASONS, type Season } from '../lib/seasons.ts'

const t = es.collection.filter

export type Extra = { season?: Season; intensity?: Intensity; byName?: boolean }

type Props = { value: Extra; onChange: (value: Extra) => void }

/** El botón de filtros del buscador: estación, intensidad y orden. */
export function CollectionFilter({ value, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const active = !!(value.season || value.intensity || value.byName)

  // Tocar la opción elegida la saca
  const group = <T,>(
    title: string,
    options: readonly T[],
    current: T | undefined,
    label: (option: T) => string,
    pick: (option: T | undefined) => void,
  ) => (
    <div className="filter-group" role="group" aria-label={title}>
      <h3>{title}</h3>
      {options.map((option) => (
        <button
          type="button"
          key={String(option)}
          aria-pressed={current === option}
          onClick={() => pick(current === option ? undefined : option)}
        >
          {label(option)}
        </button>
      ))}
    </div>
  )

  return (
    <>
      <button
        type="button"
        className="search__filter"
        aria-label={t.open}
        data-active={active || undefined}
        onClick={() => dialog.current?.showModal()}
      >
        <SlidersHorizontal aria-hidden="true" />
      </button>
      <dialog
        className="sheet"
        ref={dialog}
        aria-label={t.title}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        <div className="sheet__body">
          <h2>{t.title}</h2>
          {group(
            t.season,
            SEASONS,
            value.season,
            (s) => t.seasons[s],
            (season) => onChange({ ...value, season }),
          )}
          {group(
            es.perfume.intensity,
            INTENSITIES,
            value.intensity,
            (i) => es.perfume.intensityNames[i],
            (intensity) => onChange({ ...value, intensity }),
          )}
          {group(
            t.order,
            [false, true] as const,
            !!value.byName,
            (byName) => (byName ? t.byName : t.recent),
            (byName) => onChange({ ...value, byName }),
          )}
          <button
            type="button"
            className="button-primary"
            onClick={() => dialog.current?.close()}
          >
            {t.done}
          </button>
          {active && (
            <button
              type="button"
              className="button-secondary"
              onClick={() => onChange({})}
            >
              {t.clear}
            </button>
          )}
        </div>
      </dialog>
    </>
  )
}
