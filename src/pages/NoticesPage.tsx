import {
  BadgeCheck,
  Ban,
  CircleCheck,
  CircleX,
  Clock,
  Inbox,
  MapPin,
  Rocket,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { BackLink } from '../components/BackLink.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { cache } from '../lib/cache.ts'
import { timeAgo } from '../lib/notices.ts'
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

// Ícono y color de cada tipo de aviso
const LOOK = {
  suspendido: { icon: Ban, tone: 'red' },
  reactivado: { icon: CircleCheck, tone: 'green' },
  apelacion_rechazada: { icon: CircleX, tone: 'red' },
  apelacion_nueva: { icon: Inbox, tone: 'gold' },
  perfume_aprobado: { icon: BadgeCheck, tone: 'purple' },
} as const

type ItemProps = {
  icon: LucideIcon
  tone: 'gold' | 'red' | 'green' | 'purple'
  title: string
  time?: string
  /** Todavía sin leer */
  fresh?: boolean
  children?: ReactNode
}

/** Un aviso: ícono en un círculo de color, título, hora y lo que haga falta debajo. */
function Item({ icon: Icon, tone, title, time, fresh, children }: ItemProps) {
  return (
    <li className={`notice notice--${tone}${fresh ? ' notice--new' : ''}`}>
      <span className="notice__icon" aria-hidden="true">
        <Icon />
      </span>
      <div className="notice__body">
        <strong>{title}</strong>
        {time && <small>{time}</small>}
        {children}
      </div>
    </li>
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
          <Item tone="gold" icon={Rocket} title={t.update} fresh>
            <button
              className="button-primary"
              type="button"
              onClick={() => window.location.reload()}
            >
              {t.updateButton}
            </button>
          </Item>
        )}
        {data?.status?.suspendido && (
          <Item tone="red" icon={Ban} title={t.types.suspendido}>
            <p>{t.suspendedText}</p>
            {data.status.apelacion_pendiente ? (
              <div className="notice__waiting" role="status">
                <Clock aria-hidden="true" />
                <span>
                  <strong>{t.appealWaitingTitle}</strong>
                  {t.appealWaiting}
                </span>
              </div>
            ) : (
              <Appeal />
            )}
          </Item>
        )}
        {data?.noCity && (
          <Item tone="purple" icon={MapPin} title={t.noCity}>
            <Link className="button-secondary" to="/perfil">
              {es.today.addLocation}
            </Link>
          </Item>
        )}
        {shown?.map((notice) => (
          <Item
            key={notice.id}
            {...LOOK[notice.tipo]}
            title={t.types[notice.tipo]}
            time={timeAgo(notice.creado_en)}
            fresh={!notice.leido}
          >
            {notice.datos.perfume && <p>{notice.datos.perfume}</p>}
            {notice.tipo === 'apelacion_nueva' && (
              <Link className="button-secondary" to="/admin">
                {es.admin.title}
              </Link>
            )}
          </Item>
        ))}
      </ul>
    </main>
  )
}
