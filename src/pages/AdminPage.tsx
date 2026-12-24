import { useState, type FormEvent } from 'react'
import { BackLink } from '../components/BackLink.tsx'
import { PhotosLink } from '../components/PhotosLink.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { adminAlerts, AI_CAPS, DB_LIMIT_BYTES } from '../lib/admin.ts'
import { matchesSearch } from '../lib/perfume.ts'
import {
  approvePerfumes,
  deletePerfume,
  getSummary,
  listPending,
  type Pending,
} from '../services/admin.ts'

const t = es.admin

/** Un valor contra su tope, con barra. */
function Meter({ label, value, max, text }: MeterProps) {
  return (
    <label className="admin__meter">
      <span>
        {label} <strong>{text}</strong>
      </span>
      <progress value={Math.min(value, max)} max={max} />
    </label>
  )
}
type MeterProps = { label: string; value: number; max: number; text: string }

const PAGE = 8 // cuántos se ven antes de "Ver más"

/** Una fila del catálogo: cerrada ocupa poco; al tocarla se corrige, aprueba o borra. */
function Review({ perfume, checked, onCheck }: ReviewProps) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function run(action: () => Promise<string>) {
    setBusy(true)
    try {
      setMessage(await action())
    } catch {
      setMessage(es.auth.errors.generic)
    } finally {
      setBusy(false)
    }
  }

  function approve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const marca = String(form.get('marca'))
    const nombre = String(form.get('nombre'))
    if (!marca.trim() || !nombre.trim()) return
    void run(async () => {
      await approvePerfumes([{ id: perfume.id, marca, nombre }])
      return t.approved
    })
  }

  return (
    <li className="review">
      <input
        type="checkbox"
        aria-label={t.select(perfume.nombre)}
        checked={checked}
        onChange={onCheck}
      />
      <details>
        <summary>
          <span>
            <small>{perfume.marca}</small>
            {perfume.nombre}
          </span>
          <em>{t.savedBy(perfume.usos, perfume.concentracion)}</em>
        </summary>
        <form className="admin__review" onSubmit={approve}>
          <input
            className="input"
            name="marca"
            aria-label={es.perfume.brand}
            defaultValue={perfume.marca}
            maxLength={80}
          />
          <input
            className="input"
            name="nombre"
            aria-label={es.perfume.name}
            defaultValue={perfume.nombre}
            maxLength={80}
          />
          <PhotosLink marca={perfume.marca} nombre={perfume.nombre} />
          <div className="admin__actions">
            <button className="button-primary" type="submit" disabled={busy}>
              {t.approve}
            </button>
            <button
              className="button-secondary"
              type="button"
              disabled={busy}
              onClick={() => {
                if (window.confirm(t.confirmDelete)) {
                  void run(async () =>
                    (await deletePerfume(perfume.id)) ? t.deleted : t.inUse,
                  )
                }
              }}
            >
              {t.delete}
            </button>
          </div>
          {message && <p role="status">{message}</p>}
        </form>
      </details>
    </li>
  )
}
type ReviewProps = { perfume: Pending; checked: boolean; onCheck: () => void }

/** Lista por revisar: buscar, ver de a poco y aprobar varios juntos. */
function ReviewList({ pending, total }: { pending: Pending[]; total: number }) {
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(PAGE)
  const [chosen, setChosen] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const found = pending.filter((perfume) => matchesSearch(perfume, query))
  const visible = found.slice(0, shown)
  // Solo cuentan los elegidos que siguen en la lista
  const selected = pending.filter((perfume) => chosen.includes(perfume.id))
  const allChosen = visible.length > 0 && visible.every((p) => chosen.includes(p.id))

  const toggle = (id: string) =>
    setChosen((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    )

  async function approveSelected() {
    setBusy(true)
    setFailed(false)
    try {
      await approvePerfumes(selected)
      setChosen([])
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card">
      <h2>
        {t.review} <span className="review__count">{total}</span>
      </h2>
      {pending.length === 0 ? (
        <p>{t.nothingToReview}</p>
      ) : (
        <>
          <input
            className="input"
            type="search"
            aria-label={es.collection.search}
            placeholder={es.collection.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <label className="review__all">
            <input
              type="checkbox"
              checked={allChosen}
              onChange={() =>
                setChosen(allChosen ? [] : visible.map((perfume) => perfume.id))
              }
            />
            {t.selectVisible}
          </label>
          {found.length === 0 && <p>{es.collection.noResults}</p>}
          <ul>
            {visible.map((perfume) => (
              <Review
                key={perfume.id}
                perfume={perfume}
                checked={chosen.includes(perfume.id)}
                onCheck={() => toggle(perfume.id)}
              />
            ))}
          </ul>
          {found.length > shown && (
            <button
              className="button-secondary"
              type="button"
              onClick={() => setShown(shown + PAGE)}
            >
              {t.more(found.length - shown)}
            </button>
          )}
          {selected.length > 0 && (
            <button
              className="button-primary review__bulk"
              type="button"
              disabled={busy}
              onClick={approveSelected}
            >
              {t.approveMany(selected.length)}
            </button>
          )}
          {failed && <p role="alert">{es.auth.errors.generic}</p>}
          {total > pending.length && <p>{t.batch(pending.length)}</p>}
        </>
      )}
    </section>
  )
}

/** Panel de administrador: lo que necesita atención y el catálogo por revisar. */
export function AdminPage() {
  const summary = useLoad(getSummary)
  const pending = useLoad(listPending)?.data
  const data = summary?.data
  const alerts = data ? adminAlerts(data) : []
  const megas = data ? data.base_bytes / 1024 / 1024 : 0

  return (
    <main className="screen admin">
      <BackLink to="/perfil" />
      <h1>{t.title}</h1>
      {!summary && <Skeleton />}
      {summary?.failed && <p role="alert">{t.failed}</p>}

      {data && (
        <>
          <section className="card">
            <h2>{t.attention}</h2>
            {alerts.length === 0 && <p>{t.allGood}</p>}
            <ul>
              {alerts.map((alert) => (
                <li key={alert}>⚠ {t.alerts[alert]}</li>
              ))}
            </ul>
          </section>

          <ul className="profile__stats">
            {[
              [t.users, data.usuarios],
              [t.newUsers, data.usuarios_nuevos],
              [t.activeUsers, data.usuarios_activos],
              [t.saved, data.guardados],
              [t.catalog, data.catalogo],
              [t.unreviewed, data.sin_revisar],
            ].map(([label, value]) => (
              <li className="card" key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </li>
            ))}
          </ul>

          <section className="card">
            <h2>{t.limits}</h2>
            <Meter
              label={t.reads}
              value={data.lecturas_hoy}
              max={AI_CAPS.lecturas}
              text={`${data.lecturas_hoy} / ${AI_CAPS.lecturas}`}
            />
            <Meter
              label={t.searches}
              value={data.busquedas_hoy}
              max={AI_CAPS.busquedas}
              text={`${data.busquedas_hoy} / ${AI_CAPS.busquedas}`}
            />
            <Meter
              label={t.database}
              value={data.base_bytes}
              max={DB_LIMIT_BYTES}
              text={`${megas.toFixed(0)} / 500 MB`}
            />
            <p>{t.pauseNote}</p>
          </section>

          {pending && <ReviewList pending={pending} total={data.sin_revisar} />}

          {data.populares.length > 0 && (
            <section className="card">
              <h2>{t.popular}</h2>
              <ol className="popular">
                {data.populares.map((item, position) => (
                  <li key={`${item.marca} ${item.nombre}`}>
                    <b aria-hidden="true">{position + 1}</b>
                    <span>
                      <small>{item.marca}</small>
                      {item.nombre}
                    </span>
                    <strong>{t.savedTimes(item.veces)}</strong>
                    {/* La barra compara con el más guardado */}
                    <progress
                      value={item.veces}
                      max={data.populares[0].veces}
                      aria-hidden="true"
                    />
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </main>
  )
}
