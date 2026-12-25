import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { bottleKind, DURATIONS, PROJECTIONS } from '../lib/perfume.ts'
import { saveBottle, type Bottle, type CollectionItem } from '../services/collection.ts'

const t = es.bottle

/** "Mi frasco": original o dupe y cómo rinde. Cada toque se guarda solo. */
export function BottleDetails({ item }: { item: CollectionItem }) {
  const [failed, setFailed] = useState(false)

  async function save(change: Partial<Bottle>) {
    setFailed(false)
    try {
      await saveBottle(item.id, change)
    } catch {
      setFailed(true)
    }
  }

  // Tocar la opción elegida la saca
  const group = <T extends string | boolean>(
    label: string,
    options: readonly (readonly [T, string])[],
    current: T | null,
    onPick: (value: T | null) => void,
  ) => (
    <div className="filter-group" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map(([value, name]) => (
        <button
          type="button"
          key={name}
          aria-pressed={current === value}
          onClick={() => onPick(current === value ? null : value)}
        >
          {name}
        </button>
      ))}
    </div>
  )

  return (
    <section className="card bottle-details">
      <h2>{t.title}</h2>
      {group(
        t.kind,
        [
          ['original', t.original],
          ['dupe', t.dupe],
          ['no_original', t.notOriginal],
        ] as const,
        bottleKind(item),
        (kind) =>
          save({
            es_dupe: kind && kind === 'dupe',
            no_original: kind && kind === 'no_original',
          }),
      )}
      {(item.es_dupe || item.no_original) && (
        <input
          className="input"
          aria-label={t.dupeOf}
          placeholder={t.dupeOf}
          maxLength={80}
          defaultValue={item.dupe_de ?? ''}
          // "Listo" en el teclado del celular guarda igual que tocar afuera
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
          onBlur={(event) => {
            const dupe_de = event.target.value.trim() || null
            if (dupe_de !== item.dupe_de) void save({ dupe_de })
          }}
        />
      )}
      {group(
        t.duration,
        DURATIONS.map((value) => [value, t.durations[value]] as const),
        item.duracion,
        (duracion) => save({ duracion }),
      )}
      {group(
        t.projection,
        PROJECTIONS.map((value) => [value, t.projections[value]] as const),
        item.proyeccion,
        (proyeccion) => save({ proyeccion }),
      )}
      {item.duracion === 'corta' && <p>{t.shortTip}</p>}
      {failed && (
        <p className="auth__error" role="alert">
          {es.auth.errors.generic}
        </p>
      )}
    </section>
  )
}
