// Último resultado de cada carga, para mostrar una pantalla al instante al volver
// mientras se actualiza por detrás. La clave es la función que carga.
let saved = new WeakMap<object, unknown>()
const listeners = new Set<() => void>()

export const cache = {
  get: <T>(load: () => Promise<T>) => saved.get(load) as T | undefined,
  set: (load: object, data: unknown) => void saved.set(load, data),
  /** Al cerrar sesión: que otra cuenta no vea datos ajenos. */
  clear: () => void (saved = new WeakMap()),
  /** Avisa a las pantallas abiertas que tienen que volver a cargar. */
  refresh: () => listeners.forEach((listener) => listener()),
  onRefresh(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
}
