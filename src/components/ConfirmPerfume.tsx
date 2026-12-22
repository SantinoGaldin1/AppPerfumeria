import { ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { es } from '../i18n/es.ts'
import type { CatalogPerfume } from '../services/collection.ts'
import { BottleIllustration } from './BottleIllustration.tsx'
import { IntensityBar } from './IntensityBar.tsx'
import { ResultPhoto } from './ResultPhoto.tsx'

const t = es.confirm

type Props = {
  perfume: Pick<
    CatalogPerfume,
    'marca' | 'nombre' | 'concentracion' | 'familias' | 'acordes' | 'intensidad'
  >
  /** Aviso sobre este candidato, por ejemplo que ya está en la colección */
  notice?: string
  /** La foto que sacó el usuario, recortada al frasco */
  photo: string
  onRotate: () => void
  position: number
  total: number
  /** Devuelve el mensaje de error, o null si guardó */
  onYes: () => Promise<string | null>
  onNo: () => void
  onManual: () => void
}

/** "¿Es este tu perfume?" (wireframe 02). */
export function ConfirmPerfume(props: Props) {
  const { perfume, photo, onRotate, position, total, onYes, onNo, onManual } = props
  const { notice } = props
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const tags = perfume.acordes.length
    ? perfume.acordes
    : perfume.familias.map((family) => es.perfume.familyNames[family])
  const search = encodeURIComponent(`${perfume.marca} ${perfume.nombre} perfume`)

  async function confirm() {
    setSending(true)
    setError(null)
    try {
      setError(await onYes())
    } catch {
      setError(es.auth.errors.generic)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="confirm">
      {total > 1 && <p className="confirm__count">{t.count(position, total)}</p>}
      <h2>{t.title}</h2>
      <ResultPhoto photo={photo} onRotate={onRotate} />
      <div className="card confirm__card">
        <span data-family={perfume.familias[0]}>
          <BottleIllustration />
        </span>
        <span className="perfume-card__brand">{perfume.marca}</span>
        <h3>{perfume.nombre}</h3>
        {perfume.concentracion && <p>{perfume.concentracion}</p>}
        <ul className="confirm__tags">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <IntensityBar intensity={perfume.intensidad} />
        {notice && <p role="status">{notice}</p>}
      </div>
      <a
        className="button-secondary confirm__button"
        href={`https://www.google.com/search?tbm=isch&q=${search}`}
        target="_blank"
        rel="noreferrer"
      >
        <ExternalLink aria-hidden="true" />
        {t.seePhotos}
      </a>
      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}
      <button
        className="button-primary"
        type="button"
        onClick={confirm}
        disabled={sending}
      >
        {sending ? es.auth.loading : t.yes}
      </button>
      <button
        className="button-secondary"
        type="button"
        onClick={onNo}
        disabled={sending}
      >
        {position < total ? t.next : t.no}
      </button>
      <button className="link-button" type="button" onClick={onManual}>
        {t.manual}
      </button>
    </div>
  )
}
