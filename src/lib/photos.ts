// Rutas de las fotos guardadas en Storage. Lógica pura.

const PUBLIC = '/storage/v1/object/public/fotos/'

/** De lo que hay en la base (ruta o miniatura incrustada) a algo que se puede mostrar. */
export function photoUrl(stored: string | null, base: string) {
  if (!stored || stored.startsWith('data:')) return stored
  return base + PUBLIC + stored
}

/** La ruta del archivo de una foto que se muestra, o null si no está en Storage. */
export function photoPath(url: string | null) {
  return url?.split(PUBLIC)[1] ?? null
}

/** Extensión según el tipo de la miniatura. */
export const extensionOf = (type: string) =>
  type === 'image/png' ? 'png' : type === 'image/jpeg' ? 'jpg' : 'webp'
