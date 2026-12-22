import { ExternalLink } from 'lucide-react'
import { es } from '../i18n/es.ts'

/** Abre Google Imágenes para comparar. La app no muestra fotos de terceros. */
export function PhotosLink({ marca, nombre }: { marca: string; nombre: string }) {
  const search = encodeURIComponent(`${marca} ${nombre} perfume`)

  return (
    <a
      className="button-secondary photos-link"
      href={`https://www.google.com/search?tbm=isch&q=${search}`}
      target="_blank"
      rel="noreferrer"
    >
      <ExternalLink aria-hidden="true" />
      {es.confirm.seePhotos}
    </a>
  )
}
