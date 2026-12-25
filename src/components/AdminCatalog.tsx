import { ChevronDown } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { es } from '../i18n/es.ts'
import { CONCENTRATIONS, perfumeSchema } from '../lib/perfume.ts'
import { editPerfume, searchAllPerfumes, type CatalogEntry } from '../services/admin.ts'
import { AdminPerfumeFields } from './AdminPerfumeFields.tsx'
import { useLoad } from './useLoad.ts'

const t = es.admin

/** Un resultado: al tocarlo se abre el formulario para corregirlo. */
function Entry({ perfume }: { perfume: CatalogEntry }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const parsed = perfumeSchema.safeParse({
      ...Object.fromEntries(form),
      familias: form.getAll('familias'),
      nota_personal: '',
    })
    if (!parsed.success) return setMessage(parsed.error.issues[0].message)
    setBusy(true)
    try {
      const saved = await editPerfume(perfume.id, parsed.data)
      setMessage(saved ? t.saved_ : es.perfume.errors.duplicateInCatalog)
    } catch {
      setMessage(es.auth.errors.generic)
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="review review--plain">
      <details>
        <summary>
          <span>
            <small>{perfume.marca}</small>
            {perfume.nombre}
          </span>
          <em>
            {[perfume.concentracion, !perfume.publico && t.private]
              .filter(Boolean)
              .join(' · ')}
          </em>
        </summary>
        <form className="admin__review" onSubmit={save}>
          <AdminPerfumeFields perfume={perfume} />
          <select
            className="input"
            name="concentracion"
            aria-label={es.perfume.concentration}
            defaultValue={perfume.concentracion}
          >
            <option value="">{es.perfume.unknownConcentration}</option>
            {CONCENTRATIONS.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <button className="button-primary" type="submit" disabled={busy}>
            {es.perfume.save}
          </button>
          {message && <p role="status">{message}</p>}
        </form>
      </details>
    </li>
  )
}

/** Buscar cualquier perfume del catálogo y cambiar sus datos. */
export function AdminCatalog() {
  const [query, setQuery] = useState('')
  const found = useLoad(() => searchAllPerfumes(query), query)

  return (
    <details className="card admin__fold">
      <summary>
        <h2>{t.editCatalog}</h2>
        <ChevronDown aria-hidden="true" />
      </summary>
      <input
        className="input"
        type="search"
        aria-label={es.collection.search}
        placeholder={es.collection.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {found?.failed && <p role="alert">{es.auth.errors.generic}</p>}
      {query.trim() && found?.data?.length === 0 && <p>{es.collection.noResults}</p>}
      <ul className="admin__scroll">
        {found?.data?.map((perfume) => (
          <Entry key={perfume.id} perfume={perfume} />
        ))}
      </ul>
    </details>
  )
}
