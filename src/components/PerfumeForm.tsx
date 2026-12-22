import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import {
  CONCENTRATIONS,
  FAMILIES,
  INTENSITIES,
  isSamePerfume,
  perfumeSchema,
  type PerfumeValues,
} from '../lib/perfume.ts'
import type { CollectionItem } from '../services/collection.ts'

type Props = {
  /** Si viene, el formulario edita ese perfume */
  item?: CollectionItem
  /** Valores iniciales de un perfume nuevo (lo que leyó la IA) */
  defaults?: Partial<CollectionItem['perfumes']>
  /** false: solo se puede cambiar la nota (perfume de otro usuario) */
  canEditPerfume: boolean
  /** Para avisar mientras se escribe que ese perfume ya está en la colección */
  owned?: CollectionItem[]
  /** Devuelve el mensaje de error, o null si guardó */
  onSubmit: (values: PerfumeValues) => Promise<string | null>
}

const t = es.perfume

export function PerfumeForm({ item, defaults, owned, canEditPerfume, onSubmit }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const perfume = item?.perfumes ?? defaults

  const findOwned = (marca: string, nombre: string, concentracion: string) =>
    owned?.find((other) =>
      isSamePerfume({ marca, nombre, concentracion }, other.perfumes),
    )
  const [duplicate, setDuplicate] = useState(() =>
    findOwned(
      defaults?.marca ?? '',
      defaults?.nombre ?? '',
      defaults?.concentracion ?? '',
    ),
  )

  function handleChange(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget)
    const text = (name: string) => String(data.get(name) ?? '')
    setDuplicate(findOwned(text('marca'), text('nombre'), text('concentracion')))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    // Los campos deshabilitados no viajan en FormData: se completan con lo guardado
    const parsed = perfumeSchema.safeParse(
      canEditPerfume
        ? { ...Object.fromEntries(data), familias: data.getAll('familias') }
        : {
            ...perfume,
            acordes: perfume?.acordes?.join(', '),
            nota_personal: data.get('nota_personal'),
          },
    )
    if (!parsed.success) {
      setError(parsed.error.issues[0].message)
      return
    }
    setSending(true)
    setError(null)
    try {
      setError(await onSubmit(parsed.data))
    } catch {
      setError(es.auth.errors.generic)
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} onChange={handleChange} noValidate>
      {!canEditPerfume && <p>{t.sharedNotice}</p>}
      <fieldset className="form__group" disabled={!canEditPerfume}>
        <label>
          {t.brand}
          <input name="marca" defaultValue={perfume?.marca} maxLength={80} />
        </label>
        <label>
          {t.name}
          <input name="nombre" defaultValue={perfume?.nombre} maxLength={80} />
        </label>
        <label>
          {t.concentration}
          <select name="concentracion" defaultValue={perfume?.concentracion ?? ''}>
            <option value="">{t.unknownConcentration}</option>
            {CONCENTRATIONS.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <fieldset className="chips">
          <legend>{t.families}</legend>
          {FAMILIES.map((family) => (
            <label className="chip" key={family}>
              <input
                type="checkbox"
                name="familias"
                value={family}
                defaultChecked={perfume?.familias?.includes(family)}
              />
              {t.familyNames[family]}
            </label>
          ))}
        </fieldset>
        <fieldset className="chips">
          <legend>{t.intensity}</legend>
          {INTENSITIES.map((intensity) => (
            <label className="chip" key={intensity}>
              <input
                type="radio"
                name="intensidad"
                value={intensity}
                defaultChecked={perfume?.intensidad === intensity}
              />
              {t.intensityNames[intensity]}
            </label>
          ))}
        </fieldset>
        <label>
          {t.accords}
          <input name="acordes" defaultValue={perfume?.acordes?.join(', ')} />
          <small>{t.accordsHint}</small>
        </label>
      </fieldset>
      <label>
        {t.note}
        <textarea
          name="nota_personal"
          rows={3}
          maxLength={500}
          defaultValue={item?.nota_personal ?? ''}
        />
      </label>
      {duplicate && (
        <p className="card" role="status">
          {es.photo.owned}{' '}
          <Link to={`/perfume/${duplicate.id}`}>{es.photo.seeOwned}</Link>
        </p>
      )}
      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}
      <button className="button-primary" type="submit" disabled={sending}>
        {sending ? es.auth.loading : t.save}
      </button>
    </form>
  )
}
