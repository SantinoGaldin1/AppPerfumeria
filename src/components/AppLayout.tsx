import { CalendarDays, LibraryBig, NotebookPen, User } from 'lucide-react'
import { Suspense, useLayoutEffect, useRef, type CSSProperties } from 'react'
import { NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import { es } from '../i18n/es.ts'
import { CollectionPage } from '../pages/CollectionPage.tsx'
import { DiaryPage } from '../pages/DiaryPage.tsx'
import { ProfilePage } from '../pages/ProfilePage.tsx'
import { TodayPage } from '../pages/TodayPage.tsx'
import { AddMenu } from './AddMenu.tsx'
import { LimitNotice } from './LimitNotice.tsx'
import { Skeleton } from './Skeleton.tsx'
import { Pager } from './Pager.tsx'
import { rememberScroll } from './useScrollMemory.ts'

// Las pantallas entre las que se desliza, en el mismo orden que la barra
const SCREENS = [
  { path: '/', element: <CollectionPage /> },
  { path: '/hoy', element: <TodayPage /> },
  { path: '/diario', element: <DiaryPage /> },
  { path: '/perfil', element: <ProfilePage /> },
]

/** Marco de las pantallas con sesión: contenido y barra de navegación inferior. */
export function AppLayout() {
  const { pathname } = useLocation()
  const index = SCREENS.findIndex((screen) => screen.path === pathname)
  const isMain = index >= 0
  const frame = useRef<HTMLDivElement>(null)
  // POP: se llegó con "Volver", así que la pantalla vuelve a donde estaba
  const back = useNavigationType() === 'POP'
  useLayoutEffect(() => {
    if (frame.current) return rememberScroll(frame.current, pathname, back)
  }, [pathname, back])
  // Columna de la barra: después de la segunda pantalla está el "+"
  const slot = index > 1 ? index + 1 : index

  return (
    <>
      {isMain ? (
        <Pager screens={SCREENS} />
      ) : (
        // El scroll queda adentro, igual que en las pantallas deslizables. Si se mueve
        // la página entera, el celular esconde sus barras y la nuestra se estira.
        <div className={back ? 'frame frame--back' : 'frame'} key={pathname} ref={frame}>
          {/* Este Suspense deja la barra puesta mientras baja la pantalla */}
          <Suspense fallback={<Skeleton />}>
            <Outlet />
          </Suspense>
        </div>
      )}
      <nav
        className="bottom-nav"
        aria-label={es.nav.label}
        // Fuera de las cuatro principales no se marca ninguna
        data-slot={isMain ? slot : undefined}
        style={{ '--slot': slot } as CSSProperties}
      >
        <NavLink to="/" end>
          <LibraryBig aria-hidden="true" />
          {es.nav.collection}
        </NavLink>
        <NavLink to="/hoy">
          <CalendarDays aria-hidden="true" />
          {es.nav.today}
        </NavLink>
        <AddMenu />
        <NavLink to="/diario">
          <NotebookPen aria-hidden="true" />
          {es.nav.diary}
        </NavLink>
        <NavLink to="/perfil">
          <User aria-hidden="true" />
          {es.nav.profile}
        </NavLink>
      </nav>
      <LimitNotice />
    </>
  )
}
