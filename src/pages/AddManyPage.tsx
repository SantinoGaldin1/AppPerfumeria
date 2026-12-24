import { Camera, Image } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Analyzing } from '../components/Analyzing.tsx'
import { BackLink } from '../components/BackLink.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { isSamePerfume } from '../lib/perfume.ts'
import { readShelf, type Candidate } from '../services/ai/index.ts'
import {
  addMany,
  addPerfume,
  listCollection,
  searchCatalog,
  type CollectionItem,
} from '../services/collection.ts'

const t = es.many

type RowProps = {
  brand: string
  name: string
  owned: boolean
  checked: boolean
  onToggle: () => void
}

/** Una fila para tildar. Lo que ya está en la colección no se puede elegir. */
function Row({ brand, name, owned, checked, onToggle }: RowProps) {
  return (
    <li>
      <label className={owned ? 'pick pick--owned' : 'pick'}>
        <input
          type="checkbox"
          checked={owned || checked}
          disabled={owned}
          onChange={onToggle}
        />
        <span>
          <small>{brand}</small>
          {name}
        </span>
        {owned && <em>{t.owned}</em>}
      </label>
    </li>
  )
}

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((other) => other !== value) : [...list, value]

/** Elegir del catálogo, tildando varios. No usa la IA. */
function FromCatalog({ owned }: { owned: CollectionItem[] }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const found = useLoad(() => searchCatalog(query, 60), query)
  const mine = new Set(owned.map((item) => item.perfumes.id))

  async function add() {
    setBusy(true)
    setFailed(false)
    try {
      await addMany(chosen)
      await navigate('/')
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <>
      <input
        className="input"
        type="search"
        aria-label={es.collection.search}
        placeholder={es.collection.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {(failed || found?.failed) && <p role="alert">{es.auth.errors.generic}</p>}
      {found?.data?.length === 0 && <p>{t.notFound}</p>}
      <ul className="picks">
        {found?.data?.map((perfume) => (
          <Row
            key={perfume.id}
            brand={perfume.marca}
            name={perfume.nombre}
            owned={mine.has(perfume.id)}
            checked={chosen.includes(perfume.id)}
            onToggle={() => setChosen((ids) => toggle(ids, perfume.id))}
          />
        ))}
      </ul>
      {chosen.length > 0 && (
        <button
          className="button-primary picks__add"
          type="button"
          disabled={busy}
          onClick={add}
        >
          {busy ? es.auth.loading : t.add(chosen.length)}
        </button>
      )}
    </>
  )
}

/** Una foto con varios frascos: la IA propone y la persona revisa. */
function FromPhoto({ owned }: { owned: CollectionItem[] }) {
  const navigate = useNavigate()
  const [found, setFound] = useState<Candidate[]>()
  const [chosen, setChosen] = useState<number[]>([])
  const [busy, setBusy] = useState<'reading' | 'saving'>()
  const [error, setError] = useState('')
  const isMine = (perfume: Candidate) =>
    owned.some((item) => isSamePerfume(perfume, item.perfumes))

  async function read(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setBusy('reading')
    const result = await readShelf(file).catch(() => ({ error: es.photo.errors.generic }))
    setBusy(undefined)
    if (!('data' in result)) return setError(result.error)
    setFound(result.data)
    setChosen(result.data.flatMap((perfume, i) => (isMine(perfume) ? [] : [i])))
  }

  async function add() {
    setBusy('saving')
    setError('')
    try {
      // De a uno: cada uno se busca en el catálogo antes de crearlo
      for (const i of chosen) {
        const problem = await addPerfume(
          { ...found![i], nota_personal: '' },
          'estimado_ia',
        )
        if (problem && problem !== es.perfume.errors.duplicateInCollection) {
          throw new Error(problem)
        }
      }
      await navigate('/')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : es.auth.errors.generic)
      setBusy(undefined)
    }
  }

  if (busy === 'reading') return <Analyzing message={t.reading} />

  return (
    <>
      <p className="card picks__tip">{t.photoTip}</p>
      <label className="button-primary photo__button">
        <Camera aria-hidden="true" />
        {es.photo.take}
        <input type="file" accept="image/*" capture="environment" onChange={read} />
      </label>
      <label className="button-secondary photo__button">
        <Image aria-hidden="true" />
        {es.photo.gallery}
        <input type="file" accept="image/*" onChange={read} />
      </label>
      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}
      {found && (
        <>
          <h2 className="picks__title">{t.detected(found.length)}</h2>
          <ul className="picks">
            {found.map((perfume, i) => (
              <Row
                key={i}
                brand={perfume.marca}
                name={perfume.nombre}
                owned={isMine(perfume)}
                checked={chosen.includes(i)}
                onToggle={() => setChosen((list) => toggle(list, i))}
              />
            ))}
          </ul>
          {chosen.length > 0 && (
            <button
              className="button-primary picks__add"
              type="button"
              disabled={busy === 'saving'}
              onClick={add}
            >
              {busy ? es.auth.loading : t.add(chosen.length)}
            </button>
          )}
        </>
      )}
    </>
  )
}

/** Cargar varios perfumes de una vez, desde el catálogo o con una foto. */
export function AddManyPage() {
  const [params, setParams] = useSearchParams()
  const photo = params.has('foto')
  const owned = useLoad(listCollection)?.data ?? []

  return (
    <main className="screen">
      <BackLink to="/" />
      <h1>{t.title}</h1>
      <div className="filters picks__tabs" role="group" aria-label={t.title}>
        <button
          type="button"
          aria-pressed={!photo}
          onClick={() => setParams({}, { replace: true })}
        >
          {t.catalog}
        </button>
        <button
          type="button"
          aria-pressed={photo}
          onClick={() => setParams({ foto: '' }, { replace: true })}
        >
          {t.photo}
        </button>
      </div>
      {photo ? <FromPhoto owned={owned} /> : <FromCatalog owned={owned} />}
    </main>
  )
}
