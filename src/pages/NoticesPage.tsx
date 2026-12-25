import {
  BadgeCheck,
  Ban,
  CheckCheck,
  CircleCheck,
  CircleX,
  Clock,
  Inbox,
  MapPin,
  Rocket,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { BackLink } from '../components/BackLink.tsx'
import { ConfirmButton } from '../components/ConfirmButton.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { timeAgo } from '../lib/notices.ts'
import { appeal, deleteNotices, loadNotices, markRead } from '../services/notices.ts'

const t = es.notices
type Filter = 'all' | 'unread' | 'read'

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
  perfume_pendiente: { icon: Inbox, tone: 'gold' },
  reporte_nuevo: { icon: Inbox, tone: 'red' },
} as const

// Los que se resuelven en el panel de administrador
const FOR_ADMIN = ['apelacion_nueva', 'perfume_pendiente', 'reporte_nuevo']

type ItemProps = {
  icon: LucideIcon
  tone: 'gold' | 'red' | 'green' | 'purple'
  title: string
  time?: string
  /** Todavía sin leer */
  fresh?: boolean
  /** Ya leído: se muestra apagado */
  read?: boolean
  /** Tocar uno sin leer lo marca como leído */
  onRead?: () => void
  children?: ReactNode
}

/** Un aviso: ícono en un círculo de color, título, hora y lo que haga falta debajo. */
function Item(props: ItemProps) {
  const { icon: Icon, tone, title, time, fresh, read, onRead, children } = props
  const state = fresh ? ' notice--new' : read ? ' notice--read' : ''
  return (
    <li className={`notice notice--${tone}${state}`} onClick={fresh ? onRead : undefined}>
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

  const [filter, setFilter] = useState<Filter>('all')
  const [failed, setFailed] = useState(false)

  async function run(action: () => Promise<void>) {
    setFailed(false)
    try {
      await action()
    } catch {
      setFailed(true)
    }
  }

  const unread = data?.notices.filter((notice) => !notice.leido).length ?? 0
  // Estando suspendido ya se ve la tarjeta grande: no se repite en la lista
  const shown = data?.notices.filter(
    (notice) =>
      !(data.status?.suspendido && notice.tipo === 'suspendido') &&
      (filter === 'all' || notice.leido === (filter === 'read')),
  )
  // Versión nueva, suspensión y ciudad siguen pendientes: no van con las leídas
  const pinned = filter !== 'read'

  const empty =
    data &&
    !shown?.length &&
    !(pinned && (data.outdated || data.noCity || data.status?.suspendido))

  return (
    <main className="screen notices">
      <BackLink to="/" />
      <h1>{t.title}</h1>
      {!data && <Skeleton />}

      {data && (
        <>
          <div className="filters" role="group" aria-label={t.filter}>
            {(['all', 'unread', 'read'] as const).map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={filter === name}
                onClick={() => setFilter(name)}
              >
                {t.filters[name]}
                {name === 'unread' && unread > 0 && ` (${unread})`}
              </button>
            ))}
          </div>
          <div className="notices__actions">
            <button
              className="button-secondary"
              type="button"
              disabled={!unread}
              onClick={() => run(() => markRead())}
            >
              <CheckCheck aria-hidden="true" /> {t.readAll}
            </button>
            <ConfirmButton
              className="notices__trash"
              disabled={!data.notices.length}
              question={t.askDelete}
              confirm={t.deleteAll}
              onConfirm={() => run(deleteNotices)}
            >
              <Trash2 aria-hidden="true" />
              <span className="visually-hidden">{t.deleteAll}</span>
            </ConfirmButton>
          </div>
        </>
      )}
      {failed && (
        <p className="auth__error" role="alert">
          {es.auth.errors.generic}
        </p>
      )}
      {empty && <p>{t.empty}</p>}

      <ul>
        {pinned && data?.outdated && (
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
        {pinned && data?.status?.suspendido && (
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
        {pinned && data?.noCity && (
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
            read={notice.leido}
            onRead={() => run(() => markRead(notice.id))}
          >
            {notice.datos.perfume && <p>{notice.datos.perfume}</p>}
            {FOR_ADMIN.includes(notice.tipo) && !notice.leido && (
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
