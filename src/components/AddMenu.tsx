import { Camera, Ellipsis, Heart, Plus } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { es } from '../i18n/es.ts'

const t = es.addMenu

/** Botón "+" de la barra: abre en abanico las acciones rápidas. */
export function AddMenu() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const camera = useRef<HTMLInputElement>(null)
  // Abierto solo en la pantalla donde se abrió: al cambiar de pantalla se cierra
  const [openAt, setOpenAt] = useState<string>()
  const open = openAt === pathname
  const close = () => setOpenAt(undefined)

  function takePhoto() {
    close()
    // La cámara solo se puede abrir justo en el toque del usuario. Si la cancela,
    // queda en Agregar, con la galería y la carga manual a mano
    camera.current?.click()
    void navigate('/agregar')
  }

  function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const photo = event.target.files?.[0]
    event.target.value = ''
    if (photo) void navigate('/agregar', { replace: true, state: { photo } })
  }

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
        <button className="add-menu__item" type="button" onClick={takePhoto}>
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
        {/* Tercer lugar reservado: todavía sin función */}
        <button className="add-menu__item" type="button" disabled>
          {t.soon}
          <span>
            <Ellipsis aria-hidden="true" />
          </span>
        </button>
        <input
          ref={camera}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhoto}
          hidden
        />
      </div>
    </>
  )
}
