import {
  ChevronRight,
  CircleHelp,
  FileText,
  Gauge,
  KeyRound,
  LogOut,
  Shield,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ConfirmButton } from '../components/ConfirmButton.tsx'
import { DeleteAccount } from '../components/DeleteAccount.tsx'
import { DemoChip } from '../components/DemoChip.tsx'
import { LocationForm } from '../components/LocationForm.tsx'
import { NotifySettings } from '../components/NotifySettings.tsx'
import { ProfileEditor } from '../components/ProfileEditor.tsx'
import { ReportForm } from '../components/ReportForm.tsx'
import { useLoad } from '../components/useLoad.ts'
import { useSession } from '../components/useSession.ts'
import { es } from '../i18n/es.ts'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { cache } from '../lib/cache.ts'
import { prefersDrawings, setPrefersDrawings } from '../lib/preferences.ts'
import { signOut } from '../services/auth.ts'
import { listCollection, listWishlist } from '../services/collection.ts'
import { listUses } from '../services/diary.ts'
import { getProfile } from '../services/profile.ts'
import { isAdmin } from '../services/admin.ts'
import { isDemo } from '../services/demo.ts'

const t = es.profile

/** Cuenta del usuario: resumen, ciudad, cómo se ve la colección y opciones. */
export function ProfilePage() {
  const session = useSession()
  const items = useLoad(listCollection)?.data
  const wishes = useLoad(listWishlist)?.data
  const uses = useLoad(listUses)?.data
  const [drawings, setDrawings] = useState(prefersDrawings)
  const profile = useLoad(getProfile)?.data
  const admin = useLoad(isAdmin)?.data
  const demo = isDemo()

  const email = session?.user.email ?? ''
  const name = String(
    profile?.nombre ?? session?.user.user_metadata.name ?? email.split('@')[0],
  )
  const stats = [
    { label: t.perfumes, value: items?.length, to: '/' },
    { label: es.addMenu.wishlist, value: wishes?.length, to: '/wishlist' },
    {
      label: t.days,
      value: uses && new Set(uses.map((use) => use.fecha)).size,
      to: '/diario',
    },
  ]
  // La familia que más se repite en la colección
  const families = items?.flatMap((item) => item.perfumes.familias) ?? []
  const count = (family: string) => families.filter((other) => other === family).length
  const favorite = [...families].sort((a, b) => count(b) - count(a))[0]

  function choose(value: boolean) {
    setPrefersDrawings(value)
    setDrawings(value)
    cache.refresh() // la colección ya está abierta: que se vuelva a dibujar
  }

  return (
    <main className="screen profile">
      <ScreenTitle title={es.nav.profile} />
      <DemoChip />

      <header className="profile__header">
        <div className="profile__photo">
          <span className="profile__avatar" aria-hidden="true">
            {profile?.foto ? (
              <img src={profile.foto} alt="" />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </span>
          <ProfileEditor name={name} photo={profile?.foto} />
        </div>
        <h2>{name}</h2>
        <p>{email}</p>
        {favorite && (
          <p className="profile__tag">
            <Sparkles aria-hidden="true" />
            {t.style(es.perfume.familyNames[favorite])}
          </p>
        )}
      </header>

      <ul className="profile__stats">
        {stats.map(({ label, value, to }) => (
          <li key={label}>
            <Link className="card" to={to}>
              <strong>{value ?? '·'}</strong>
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <LocationForm />

      {!demo && <NotifySettings />}

      <section className="card">
        <h2>{t.viewTitle}</h2>
        <div className="today__presence" role="group" aria-label={t.viewTitle}>
          {[false, true].map((value) => (
            <button
              type="button"
              key={String(value)}
              aria-pressed={drawings === value}
              onClick={() => choose(value)}
            >
              {value ? t.drawings : t.photos}
            </button>
          ))}
        </div>
      </section>

      <nav className="card profile__menu" aria-label={t.account}>
        {[
          ...(admin ? [{ to: '/admin', label: es.admin.title, Icon: Gauge }] : []),
          ...(demo
            ? []
            : [{ to: '/cambiar-clave', label: es.auth.changeTitle, Icon: KeyRound }]),
          { to: '/preguntas', label: es.faq.title, Icon: CircleHelp },
          { to: '/terminos', label: t.terms, Icon: FileText },
          { to: '/privacidad', label: t.privacy, Icon: Shield },
        ].map(({ to, label, Icon }) => (
          <Link key={to} to={to}>
            <Icon aria-hidden="true" />
            <span>{label}</span>
            <ChevronRight aria-hidden="true" />
          </Link>
        ))}
        <ConfirmButton
          question={t.askSignOut}
          confirm={es.auth.signOut}
          onConfirm={signOut}
        >
          <LogOut aria-hidden="true" />
          <span>{es.auth.signOut}</span>
        </ConfirmButton>
      </nav>

      {/* El administrador es quien los recibe */}
      {admin === false && <ReportForm />}

      {!demo && <DeleteAccount />}
    </main>
  )
}
