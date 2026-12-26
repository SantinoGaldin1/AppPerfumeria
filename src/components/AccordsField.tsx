import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { COMMON_ACCORDS, parseAccords, toggleAccord } from '../lib/perfume.ts'

const t = es.perfume

/** Acordes: se tocan de una lista o se escriben. Viaja en el formulario como texto. */
export function AccordsField({ initial }: { initial: string }) {
  const [text, setText] = useState(initial)
  const chosen = parseAccords(text)

  return (
    <div className="accords">
      <label>
        {t.accords}
        <input
          name="acordes"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <small>{t.accordsHint}</small>
      </label>
      <div className="accords__options" role="group" aria-label={t.commonAccords}>
        {COMMON_ACCORDS.map((accord) => (
          <button
            type="button"
            key={accord}
            aria-pressed={chosen.includes(accord)}
            onClick={() => setText(toggleAccord(text, accord))}
          >
            {accord}
          </button>
        ))}
      </div>
    </div>
  )
}
