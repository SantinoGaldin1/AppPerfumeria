import { Bell as BellIcon } from 'lucide-react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { loadNotices, unreadCount } from '../services/notices.ts'
import { useLoad } from './useLoad.ts'

/** Campanita con la cantidad de avisos sin leer. */
export function Bell() {
  const data = useLoad(loadNotices)?.data
  const count = data ? unreadCount(data) : 0

  return (
    <Link className="bell" to="/avisos" aria-label={es.notices.open(count)}>
      <BellIcon aria-hidden="true" />
      {count > 0 && <span aria-hidden="true">{count > 9 ? '9+' : count}</span>}
    </Link>
  )
}
