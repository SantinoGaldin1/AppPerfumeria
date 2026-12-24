import { ChevronDown } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AdminAppeals } from '../components/AdminAppeals.tsx'
import { AdminErrors } from '../components/AdminErrors.tsx'
import { AdminFeedback } from '../components/AdminFeedback.tsx'
import { AdminUsers } from '../components/AdminUsers.tsx'
import { BackLink } from '../components/BackLink.tsx'
import { ConfirmButton } from '../components/ConfirmButton.tsx'
import { NotifySettings } from '../components/NotifySettings.tsx'
import { PhotosLink } from '../components/PhotosLink.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { adminAlerts, AI_CAPS, DB_LIMIT_BYTES } from '../lib/admin.ts'
import { FAMILIES, INTENSITIES, matchesSearch, perfumeSchema } from '../lib/perfume.ts'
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
    // Las mismas reglas que al cargar un perfume
    const parsed = perfumeSchema.safeParse({
      ...Object.fromEntries(form),
      familias: form.getAll('familias'),
      concentracion: '',
      nota_personal: '',
    })
    if (!parsed.success) return setMessage(parsed.error.issues[0].message)
    void run(async () => {
      await approvePerfumes([{ id: perfume.id, ...parsed.data }])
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
          {/* Lo que se va a aprobar, a la vista sin abrir la fila */}
          <em>
            {[
              perfume.familias.map((family) => es.perfume.familyNames[family]).join(', '),
              es.perfume.intensityNames[perfume.intensidad],
              perfume.acordes.join(', '),
            ]
              .filter(Boolean)
              .join(' · ')}
          </em>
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
          <fieldset className="chips">
            <legend>{es.perfume.families}</legend>
            {FAMILIES.map((family) => (
              <label className="chip" key={family}>
                <input
                  type="checkbox"
                  name="familias"
                  value={family}
                  defaultChecked={perfume.familias.includes(family)}
                />
                {es.perfume.familyNames[family]}
              </label>
            ))}
          </fieldset>
          <fieldset className="chips">
            <legend>{es.perfume.intensity}</legend>
            {INTENSITIES.map((intensity) => (
              <label className="chip" key={intensity}>
                <input
                  type="radio"
                  name="intensidad"
                  value={intensity}
                  defaultChecked={perfume.intensidad === intensity}
                />
                {es.perfume.intensityNames[intensity]}
              </label>
            ))}
          </fieldset>
          <input
            className="input"
            name="acordes"
            aria-label={es.perfume.accords}
            placeholder={es.perfume.accords}
            defaultValue={perfume.acordes.join(', ')}
          />
          {perfume.autor && <small>{t.loadedBy(perfume.autor)}</small>}
          <PhotosLink marca={perfume.marca} nombre={perfume.nombre} />
          <div className="admin__actions">
            <button className="button-primary" type="submit" disabled={busy}>
              {t.approve}
            </button>
            <ConfirmButton
              className="button-secondary"
              disabled={busy}
              question={t.confirmDelete}
              confirm={t.delete}
              onConfirm={() =>
                run(async () => ((await deletePerfume(perfume.id)) ? t.deleted : t.inUse))
              }
            >
              {t.delete}
            </ConfirmButton>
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
  const [chosen, setChosen] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const found = pending.filter((perfume) => matchesSearch(perfume, query))
  // Solo cuentan los elegidos que siguen en la lista
  const selected = pending.filter((perfume) => chosen.includes(perfume.id))
  const allChosen = found.length > 0 && found.every((p) => chosen.includes(p.id))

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
    <details className="card admin__fold">
      <summary>
        <h2>
          {t.review} <span className="review__count">{total}</span>
        </h2>
        <ChevronDown aria-hidden="true" />
      </summary>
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
                setChosen(allChosen ? [] : found.map((perfume) => perfume.id))
              }
            />
            {t.selectVisible}
          </label>
          {found.length === 0 && <p>{es.collection.noResults}</p>}
          <ul className="admin__scroll">
            {found.map((perfume) => (
              <Review
                key={perfume.id}
                perfume={perfume}
                checked={chosen.includes(perfume.id)}
                onCheck={() => toggle(perfume.id)}
              />
            ))}
          </ul>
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
    </details>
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
          <NotifySettings admin />
          <AdminAppeals />
        </>
      )}

      {data && (
        <>
          {/* Con algo pendiente la tarjeta se pone en color para que no se pase */}
          <section className={alerts.length ? 'card admin__alert' : 'card'}>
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

          <AdminFeedback />

          <AdminUsers />

          <AdminErrors />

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
