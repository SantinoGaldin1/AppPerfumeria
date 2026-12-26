import { es } from '../i18n/es.ts'

type Props = {
  drawing: boolean
  onChange: (drawing: boolean) => void
}

const t = es.look

/** Para un perfume puntual: mostrar la foto propia o el frasco dibujado. */
export function ArtChoice({ drawing, onChange }: Props) {
  return (
    <div className="art-choice">
      <span>{t.choose}</span>
      <div className="today__presence" role="group" aria-label={t.choose}>
        {[false, true].map((value) => (
          <button
            type="button"
            key={String(value)}
            aria-pressed={drawing === value}
            onClick={() => onChange(value)}
          >
            {value ? t.drawing : t.photo}
          </button>
        ))}
      </div>
    </div>
  )
}
