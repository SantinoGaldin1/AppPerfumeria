import { RotateCw, Scissors } from 'lucide-react'
import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { PhotoEditor } from './PhotoEditor.tsx'

type Props = {
  photo: string
  onRotate: () => void
  /** Si viene, se puede quitar el fondo antes de guardar */
  onEdit?: (photo: string) => void
}

/** La foto del usuario, con botones para enderezarla y quitarle el fondo. */
export function ResultPhoto({ photo, onRotate, onEdit }: Props) {
  const [source, setSource] = useState<Blob>()

  return (
    <>
      <div className="result-photo">
        <img src={photo} alt={es.confirm.photoAlt} />
        <button type="button" onClick={onRotate} aria-label={es.confirm.rotate}>
          <RotateCw aria-hidden="true" />
        </button>
      </div>
      {onEdit && (
        <button
          className="button-secondary result-photo__cutout"
          type="button"
          onClick={async () => setSource(await (await fetch(photo)).blob())}
        >
          <Scissors aria-hidden="true" /> {es.photoEditor.cutout}
        </button>
      )}
      {source && (
        <PhotoEditor
          cutout
          autoMark
          source={source}
          onSave={async (edited) => onEdit?.(edited)}
          onClose={() => setSource(undefined)}
        />
      )}
    </>
  )
}
