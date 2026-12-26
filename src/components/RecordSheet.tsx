import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { matchesSearch } from '../lib/perfume.ts'
import { listCollection } from '../services/collection.ts'
import { addUse } from '../services/diary.ts'
import { lookOf, photoOf } from '../lib/perfume.ts'
import { prefersDrawings } from '../lib/preferences.ts'
import { PerfumeArt } from './PerfumeArt.tsx'
import { useLoad } from './useLoad.ts'

const t = es.diary

type Props = {
  /** El día que se está anotando */
  date: string
  /** El texto del botón */
  label: string
  /** Los que ya están anotados ese día */
  used: Set<string>
}

/** Botón del Diario: elegir de la colección el perfume usado ese día. */
export function RecordSheet({ date, label, used }: Props) {
  const items = useLoad(listCollection)?.data
  const sheet = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const looks = new Map(items?.map((item) => [item.perfumes.id, lookOf(item)]))
  const photos = new Map(
    items?.map((item) => [item.perfumes.id, photoOf(item, prefersDrawings())]),
  )
  const visible = items?.filter(({ perfumes }) => matchesSearch(perfumes, query))
  const close = () => sheet.current?.close()

  async function record(perfumeId: string) {
    setBusy(true)
    setFailed(false)
    try {
      await addUse(perfumeId, date)
      close()
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        className="button-primary"
        type="button"
        onClick={() => sheet.current?.showModal()}
      >
        {label}
      </button>
      <dialog
        className="sheet"
        ref={sheet}
        aria-labelledby="record-title"
        onClose={() => setQuery('')}
        // Tocar fuera del contenido (el fondo) también cierra
        onClick={(event) => event.target === sheet.current && close()}
      >
        <div className="sheet__body">
          <h2 id="record-title">{t.pick}</h2>
          {failed && (
            <p className="auth__error" role="alert">
              {es.auth.errors.generic}
            </p>
          )}
          {items?.length === 0 && (
            <>
              <p>{t.noPerfumes}</p>
              <Link className="button-primary" to="/agregar">
                {es.collection.addFirst}
              </Link>
            </>
          )}
          {!!items?.length && (
            <input
              className="input diary__search"
              type="search"
              aria-label={es.collection.search}
              placeholder={es.collection.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          )}
          {!!items?.length && visible?.length === 0 && <p>{es.collection.noResults}</p>}
          <ul>
            {visible?.map(({ id, perfumes }) => (
              <li key={id}>
                <button
                  className="diary__pick"
                  type="button"
                  disabled={busy || used.has(perfumes.id)}
                  onClick={() => record(perfumes.id)}
                >
                  <PerfumeArt
                    photo={photos.get(perfumes.id)}
                    family={perfumes.familias[0]}
                    seed={perfumes.marca}
                    {...looks.get(perfumes.id)}
                  />
                  <span className="diary__name">
                    <small>{perfumes.marca}</small>
                    {perfumes.nombre}
                  </span>
                  {used.has(perfumes.id) && <span aria-label={t.today}>✓</span>}
                </button>
              </li>
            ))}
          </ul>
          <button className="button-secondary" type="button" onClick={close}>
            {t.close}
          </button>
        </div>
      </dialog>
    </>
  )
}
