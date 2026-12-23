import { useState } from 'react'
import { Link } from 'react-router'
import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { PhotosLink } from '../components/PhotosLink.tsx'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { buyWish, listWishlist, removeWish } from '../services/collection.ts'

const t = es.wishlist

/** Perfumes que me gustaron y quiero comprar. */
export function WishlistPage() {
  const state = useLoad(listWishlist)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const items = state?.data

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch {
      setError(es.auth.errors.generic)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="screen">
      <ScreenTitle title={es.addMenu.wishlist} />
      {!state && <p role="status">{es.auth.loading}</p>}
      {state?.failed && <p role="alert">{es.perfume.errors.load}</p>}
      {items && (
        <Link className="button-primary" to="/agregar?lista=wishlist">
          {t.add}
        </Link>
      )}
      {items?.length === 0 && <p>{t.empty}</p>}
      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}
      <ul className="wishlist">
        {items?.map((item) => (
          <li className="card" key={item.id}>
            <span data-family={item.perfumes.familias[0]}>
              <BottleIllustration />
            </span>
            <span className="perfume-card__brand">{item.perfumes.marca}</span>
            <strong>{item.perfumes.nombre}</strong>
            <PhotosLink marca={item.perfumes.marca} nombre={item.perfumes.nombre} />
            <button
              className="button-primary"
              type="button"
              disabled={busy}
              onClick={() => run(() => buyWish(item))}
            >
              {t.bought}
            </button>
            <button
              className="link-button"
              type="button"
              disabled={busy}
              onClick={() => {
                if (window.confirm(t.confirmRemove)) void run(() => removeWish(item.id))
              }}
            >
              {t.remove}
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
