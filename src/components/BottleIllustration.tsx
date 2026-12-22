/**
 * Frasco genérico dibujado en SVG.
 * La app no usa fotos de catálogo de los perfumes: cuando no haya foto del usuario
 * se muestra esta ilustración. El color lo hereda del CSS (currentColor).
 */
export function BottleIllustration() {
  return (
    // aria-hidden: es decorativo, los lectores de pantalla lo saltean
    <svg
      className="bottle"
      viewBox="0 0 80 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Tapa */}
      <path d="M26 6h28l4 6v10l-4 4H26l-4-4V12z" />
      {/* Cuello */}
      <path d="M33 26v10M47 26v10" />
      {/* Cuerpo y líquido */}
      <rect x="8" y="36" width="64" height="78" rx="12" />
      <path d="M16 52h48l-3 48q-21 5-42 0z" />
    </svg>
  )
}
