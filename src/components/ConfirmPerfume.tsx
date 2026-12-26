import { useRef, useState, type ReactNode } from 'react'
import { es } from '../i18n/es.ts'
import type { CatalogPerfume } from '../services/collection.ts'
import { IntensityBar } from './IntensityBar.tsx'
import { PerfumeArt } from './PerfumeArt.tsx'
import { PhotosLink } from './PhotosLink.tsx'
import { ResultPhoto } from './ResultPhoto.tsx'

const t = es.confirm

type Candidate = Pick<
  CatalogPerfume,
  'marca' | 'nombre' | 'concentracion' | 'familias' | 'acordes' | 'intensidad'
> & {
  forma?: string
  color?: string
  /** Aviso sobre este candidato, por ejemplo que ya está en la colección */
  notice?: string
}

type Props = {
  candidates: Candidate[]
  /** La foto que sacó el usuario, recortada al frasco */
  photo: string
  onRotate: () => void
  /** Elegir entre la foto y el dibujo, debajo de la foto */
  artChoice?: ReactNode
  /** Si viene, se puede quitar el fondo de la foto */
  onEdit?: (photo: string) => void
  /** Devuelve el mensaje de error, o null si guardó */
  onYes: (index: number) => Promise<string | null>
  onManual: () => void
  /** Si viene, ofrece además buscar con IA */
  onSearch?: () => void
}

/** "¿Es este tu perfume?" (wireframe 02), con los candidatos en tarjetas deslizables. */
export function ConfirmPerfume(props: Props) {
  const { candidates, photo, onRotate, onEdit, onYes, onManual, onSearch } = props
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [current, setCurrent] = useState(0)
  const list = useRef<HTMLUListElement>(null)
  const several = candidates.length > 1

  async function confirm(index: number) {
    setSending(true)
    setError(null)
    try {
      setError(await onYes(index))
    } catch {
      setError(es.auth.errors.generic)
    } finally {
      setSending(false)
    }
  }

  // Marca qué tarjeta quedó a la vista al deslizar
  function handleScroll() {
    const { scrollLeft, scrollWidth, clientWidth } = list.current!
    const max = scrollWidth - clientWidth
    setCurrent(max ? Math.round((scrollLeft / max) * (candidates.length - 1)) : 0)
  }

  // Los números permiten cambiar de tarjeta sin deslizar (PC o teclado)
  function show(index: number) {
    list.current!.children[index].scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    })
  }

  return (
    <div className="confirm">
      <h2>{t.title}</h2>
      {/* Sin foto cuando se buscó por nombre */}
      {photo && <ResultPhoto photo={photo} onRotate={onRotate} onEdit={onEdit} />}
      {props.artChoice}
      {several && <p className="confirm__count">{t.swipe(candidates.length)}</p>}

      <ul className="carousel" ref={list} onScroll={handleScroll}>
        {candidates.map((perfume, index) => {
          const tags = perfume.acordes.length
            ? perfume.acordes
            : perfume.familias.map((family) => es.perfume.familyNames[family])
          return (
            <li className="card confirm__card" key={index}>
              <PerfumeArt
                family={perfume.familias[0]}
                seed={perfume.marca}
                shape={perfume.forma}
                color={perfume.color || undefined}
              />
              <span className="perfume-card__brand">{perfume.marca}</span>
              <h3>{perfume.nombre}</h3>
              {perfume.concentracion && <p>{perfume.concentracion}</p>}
              <ul className="confirm__tags">
                {tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <IntensityBar intensity={perfume.intensidad} />
              {perfume.notice && <p role="status">{perfume.notice}</p>}
              {/* Empuja los botones al fondo para que queden alineados */}
              <div className="confirm__actions">
                <PhotosLink marca={perfume.marca} nombre={perfume.nombre} />
                <button
                  className="button-primary"
                  type="button"
                  onClick={() => confirm(index)}
                  disabled={sending}
                >
                  {sending ? es.auth.loading : t.yes}
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {several && (
        <div className="confirm__dots">
          {candidates.map((_, index) => (
            <button
              type="button"
              key={index}
              aria-label={t.count(index + 1, candidates.length)}
              aria-current={index === current}
              onClick={() => show(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}
      <button className="button-secondary" type="button" onClick={onManual}>
        {several ? t.none : t.notThis}
      </button>
      {onSearch && (
        <button className="link-button" type="button" onClick={onSearch}>
          {es.photo.notThis}
        </button>
      )}
    </div>
  )
}
