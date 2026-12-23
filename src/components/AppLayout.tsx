import { CalendarDays, LibraryBig, NotebookPen, Plus, User } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { es } from '../i18n/es.ts'

/** Marco de las pantallas con sesión: contenido y barra de navegación inferior. */
export function AppLayout() {
  return (
    <>
      <Outlet />
      <nav className="bottom-nav" aria-label={es.nav.label}>
        <NavLink to="/" end>
          <LibraryBig aria-hidden="true" />
          {es.nav.collection}
        </NavLink>
        <NavLink to="/hoy">
          <CalendarDays aria-hidden="true" />
          {es.nav.today}
        </NavLink>
        <NavLink to="/agregar" className="bottom-nav__add" aria-label={es.nav.add}>
          <Plus aria-hidden="true" />
        </NavLink>
        <NavLink to="/diario">
          <NotebookPen aria-hidden="true" />
          {es.nav.diary}
        </NavLink>
        <NavLink to="/perfil">
          <User aria-hidden="true" />
          {es.nav.profile}
        </NavLink>
      </nav>
    </>
  )
}
