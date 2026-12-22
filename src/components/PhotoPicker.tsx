import type { ChangeEvent } from 'react'
import { es } from '../i18n/es.ts'
import { BottleIllustration } from './BottleIllustration.tsx'

const t = es.photo

/** Zona para sacar o elegir la foto (wireframe 04 y referencia del escáner). */
export function PhotoPicker({ onPick }: { onPick: (file: File) => void }) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // permite volver a elegir la misma foto
    if (file) onPick(file)
  }

  return (
    <div className="photo">
      {/* Dibujo de un frasco escaneándose; el texto queda para lectores de pantalla */}
      <div className="scanner" role="img" aria-label={t.hint}>
        <span className="scanner__corners" />
        <BottleIllustration />
        <span className="scanner__line" />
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
