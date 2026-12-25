import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { ConfirmButton } from '../components/ConfirmButton.tsx'
import { IntensityBar } from '../components/IntensityBar.tsx'
import { PhotosLink } from '../components/PhotosLink.tsx'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import {
  buyWish,
  listWishlist,
  removeWish,
  type CollectionItem,
} from '../services/collection.ts'

const t = es.wishlist

/** Perfumes que me gustaron y quiero comprar. */
export function WishlistPage() {
  const state = useLoad(listWishlist)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const items = state?.data
  const [selected, setSelected] = useState<CollectionItem>()
  const sheet = useRef<HTMLDialogElement>(null)

  // Se abre cuando ya está dibujado el contenido del perfume elegido
  useEffect(() => {
    if (selected) sheet.current?.showModal()
  }, [selected])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await action()
      sheet.current?.close()
    } catch {
      setError(es.auth.errors.generic)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="screen">
      <ScreenTitle title={es.addMenu.wishlist} />
      {!state && <Skeleton kind="grid" />}
      {state?.failed && <p role="alert">{es.perfume.errors.load}</p>}
      {items && (
        <Link className="button-primary" to="/agregar?lista=wishlist">
          {t.add}
        </Link>
      )}
      {items?.length === 0 && <p>{t.empty}</p>}
      {/* Grilla como la colección; las acciones aparecen al tocar un perfume */}
      <ul className="grid">
        {items?.map((item) => (
          <li key={item.id}>
            <button
              className="card perfume-card"
              type="button"
              onClick={() => {
                setError('')
                setSelected(item)
              }}
            >
              <span data-family={item.perfumes.familias[0]}>
                <BottleIllustration />
              </span>
              <span className="perfume-card__brand">{item.perfumes.marca}</span>
              <span className="perfume-card__name">{item.perfumes.nombre}</span>
              <IntensityBar intensity={item.perfumes.intensidad} />
            </button>
          </li>
        ))}
      </ul>
      {/* <dialog> del navegador: se cierra con Escape y atrapa el foco solo */}
      <dialog
        className="sheet"
        ref={sheet}
        aria-labelledby="sheet-title"
        // El "close" de la confirmación de adentro también llega acá: se ignora
        onClose={(event) =>
          event.target === event.currentTarget && setSelected(undefined)
        }
        // Tocar fuera del contenido (el fondo) también cierra
        onClick={(event) => event.target === sheet.current && sheet.current.close()}
      >
        {selected && (
          <div className="sheet__body">
            <span className="perfume-card__brand">{selected.perfumes.marca}</span>
            <h2 id="sheet-title">{selected.perfumes.nombre}</h2>
            <PhotosLink
              marca={selected.perfumes.marca}
              nombre={selected.perfumes.nombre}
            />
            <button
              className="button-primary"
              type="button"
              disabled={busy}
              onClick={() => run(() => buyWish(selected))}
            >
              {t.bought}
            </button>
            <ConfirmButton
              className="link-button"
              disabled={busy}
              question={t.confirmRemove}
              confirm={t.remove}
              onConfirm={() => void run(() => removeWish(selected.id))}
            >
              {t.remove}
            </ConfirmButton>
            {error && (
              <p className="auth__error" role="alert">
                {error}
              </p>
            )}
            <button
              className="button-secondary"
              type="button"
              onClick={() => sheet.current?.close()}
            >
              {t.close}
            </button>
          </div>
        )}
      </dialog>
    </main>
  )
}
