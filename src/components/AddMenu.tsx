import { Camera, Heart, Layers, Plus } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { es } from '../i18n/es.ts'

const t = es.addMenu

/** Botón "+" de la barra: abre en abanico las acciones rápidas. */
export function AddMenu() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // Abierto solo en la pantalla donde se abrió: al cambiar de pantalla se cierra
  const [openAt, setOpenAt] = useState<string>()
  const open = openAt === pathname
  const close = () => setOpenAt(undefined)

  return (
    <>
      {open && (
        <button
          className="add-menu__backdrop"
          type="button"
          aria-label={t.close}
          onClick={close}
        />
      )}
      <div
        className={`add-menu ${open ? 'add-menu--open' : ''}`}
        onKeyDown={(event) => event.key === 'Escape' && close()}
      >
        <button
          className="add-menu__toggle"
          type="button"
          aria-label={open ? t.close : t.open}
          aria-expanded={open}
          onClick={() => setOpenAt(open ? undefined : pathname)}
        >
          <Plus aria-hidden="true" />
        </button>
        <button
          className="add-menu__item"
          type="button"
          onClick={() => {
            close()
            // A Agregar y no directo a la cámara: ahí se elige foto, galería o IA
            void navigate('/agregar')
          }}
        >
          {t.photo}
          <span>
            <Camera aria-hidden="true" />
          </span>
        </button>
        <button
          className="add-menu__item"
          type="button"
          onClick={() => {
            close()
            void navigate('/wishlist')
          }}
        >
          {t.wishlist}
          <span>
            <Heart aria-hidden="true" />
          </span>
        </button>
        <button
          className="add-menu__item"
          type="button"
          onClick={() => {
            close()
            void navigate('/combinar')
          }}
        >
          {t.combine}
          <span>
            <Layers aria-hidden="true" />
          </span>
        </button>
      </div>
    </>
  )
}
