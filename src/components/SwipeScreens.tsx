import { useRef, type ReactNode, type TouchEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { swipeTarget, TABS } from '../lib/tabs.ts'

// Lo que ya se desliza o se usa arrastrando el dedo no debe cambiar de pantalla
const OWN_GESTURE = 'input, textarea, .filters, .carousel'

type Drag = { x: number; y: number; dx: number; horizontal?: boolean }

/** Cambiar entre las pantallas principales deslizando el dedo. */
export function SwipeScreens({ children }: { children: ReactNode }) {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const drag = useRef<Drag>(undefined)

  function start({ touches, target, currentTarget }: TouchEvent<HTMLDivElement>) {
    const ignore =
      !TABS.includes(pathname) ||
      touches.length > 1 ||
      (target as Element).closest(OWN_GESTURE)
    drag.current = ignore
      ? undefined
      : { x: touches[0].clientX, y: touches[0].clientY, dx: 0 }
    currentTarget.style.transition = ''
  }

  // La pantalla sigue al dedo mientras se arrastra
  function move({ touches, currentTarget }: TouchEvent<HTMLDivElement>) {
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
    const free = swipeTarget(pathname, Math.sign(dx) * 1000)
    currentTarget.style.transform = `translateX(${free ? dx : dx / 4}px)`
  }

  async function end({ currentTarget: screen }: TouchEvent<HTMLDivElement>) {
    const dx = drag.current?.dx ?? 0
    drag.current = undefined
    if (!dx) return
    const next = swipeTarget(pathname, dx)
    screen.style.transition = 'transform 160ms ease-out'
    if (!next) {
      screen.style.transform = ''
      return
    }
    screen.style.transform = `translateX(${dx < 0 ? -100 : 100}%)`
    await new Promise((done) => setTimeout(done, 160))
    await navigate(next, { state: { enter: dx < 0 ? 'right' : 'left' } })
  }

  const enter = (state as { enter?: string } | null)?.enter

  return (
    <div className="swipe">
      {/* key: cada pantalla arranca sin el desplazamiento de la anterior */}
      <div
        key={pathname}
        className={`swipe__screen ${enter ? `swipe__screen--${enter}` : ''}`}
        onTouchStart={start}
        onTouchMove={move}
        onTouchEnd={end}
        onTouchCancel={end}
      >
        {children}
      </div>
    </div>
  )
}
