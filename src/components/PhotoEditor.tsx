import { RotateCw } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { es } from '../i18n/es.ts'
import { resizeCrop, type Corner, type Crop } from '../lib/image.ts'
import { thumbnail } from '../services/image.ts'

const t = es.photoEditor
const SIDE = 640 // px del lienzo; al guardar se achica a miniatura
const MIN_CROP = 120
const DOUBLE_TAP = 300 // ms
const CORNERS: Corner[] = ['nw', 'ne', 'sw', 'se']
// El estado inicial: imagen entera, derecha y sin recortar
const START = {
  turns: 0,
  angle: 0,
  zoom: 1,
  offset: { x: 0, y: 0 },
  crop: { x: 0, y: 0, width: SIDE, height: SIDE } as Crop,
}

type Props = {
  source: Blob
  onSave: (photo: string) => Promise<void>
  onClose: () => void
}

/**
 * Encuadrar la foto: mover, acercar, enderezar, girar y recortar con un marco. Se guarda
 * lo que queda dentro del marco. Lo vacío es transparente (respeta los PNG sin fondo).
 */
export function PhotoEditor({ source, onSave, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  // Qué se está arrastrando: una esquina del marco o la imagen
  const drag = useRef<{ x: number; y: number; corner?: Corner }>(undefined)
  const lastTap = useRef(0)
  const [image, setImage] = useState<ImageBitmap>()
  const [view, setView] = useState(START)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { turns, angle, zoom, offset, crop } = view

  useEffect(() => {
    dialog.current?.showModal()
    createImageBitmap(source, { imageOrientation: 'from-image' }).then(setImage, () =>
      setError(es.photo.errors.badImage),
    )
  }, [source])

  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context || !image) return
    // Con zoom 1 la imagen entra entera
    const scale = (SIDE / Math.max(image.width, image.height)) * zoom
    context.resetTransform()
    context.clearRect(0, 0, SIDE, SIDE)
    context.translate(SIDE / 2 + offset.x, SIDE / 2 + offset.y)
    context.rotate(((turns * 90 + angle) * Math.PI) / 180)
    context.scale(scale, scale)
    context.drawImage(image, -image.width / 2, -image.height / 2)
  }, [image, turns, angle, zoom, offset])

  /** Mueve el marco o la imagen "dx, dy" píxeles del lienzo. */
  function move(dx: number, dy: number, corner?: Corner) {
    setView((current) =>
      corner
        ? { ...current, crop: resizeCrop(current.crop, corner, dx, dy, SIDE, MIN_CROP) }
        : {
            ...current,
            offset: { x: current.offset.x + dx, y: current.offset.y + dy },
          },
    )
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    const corner = (event.target as HTMLElement).dataset.corner as Corner | undefined
    // Dos toques seguidos en la foto: volver al encuadre inicial
    if (!corner && event.timeStamp - lastTap.current < DOUBLE_TAP) {
      setView(START)
      return
    }
    if (!corner) lastTap.current = event.timeStamp
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, corner }
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current) return
    // De píxeles de la pantalla a píxeles del lienzo
    const ratio = SIDE / event.currentTarget.clientWidth
    move(
      (event.clientX - current.x) * ratio,
      (event.clientY - current.y) * ratio,
      current.corner,
    )
    drag.current = { ...current, x: event.clientX, y: event.clientY }
  }

  // Las esquinas también se manejan con las flechas del teclado
  function handleKey(event: KeyboardEvent, corner: Corner) {
    const step = 20
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const delta = moves[event.key]
    if (!delta) return
    event.preventDefault()
    move(...delta, corner)
  }

  async function save() {
    setBusy(true)
    setError('')
    try {
      const cut = document.createElement('canvas')
      cut.width = Math.round(crop.width)
      cut.height = Math.round(crop.height)
      cut
        .getContext('2d')!
        .drawImage(canvas.current!, -Math.round(crop.x), -Math.round(crop.y))
      await onSave(await thumbnail(cut.toDataURL('image/png')))
      onClose()
    } catch {
      setError(es.auth.errors.generic)
      setBusy(false)
    }
  }

  const percent = (value: number) => `${(value / SIDE) * 100}%`
  const frame = {
    left: percent(crop.x),
    top: percent(crop.y),
    width: percent(crop.width),
    height: percent(crop.height),
  }

  return (
    <dialog className="sheet editor" ref={dialog} aria-label={t.title} onClose={onClose}>
      <div className="sheet__body">
        <h2>{t.title}</h2>
        <div
          className="editor__stage"
          onPointerDown={start}
          onPointerMove={follow}
          onPointerUp={() => (drag.current = undefined)}
          onPointerCancel={() => (drag.current = undefined)}
        >
          <canvas ref={canvas} width={SIDE} height={SIDE} />
          {/* Sombra de lo que se recorta, contenida dentro de la foto */}
          <div className="editor__shade">
            <div style={frame} />
          </div>
          <div className="editor__crop" style={frame}>
            {CORNERS.map((corner) => (
              <button
                type="button"
                key={corner}
                className={`editor__handle editor__handle--${corner}`}
                data-corner={corner}
                aria-label={t.corners[corner]}
                onKeyDown={(event) => handleKey(event, corner)}
              />
            ))}
          </div>
        </div>
        <p>{t.hint}</p>
        <label>
          {t.zoom}
          <input
            type="range"
            min="0.5"
            max="4"
            step="0.05"
            value={zoom}
            onChange={(event) => setView({ ...view, zoom: Number(event.target.value) })}
          />
        </label>
        <label>
          {t.straighten}
          <input
            type="range"
            min="-45"
            max="45"
            value={angle}
            onChange={(event) => setView({ ...view, angle: Number(event.target.value) })}
          />
        </label>
        <button
          className="button-secondary"
          type="button"
          onClick={() => setView({ ...view, turns: (turns + 1) % 4 })}
        >
          <RotateCw aria-hidden="true" /> {t.rotate}
        </button>
        {error && (
          <p className="auth__error" role="alert">
            {error}
          </p>
        )}
        <div className="editor__actions">
          <button className="button-secondary" type="button" onClick={onClose}>
            {t.cancel}
          </button>
          <button
            className="button-primary"
            type="button"
            disabled={!image || busy}
            onClick={save}
          >
            {busy ? es.auth.loading : es.perfume.save}
          </button>
        </div>
      </div>
    </dialog>
  )
}
