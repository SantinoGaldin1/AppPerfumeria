import { useState, type ChangeEvent } from 'react'
import { es } from '../i18n/es.ts'
import { savePhoto } from '../services/collection.ts'

/** Agregar o cambiar la foto de un perfume de la colección (no usa la IA). */
export function PhotoButton({ itemId, has }: { itemId: string; has: boolean }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setFailed(false)
    try {
      await savePhoto(itemId, file)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <label className="link-button photo__button">
        {busy ? es.auth.loading : has ? es.perfume.changePhoto : es.perfume.addPhoto}
        <input type="file" accept="image/*" disabled={busy} onChange={handleChange} />
      </label>
      {failed && (
        <p className="auth__error" role="alert">
          {es.photo.errors.badImage}
        </p>
      )}
    </>
  )
}
