// Recuerda hasta dónde se había bajado en cada pantalla, para volver al mismo lugar.
const positions = new Map<string, number>()
const GIVE_UP_MS = 3000 // si el contenido nunca llega a ese alto, se deja donde quede

/**
 * Sigue el scroll de una pantalla y, si restore es true, la baja hasta donde estaba.
 * Devuelve la función que deja de seguirlo.
 */
export function rememberScroll(element: HTMLElement, key: string, restore: boolean) {
  const target = restore ? (positions.get(key) ?? 0) : 0
  let stop = () => {}

  if (target > 0) {
    // El contenido puede llegar después: se reintenta mientras la pantalla crece
    const apply = () => {
      element.scrollTop = target
      if (Math.abs(element.scrollTop - target) < 2) stop()
    }
    const observer = new MutationObserver(apply)
    const timer = setTimeout(() => stop(), GIVE_UP_MS)
    stop = () => {
      observer.disconnect()
      clearTimeout(timer)
      element.removeEventListener('pointerdown', stop)
    }
    observer.observe(element, { childList: true, subtree: true })
    // Si la persona toca la pantalla, manda ella
    element.addEventListener('pointerdown', stop)
    apply()
  }

  const save = () => positions.set(key, element.scrollTop)
  element.addEventListener('scroll', save, { passive: true })
  return () => {
    stop()
    element.removeEventListener('scroll', save)
  }
}
