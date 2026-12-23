// Orden de las pantallas principales: el mismo de la barra de abajo.
export const TABS = ['/', '/hoy', '/diario', '/perfil']

const MIN_SWIPE = 60 // px: menos que esto es un toque o un temblor del dedo

/**
 * A qué pantalla lleva un deslizamiento de "dx" píxeles (negativo = hacia la
 * izquierda, o sea la siguiente). undefined si no hay que cambiar.
 */
export function swipeTarget(path: string, dx: number): string | undefined {
  const index = TABS.indexOf(path)
  if (index < 0 || Math.abs(dx) < MIN_SWIPE) return undefined
  return TABS[index + (dx < 0 ? 1 : -1)]
}
