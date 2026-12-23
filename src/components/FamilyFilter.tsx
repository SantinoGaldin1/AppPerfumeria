import { ChevronDown } from 'lucide-react'
import { es } from '../i18n/es.ts'
import type { Family } from '../lib/perfume.ts'

type Props = {
  options: Family[]
  /** Vacío = todas */
  chosen: Family[]
  onChange: (chosen: Family[]) => void
}

/** Desplegable propio para elegir una o varias familias. */
export function FamilyFilter({ options, chosen, onChange }: Props) {
  const names = chosen.map((family) => es.perfume.familyNames[family])

  return (
    <details className="family-filter">
      <summary>
        <span>
          {es.diary.filter}: {names.join(', ') || es.diary.allFamilies}
        </span>
        <ChevronDown aria-hidden="true" />
      </summary>
      <div className="family-filter__options">
        <button type="button" aria-pressed={!chosen.length} onClick={() => onChange([])}>
          {es.diary.allFamilies}
        </button>
        {options.map((family) => (
          <button
            type="button"
            key={family}
            aria-pressed={chosen.includes(family)}
            onClick={() =>
              onChange(
                chosen.includes(family)
                  ? chosen.filter((other) => other !== family)
                  : [...chosen, family],
              )
            }
          >
            {es.perfume.familyNames[family]}
          </button>
        ))}
      </div>
    </details>
  )
}
