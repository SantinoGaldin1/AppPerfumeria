import { useState, type FormEvent } from 'react'
import { es } from '../i18n/es.ts'
import { FAMILIES, INTENSITIES, type Family, type Intensity } from '../lib/perfume.ts'
import type { CollectionItem } from '../services/collection.ts'
import { removeCorrection, saveCorrection } from '../services/feedback.ts'

const t = es.correction

/** "Para mí este perfume es así": cambia intensidad y familias solo para quien lo pide. */
export function CorrectionForm({ item }: { item: CollectionItem }) {
  const { id, familias, intensidad } = item.perfumes
  const [message, setMessage] = useState('')

  async function run(action: () => Promise<void>, done: string) {
    try {
      await action()
      setMessage(done)
    } catch {
      setMessage(es.auth.errors.generic)
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const chosen = form.getAll('familias') as Family[]
    if (!chosen.length || chosen.length > 4) return setMessage(t.families)
    void run(
      () => saveCorrection(id, form.get('intensidad') as Intensity, chosen),
      t.saved,
    )
  }

  return (
    <details className="card correction">
      <summary>{item.original ? t.titleDone : t.title}</summary>
      <form onSubmit={save}>
        <p>{t.hint}</p>
        <fieldset className="chips">
          <legend>{es.perfume.intensity}</legend>
          {INTENSITIES.map((name) => (
            <label className="chip" key={name}>
              <input
                type="radio"
                name="intensidad"
                value={name}
                defaultChecked={intensidad === name}
              />
              {es.perfume.intensityNames[name]}
            </label>
          ))}
        </fieldset>
        <fieldset className="chips">
          <legend>{es.perfume.families}</legend>
          {FAMILIES.map((name) => (
            <label className="chip" key={name}>
              <input
                type="checkbox"
                name="familias"
                value={name}
                defaultChecked={familias.includes(name)}
              />
              {es.perfume.familyNames[name]}
            </label>
          ))}
        </fieldset>
        <button className="button-primary" type="submit">
          {t.save}
        </button>
        {item.original && (
          <button
            className="button-secondary"
            type="button"
            onClick={() => run(() => removeCorrection(id), t.restored)}
          >
            {t.restore}
          </button>
        )}
        {message && <p role="status">{message}</p>}
      </form>
    </details>
  )
}
