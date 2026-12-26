import { Sparkles } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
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
import { completePerfume } from '../services/ai/index.ts'
import {
  searchCatalog,
  type CatalogPerfume,
  type CollectionItem,
} from '../services/collection.ts'
import { AccordsField } from './AccordsField.tsx'
import { LookPicker, type Look } from './LookPicker.tsx'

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
  // Lo que completó la IA o una sugerencia del catálogo. "version" vuelve a armar los
  // campos con esos valores
  const [filled, setFilled] = useState<{
    data: Partial<CollectionItem['perfumes']>
    version: number
  }>({ data: {}, version: 0 })
  const perfume = { ...(item?.perfumes ?? defaults), ...filled.data }
  const [look, setLook] = useState<Look>({
    forma: defaults?.forma ?? '',
    color: defaults?.color ?? '',
  })
  const [suggestions, setSuggestions] = useState<CatalogPerfume[]>([])
  const [typed, setTyped] = useState({
    marca: defaults?.marca ?? '',
    nombre: defaults?.nombre ?? '',
  })
  const [completing, setCompleting] = useState(false)
  const [aiMessage, setAiMessage] = useState('')
  const form = useRef<HTMLFormElement>(null)

  // Solo al cargar uno nuevo: mientras se escribe, mostrar lo que ya está en el catálogo
  const query = item ? '' : `${typed.marca} ${typed.nombre}`.trim()
  const ready = typed.nombre.trim().length >= 3
  useEffect(() => {
    if (!ready) return
    let active = true
    const timer = setTimeout(() => {
      searchCatalog(query, 3).then(
        (found) => active && setSuggestions(found),
        () => active && setSuggestions([]),
      )
    }, 400)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query, ready])

  function fill(data: Partial<CollectionItem['perfumes']>) {
    const current = new FormData(form.current!)
    const text = (name: string) => String(current.get(name) ?? '')
    setFilled(({ version }) => ({
      // Lo escrito se conserva; lo nuevo lo pisa
      data: {
        marca: text('marca'),
        nombre: text('nombre'),
        concentracion: text('concentracion'),
        ...data,
      },
      version: version + 1,
    }))
    setLook({ forma: data.forma ?? '', color: data.color ?? '' })
  }

  async function complete() {
    if (!typed.marca.trim() || !typed.nombre.trim()) return setAiMessage(t.writeFirst)
    setCompleting(true)
    setAiMessage('')
    const result = await completePerfume(typed.marca, typed.nombre).catch(() => ({
      error: es.photo.errors.generic,
    }))
    setCompleting(false)
    if (!('data' in result)) return setAiMessage(result.error)
    fill(result.data)
    setAiMessage(t.completed)
  }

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
    setTyped({ marca: text('marca'), nombre: text('nombre') })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    // Los campos deshabilitados no viajan en FormData: se completan con lo guardado
    const parsed = perfumeSchema.safeParse(
      canEditPerfume
        ? { ...Object.fromEntries(data), familias: data.getAll('familias'), ...look }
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
    <form
      className="form"
      ref={form}
      onSubmit={handleSubmit}
      onChange={handleChange}
      noValidate
    >
      {!canEditPerfume && <p>{t.sharedNotice}</p>}
      <fieldset className="form__group" disabled={!canEditPerfume} key={filled.version}>
        <label>
          {t.brand}
          <input name="marca" defaultValue={perfume?.marca} maxLength={80} />
        </label>
        <label>
          {t.name}
          <input name="nombre" defaultValue={perfume?.nombre} maxLength={80} />
        </label>
        {!item && (
          <div className="suggestions">
            {ready &&
              suggestions.map((found) => (
                <button
                  className="name-search__result"
                  type="button"
                  key={found.id}
                  onClick={() => {
                    fill(found)
                    setSuggestions([])
                  }}
                >
                  <span className="perfume-card__brand">{found.marca}</span>
                  <strong>
                    {found.nombre} {found.concentracion}
                  </strong>
                </button>
              ))}
            <button
              className="button-secondary"
              type="button"
              disabled={completing}
              onClick={complete}
            >
              <Sparkles aria-hidden="true" /> {completing ? t.completing : t.complete}
            </button>
            {aiMessage && <p role="status">{aiMessage}</p>}
          </div>
        )}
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
        <AccordsField initial={perfume?.acordes?.join(', ') ?? ''} />
      </fieldset>
      {!item && (
        <LookPicker
          value={look}
          onChange={setLook}
          seed={typed.marca}
          family={perfume?.familias?.[0]}
        />
      )}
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
