import { es } from '../i18n/es.ts'

/** Silueta de lo que está por aparecer, mientras carga. */
export function Skeleton({ kind = 'list' }: { kind?: 'grid' | 'list' }) {
  return (
    <div
      className={`skeleton skeleton--${kind}`}
      role="status"
      aria-label={es.auth.loading}
    >
      {Array.from({ length: kind === 'grid' ? 4 : 3 }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  )
}
