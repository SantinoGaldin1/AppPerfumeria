import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'

export type Screen = { path: string; element: ReactNode }

/**
 * Las pantallas principales, todas cargadas una al lado de la otra. El deslizamiento
 * es el del navegador (scroll-snap): sigue al dedo y se ve la siguiente ya armada.
 */
export function Pager({ screens }: { screens: Screen[] }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const pager = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(undefined)
  const mounted = useRef(false)
  const index = screens.findIndex((screen) => screen.path === pathname)

  // Al tocar la barra (o al entrar) se va a la pantalla de esa dirección
  useLayoutEffect(() => {
    const element = pager.current!
    const left = index * element.clientWidth
    if (Math.abs(element.scrollLeft - left) > 2) {
      element.scrollTo({ left, behavior: mounted.current ? 'smooth' : 'instant' })
    }
    mounted.current = true

    const realign = () => element.scrollTo({ left: index * element.clientWidth })
    window.addEventListener('resize', realign)
    return () => window.removeEventListener('resize', realign)
  }, [index])

  useEffect(() => () => clearTimeout(timer.current), [])

  // Cuando el deslizamiento se acomoda en una pantalla, se actualiza la dirección
  function handleScroll() {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const element = pager.current!
      const position = element.scrollLeft / element.clientWidth
      const settled = Math.round(position)
      if (Math.abs(position - settled) > 0.01 || settled === index) return
      void navigate(screens[settled].path, { replace: true })
    }, 80)
  }

  return (
    <div className="pager" ref={pager} onScroll={handleScroll}>
      {screens.map((screen, position) => (
        // inert: lo que no se ve no recibe foco ni lo leen los lectores de pantalla
        <div className="pager__screen" key={screen.path} inert={position !== index}>
          {screen.element}
        </div>
      ))}
    </div>
  )
}
