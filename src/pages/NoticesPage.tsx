import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { BackLink } from '../components/BackLink.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { cache } from '../lib/cache.ts'
import { appeal, loadNotices, markRead } from '../services/notices.ts'

const t = es.notices

/** Formulario para pedir que levanten la suspensión. */
function Appeal() {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function send(event: FormEvent) {
    event.preventDefault()
    if (message.trim().length < 10) return setError(t.appealShort)
    setBusy(true)
    const problem = await appeal(message)
    setError(problem === 'limit' ? t.appealLimit : problem ? es.auth.errors.generic : '')
    setBusy(false)
  }

  return (
    <form className="notices__appeal" onSubmit={send}>
      <label>
        {t.appealLabel}
        <textarea
          className="input"
          rows={3}
          maxLength={500}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>
      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}
      <button className="button-primary" type="submit" disabled={busy}>
        {t.appealSend}
      </button>
    </form>
  )
}

/** Los avisos de la campanita. */
export function NoticesPage() {
  const data = useLoad(loadNotices)?.data

  // Al entrar quedan leídos; el número de la campanita se actualiza al salir
  const unread = data?.notices.some((notice) => !notice.leido)
  useEffect(() => {
    if (unread) void markRead().then(() => cache.refresh())
  }, [unread])

  // Estando suspendido ya se ve la tarjeta grande: no se repite en la lista
  const shown = data?.notices.filter(
    (notice) => !(data.status?.suspendido && notice.tipo === 'suspendido'),
  )

  const empty =
    data &&
    !data.notices.length &&
    !data.outdated &&
    !data.noCity &&
    !data.status?.suspendido

  return (
    <main className="screen notices">
      <BackLink to="/" />
      <h1>{t.title}</h1>
      {!data && <Skeleton />}
      {empty && <p>{t.empty}</p>}

      <ul>
        {data?.outdated && (
          <li className="card">
            <strong>🚀 {t.update}</strong>
            <button
              className="button-primary"
              type="button"
              onClick={() => window.location.reload()}
            >
              {t.updateButton}
            </button>
          </li>
        )}
        {data?.status?.suspendido && (
          <li className="card notices__warning">
            <strong>⛔ {t.types.suspendido}</strong>
            <p>{t.suspendedText}</p>
            {data.status.apelacion_pendiente ? <p>{t.appealWaiting}</p> : <Appeal />}
          </li>
        )}
        {data?.noCity && (
          <li className="card">
            <strong>📍 {t.noCity}</strong>
            <Link className="button-secondary" to="/perfil">
              {es.today.addLocation}
            </Link>
          </li>
        )}
        {shown?.map((notice) => (
          <li className={notice.leido ? 'card' : 'card notices__new'} key={notice.id}>
            <strong>
              {t.icons[notice.tipo]} {t.types[notice.tipo]}
            </strong>
            {notice.datos.perfume && <p>{notice.datos.perfume}</p>}
            {notice.tipo === 'apelacion_nueva' && (
              <Link className="button-secondary" to="/admin">
                {es.admin.title}
              </Link>
            )}
            <small>{new Date(notice.creado_en).toLocaleDateString('es-AR')}</small>
          </li>
        ))}
      </ul>
    </main>
  )
}
