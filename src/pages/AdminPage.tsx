import { useState, type FormEvent } from 'react'
import { BackLink } from '../components/BackLink.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { adminAlerts, AI_CAPS, DB_LIMIT_BYTES } from '../lib/admin.ts'
import {
  approvePerfume,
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

function Review({ perfume }: { perfume: Pending }) {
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
    void run(async () => (await approvePerfume(perfume.id, marca, nombre), t.approved))
  }

  return (
    <li className="card">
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
        <small>{t.savedBy(perfume.usos, perfume.concentracion)}</small>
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
    </li>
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

          {data.populares.length > 0 && (
            <section className="card">
              <h2>{t.popular}</h2>
              <ol>
                {data.populares.map((item) => (
                  <li key={`${item.marca} ${item.nombre}`}>
                    {item.marca} {item.nombre} ({item.veces})
                  </li>
                ))}
              </ol>
            </section>
          )}

          <h2>{t.review}</h2>
          {pending?.length === 0 && <p>{t.nothingToReview}</p>}
          <ul>
            {pending?.map((perfume) => (
              <Review key={perfume.id} perfume={perfume} />
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
