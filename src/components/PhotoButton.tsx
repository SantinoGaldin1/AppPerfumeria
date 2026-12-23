import { useState, type ChangeEvent } from 'react'
import { es } from '../i18n/es.ts'
import { savePhoto } from '../services/collection.ts'
import { PhotoEditor } from './PhotoEditor.tsx'

type Props = { itemId: string; photo: string | null }

/** Agregar, cambiar o encuadrar la foto de un perfume de la colección (no usa la IA). */
export function PhotoButton({ itemId, photo }: Props) {
  // La imagen que se está editando
  const [source, setSource] = useState<Blob>()

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) setSource(file)
  }

  return (
    <div className="photo-actions">
      <label className="link-button photo__button">
        {photo ? es.perfume.changePhoto : es.perfume.addPhoto}
        <input type="file" accept="image/*" onChange={handleChange} />
      </label>
      {photo && (
        <button
          className="link-button"
          type="button"
          onClick={async () => setSource(await (await fetch(photo)).blob())}
        >
          {es.perfume.editPhoto}
        </button>
      )}
      {source && (
        <PhotoEditor
          source={source}
          onSave={(edited) => savePhoto(itemId, edited)}
          onClose={() => setSource(undefined)}
        />
      )}
    </div>
  )
}
