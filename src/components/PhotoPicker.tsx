import { Camera } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { es } from '../i18n/es.ts'

const t = es.photo

/** Zona para sacar o elegir la foto (wireframe 04). */
export function PhotoPicker({ onPick }: { onPick: (file: File) => void }) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // permite volver a elegir la misma foto
    if (file) onPick(file)
  }

  return (
    <div className="photo">
      <div className="photo__frame">
        <Camera aria-hidden="true" />
        <p>{t.hint}</p>
      </div>
      {/* capture abre la cámara directo en el celular */}
      <label className="button-primary photo__button">
        {t.take}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleChange}
        />
      </label>
      <label className="button-secondary photo__button">
        {t.gallery}
        <input type="file" accept="image/*" onChange={handleChange} />
      </label>
    </div>
  )
}
