import { Camera, Crop, Image } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { es } from '../i18n/es.ts'
import { savePhoto } from '../services/collection.ts'
import { CameraButton } from './CameraButton.tsx'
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
    <>
      <div className="photo-actions">
        <CameraButton className="button-secondary" onPhoto={setSource}>
          <Camera aria-hidden="true" />
          {es.photo.take}
        </CameraButton>
        <label className="button-secondary photo__button">
          <Image aria-hidden="true" />
          {photo ? es.perfume.changePhoto : es.perfume.addPhoto}
          <input type="file" accept="image/*" onChange={handleChange} />
        </label>
        {photo && (
          <button
            className="button-secondary"
            type="button"
            onClick={async () => setSource(await (await fetch(photo)).blob())}
          >
            <Crop aria-hidden="true" />
            {es.perfume.editPhoto}
          </button>
        )}
      </div>
      {/* Fuera de la fila de botones: sus estilos achicaban el trazo amarillo */}
      {source && (
        <PhotoEditor
          cutout
          source={source}
          onSave={(edited) => savePhoto(itemId, edited)}
          onClose={() => setSource(undefined)}
        />
      )}
    </>
  )
}
