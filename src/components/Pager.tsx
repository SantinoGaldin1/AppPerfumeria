import { useLayoutEffect, useRef, type ReactNode, type TouchEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { swipeIndex } from '../lib/swipe.ts'
import { rememberScroll } from './useScrollMemory.ts'

export type Screen = { path: string; element: ReactNode }

// Lo que ya se usa arrastrando el dedo no debe cambiar de pantalla
const OWN_GESTURE = 'input, textarea, dialog, .filters, .carousel'
const SLIDE = 'transform 180ms ease-out'

type Drag = { x: number; y: number; time: number; dx: number; horizontal?: boolean }

/**
 * Las pantallas principales, todas cargadas una al lado de la otra. Al arrastrar
 * se ve la siguiente ya armada; al tocar la barra se cambia sin animación.
 */
export function Pager({ screens }: { screens: Screen[] }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag>(undefined)
  const swiped = useRef(false)
  const index = screens.findIndex((screen) => screen.path === pathname)

  const show = (position: number, offset = 0) => {
    track.current!.style.transform = `translateX(calc(${-position * 100}% + ${offset}px))`
  }

  // Al volver de otra pantalla, cada una queda donde se la había dejado
  useLayoutEffect(() => {
    const stops = [...track.current!.children].map((child, position) =>
      rememberScroll(child as HTMLElement, screens[position].path, true),
    )
    return () => stops.forEach((stop) => stop())
  }, [screens])

  useLayoutEffect(() => {
    // Solo se anima si se llegó deslizando: desde la barra es un salto directo
    if (!swiped.current) track.current!.style.transition = 'none'
    swiped.current = false
    show(index)
  }, [index])

  function start({ touches, target }: TouchEvent) {
    const ignore = touches.length > 1 || (target as Element).closest(OWN_GESTURE)
    drag.current = ignore
      ? undefined
      : { x: touches[0].clientX, y: touches[0].clientY, time: Date.now(), dx: 0 }
  }

  function move({ touches }: TouchEvent) {
    const current = drag.current
    if (!current) return
    const dx = touches[0].clientX - current.x
    const dy = touches[0].clientY - current.y
    // El primer movimiento claro decide: deslizar de costado o hacer scroll
    if (current.horizontal === undefined) {
      if (Math.hypot(dx, dy) < 10) return
      current.horizontal = Math.abs(dx) > Math.abs(dy) * 1.5
    }
    if (!current.horizontal) return
    current.dx = dx
    // En la primera y la última ofrece resistencia: no hay nada más de ese lado
    const edge = dx > 0 ? index === 0 : index === screens.length - 1
    track.current!.style.transition = 'none'
    show(index, edge ? dx / 4 : dx)
  }

  function end() {
    const current = drag.current
    drag.current = undefined
    if (!current?.dx) return
    const next = swipeIndex(
      index,
      current.dx,
      Date.now() - current.time,
      track.current!.clientWidth,
      screens.length,
    )
    track.current!.style.transition = SLIDE
    show(next)
    if (next === index) return
    swiped.current = true
    void navigate(screens[next].path, { replace: true })
  }

  return (
    <div
      className="pager"
      onTouchStart={start}
      onTouchMove={move}
      onTouchEnd={end}
      onTouchCancel={end}
    >
      <div className="pager__track" ref={track}>
        {screens.map((screen, position) => (
          // inert: lo que no se ve no recibe foco ni lo leen los lectores de pantalla
          <div className="pager__screen" key={screen.path} inert={position !== index}>
            {screen.element}
          </div>
        ))}
      </div>
    </div>
  )
}
