import { useEffect, useState } from 'react'
import { cache } from '../lib/cache.ts'

type State<T> = { key: string; data?: T; failed?: boolean }

/**
 * Carga datos al montar la pantalla. Si ya se habían cargado, los muestra al
 * instante y los actualiza por detrás. Devuelve undefined solo la primera vez.
 */
export function useLoad<T>(load: () => Promise<T>, key = '') {
  const [state, setState] = useState<State<T>>()
  const [version, setVersion] = useState(0)

  useEffect(() => cache.onRefresh(() => setVersion((current) => current + 1)), [])

  useEffect(() => {
    let active = true // evita actualizar si la pantalla ya cambió
    load().then(
      (data) => {
        cache.set(load, data)
        if (active) setState({ key, data })
      },
      () => active && setState({ key, failed: true }),
    )
    return () => {
      active = false
    }
    // Solo se vuelve a cargar si cambia la clave; "load" se crea en cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version])

  if (state?.key === key) return state
  const saved = cache.get(load)
  return saved === undefined ? undefined : { key, data: saved, failed: false }
}
