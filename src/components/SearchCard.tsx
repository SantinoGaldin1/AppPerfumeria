import { Sparkles } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { es } from '../i18n/es.ts'

const t = es.photo

type Props = {
  /** La última foto, si ya se sacó una */
  file?: File
  onSearch: (file: File) => void
}

/** "¿No lo encontrás? Buscar con IA" (wireframe 04). */
export function SearchCard({ file, onSearch }: Props) {
  const content = (
    <>
      <Sparkles aria-hidden="true" />
      {t.search}
    </>
  )

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0]
    event.target.value = ''
    if (picked) onSearch(picked)
  }

  return (
    <div className="search-card">
      <p>{t.searchHint}</p>
      {file ? (
        <button
          className="button-secondary photo__button"
          type="button"
          onClick={() => onSearch(file)}
        >
          {content}
        </button>
      ) : (
        // Sin foto todavía: el celular deja elegir entre cámara y galería
        <label className="button-secondary photo__button">
          {content}
          <input type="file" accept="image/*" onChange={handleChange} />
        </label>
      )}
    </div>
  )
}
