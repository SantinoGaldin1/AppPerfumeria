import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { es } from '../i18n/es.ts'
import { BODY, isFacing, rotate, SPOTS } from '../lib/body3d.ts'

const t = es.where
const WIDTH = 360
const HEIGHT = 640
const SCALE = 3.1

type Rgb = [number, number, number]

// Los colores salen de los tokens de la app
function token(name: string): Rgb {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
}

const mix = (a: Rgb, b: Rgb, amount: number) =>
  `rgb(${a.map((value, i) => Math.round(value + (b[i] - value) * amount)).join(',')})`

function draw(context: CanvasRenderingContext2D, angle: number, glow: number) {
  const dark = token('--border-soft')
  const light = token('--accent-purple-soft')
  const gold = token('--accent-gold-light')
  const screen = (x: number, y: number) =>
    [WIDTH / 2 + x * SCALE, HEIGHT / 2 + y * SCALE] as const

  context.clearRect(0, 0, WIDTH, HEIGHT)
  // Se pinta de atrás hacia adelante: lo de adelante tapa lo de atrás
  const faces = BODY.map((face) => {
    const points = face.map((point) => rotate(point, angle))
    const depth = points.reduce((sum, point) => sum + point.z, 0) / points.length
    const [a, b, , d] = points
    const u = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z }
    const v = { x: d.x - a.x, y: d.y - a.y, z: d.z - a.z }
    const nx = u.y * v.z - u.z * v.y
    const ny = u.z * v.x - u.x * v.z
    const nz = u.x * v.y - u.y * v.x
    // Luz desde arriba y a un costado, para que se note el volumen
    const lit =
      Math.abs(nx * 0.55 - ny * 0.35 + nz * 0.76) / (Math.hypot(nx, ny, nz) || 1)
    const color = mix(dark, light, 0.05 + lit ** 2 * 0.75)
    return {
      depth,
      paint() {
        context.beginPath()
        points.forEach((point, i) => {
          const [x, y] = screen(point.x, point.y)
          if (i) context.lineTo(x, y)
          else context.moveTo(x, y)
        })
        context.closePath()
        context.fillStyle = context.strokeStyle = color
        context.fill()
        context.stroke()
      },
    }
  })

  const spots = SPOTS.filter((spot) => isFacing(spot, angle)).map((spot) => {
    const point = rotate(spot, angle)
    return {
      depth: point.z + 6, // un poco adelante de la piel
      paint() {
        const [x, y] = screen(point.x, point.y)
        const radius = 15 + glow * 5
        const halo = context.createRadialGradient(x, y, 2, x, y, radius)
        halo.addColorStop(0, mix(gold, gold, 0))
        halo.addColorStop(0.4, `rgba(${gold.join(',')},0.75)`)
        halo.addColorStop(1, `rgba(${gold.join(',')},0)`)
        context.fillStyle = halo
        context.beginPath()
        context.arc(x, y, radius, 0, Math.PI * 2)
        context.fill()
      },
    }
  })

  for (const shape of [...faces, ...spots].sort((a, b) => a.depth - b.depth)) {
    shape.paint()
  }
}

/** La silueta: gira sola hasta que se la toca; después se gira con el dedo. */
export function Mannequin() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const angle = useRef(0)
  const spinning = useRef(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const lastX = useRef<number>(undefined)
  const [view, setView] = useState<'front' | 'back'>()

  useEffect(() => {
    const context = canvas.current!.getContext('2d')!
    let frame = 0
    const loop = (time: number) => {
      if (spinning.current) angle.current += 0.008
      draw(context, angle.current, (Math.sin(time / 350) + 1) / 2)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [])

  function show(side: 'front' | 'back') {
    spinning.current = false
    angle.current = side === 'front' ? 0 : Math.PI
    setView(side)
  }

  function follow(event: PointerEvent) {
    if (lastX.current === undefined) return
    angle.current += (event.clientX - lastX.current) * 0.012
    lastX.current = event.clientX
  }

  return (
    <>
      <canvas
        ref={canvas}
        className="mannequin"
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label={t.figure}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          spinning.current = false
          lastX.current = event.clientX
          setView(undefined)
        }}
        onPointerMove={follow}
        onPointerUp={() => (lastX.current = undefined)}
        onPointerCancel={() => (lastX.current = undefined)}
      />
      {/* Para quien no arrastra: teclado o un solo toque */}
      <div className="filters mannequin__views">
        {(['front', 'back'] as const).map((side) => (
          <button
            type="button"
            key={side}
            aria-pressed={view === side}
            onClick={() => show(side)}
          >
            {t[side]}
          </button>
        ))}
      </div>
    </>
  )
}
