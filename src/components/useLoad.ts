import { useEffect, useState } from 'react'

/** Carga datos al montar la pantalla. data es undefined mientras tanto. */
export function useLoad<T>(load: () => Promise<T>, key = '') {
  const [state, setState] = useState<{ key: string; data?: T; failed?: boolean }>()

  useEffect(() => {
    let active = true // evita actualizar si la pantalla ya cambió
    load().then(
      (data) => active && setState({ key, data }),
      () => active && setState({ key, failed: true }),
    )
    return () => {
      active = false
    }
    // Solo se vuelve a cargar si cambia la clave; "load" se crea en cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return state?.key === key ? state : undefined
}
