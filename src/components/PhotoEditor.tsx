import { RotateCw } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { es } from '../i18n/es.ts'
import { thumbnail } from '../services/image.ts'

const t = es.photoEditor
const SIDE = 640 // px del lienzo; al guardar se achica a miniatura

type Props = {
  source: Blob
  onSave: (photo: string) => Promise<void>
  onClose: () => void
}

/**
 * Encuadrar la foto: arrastrar para mover, acercar, enderezar y girar. El lienzo que se ve
 * es el que se guarda. Lo que queda vacío es transparente (respeta los PNG sin fondo).
 */
export function PhotoEditor({ source, onSave, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number }>(undefined)
  const [image, setImage] = useState<ImageBitmap>()
  const [turns, setTurns] = useState(0)
  const [angle, setAngle] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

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

  function drag(event: PointerEvent<HTMLCanvasElement>) {
    if (!last.current) return
    // De píxeles de la pantalla a píxeles del lienzo
    const ratio = SIDE / event.currentTarget.clientWidth
    const dx = (event.clientX - last.current.x) * ratio
    const dy = (event.clientY - last.current.y) * ratio
    last.current = { x: event.clientX, y: event.clientY }
    setOffset(({ x, y }) => ({ x: x + dx, y: y + dy }))
  }

  async function save() {
    setBusy(true)
    setError('')
    try {
      await onSave(await thumbnail(canvas.current!.toDataURL('image/png')))
      onClose()
    } catch {
      setError(es.auth.errors.generic)
      setBusy(false)
    }
  }

  return (
    <dialog className="sheet editor" ref={dialog} aria-label={t.title} onClose={onClose}>
      <div className="sheet__body">
        <h2>{t.title}</h2>
        <canvas
          ref={canvas}
          width={SIDE}
          height={SIDE}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            last.current = { x: event.clientX, y: event.clientY }
          }}
          onPointerMove={drag}
          onPointerUp={() => (last.current = undefined)}
          onPointerCancel={() => (last.current = undefined)}
        />
        <p>{t.hint}</p>
        <label>
          {t.zoom}
          <input
            type="range"
            min="0.5"
            max="4"
            step="0.05"
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
          />
        </label>
        <label>
          {t.straighten}
          <input
            type="range"
            min="-45"
            max="45"
            value={angle}
            onChange={(event) => setAngle(Number(event.target.value))}
          />
        </label>
        <button
          className="button-secondary"
          type="button"
          onClick={() => setTurns((turns + 1) % 4)}
        >
          <RotateCw aria-hidden="true" /> {t.rotate}
        </button>
        {error && (
          <p className="auth__error" role="alert">
            {error}
          </p>
        )}
        <button
          className="button-primary"
          type="button"
          disabled={!image || busy}
          onClick={save}
        >
          {busy ? es.auth.loading : es.perfume.save}
        </button>
        <button className="link-button" type="button" onClick={onClose}>
          {t.cancel}
        </button>
      </div>
    </dialog>
  )
}
