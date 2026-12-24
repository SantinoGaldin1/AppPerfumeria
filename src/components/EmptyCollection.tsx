import { Camera, ChevronRight, ListChecks, Images } from 'lucide-react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { BottleIllustration } from './BottleIllustration.tsx'

const t = es.collection

/** Colección vacía: las tres formas de cargarla, la más rápida primero. */
export function EmptyCollection() {
  const ways = [
    { to: '/agregar-varios', Icon: ListChecks, ...t.ways.catalog },
    { to: '/agregar-varios?foto', Icon: Images, ...t.ways.shelf },
    { to: '/agregar', Icon: Camera, ...t.ways.single },
  ]
  return (
    <div className="empty">
      <BottleIllustration />
      <h2>{t.emptyTitle}</h2>
      <p>{t.emptyText}</p>
      <ul className="ways">
        {ways.map(({ to, Icon, title, text }) => (
          <li key={to}>
            <Link to={to}>
              <Icon aria-hidden="true" />
              <span>
                <strong>{title}</strong>
                <small>{text}</small>
              </span>
              <ChevronRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
