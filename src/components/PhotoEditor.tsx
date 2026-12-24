import { Pointer, RotateCw, Scissors, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { es } from '../i18n/es.ts'
import { resizeCrop, toImagePoint, type Corner, type Crop } from '../lib/image.ts'
import { prepareCutout } from '../services/cutout.ts'
import { thumbnail } from '../services/image.ts'

const t = es.photoEditor
const SIDE = 640 // px del lienzo; al guardar se achica a miniatura
const MIN_CROP = 120
const DOUBLE_TAP = 300 // ms
const MIN_LINE = 80 // px del lienzo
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
  /** Ofrecer "Quitar fondo" (para frascos, no para la foto de perfil) */
  cutout?: boolean
  /** Abrir ya listo para marcar el frasco */
  autoMark?: boolean
}

/**
 * Encuadrar la foto: mover, acercar, enderezar, girar y recortar con un marco. Se guarda
 * lo que queda dentro del marco. Lo vacío es transparente (respeta los PNG sin fondo).
 */
export function PhotoEditor({ source, onSave, onClose, cutout, autoMark }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  // Qué se está arrastrando: una esquina del marco o la imagen
  const drag = useRef<{ x: number; y: number; corner?: Corner }>(undefined)
  const lastTap = useRef(0)
  const [image, setImage] = useState<ImageBitmap>()
  const [view, setView] = useState(START)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // La foto antes de quitarle el fondo, para poder volver
  const [original, setOriginal] = useState<ImageBitmap>()
  const [removing, setRemoving] = useState(false)
  // Modo de marcado: se traza una línea sobre el frasco
  const [marking, setMarking] = useState(false)
  const [line, setLine] = useState<{ x: number; y: number }[]>([])
  const drawing = useRef(false)
  // La foto ya analizada: marcar de nuevo no repite la parte lenta
  const prepared = useRef<{ photo: ImageBitmap; cut: ReturnType<typeof prepareCutout> }>(
    undefined,
  )
  const { turns, angle, zoom, offset, crop } = view

  useEffect(() => {
    dialog.current?.showModal()
    createImageBitmap(source, { imageOrientation: 'from-image' }).then(
      (bitmap) => {
        setImage(bitmap)
        if (!autoMark) return
        prepared.current = { photo: bitmap, cut: prepareCutout(bitmap) }
        setMarking(true)
      },
      () => setError(es.photo.errors.badImage),
    )
  }, [source, autoMark])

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

  async function remove(points: { x: number; y: number }[]) {
    if (!image) return
    setRemoving(true)
    setError('')
    try {
      const result = await prepared.current!.cut(points)
      setOriginal(image)
      setImage(result)
      setView(START)
    } catch (cause) {
      console.error(cause)
      setError(t.cutoutError)
    } finally {
      setRemoving(false)
      setLine([])
    }
  }

  /** Vuelve a la foto entera y sin girar, para que la línea coincida con ella. */
  function startMarking() {
    const photo = original ?? image
    if (!photo) return
    if (prepared.current?.photo !== photo)
      prepared.current = { photo, cut: prepareCutout(photo) }
    setImage(photo)
    setOriginal(undefined)
    setView(START)
    setLine([])
    setError('')
    setMarking(true)
  }

  function restore() {
    setImage(original)
    setOriginal(undefined)
    setView(START)
  }

  /** Dónde está el dedo, en píxeles del lienzo. */
  function at(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    return {
      x: ((event.clientX - box.left) * SIDE) / box.width,
      y: ((event.clientY - box.top) * SIDE) / box.height,
    }
  }

  function finishLine() {
    if (!drawing.current || !image) return
    drawing.current = false
    const first = line[0]
    const last = line[line.length - 1]
    // Un toque suelto no alcanza: recorta solo un pedazo del frasco
    if (Math.hypot(last.x - first.x, last.y - first.y) < MIN_LINE) return setLine([])
    setMarking(false)
    // Con 24 puntos repartidos sobra
    const step = Math.ceil(line.length / 24)
    void remove(
      line
        .filter((_, i) => i % step === 0 || i === line.length - 1)
        .map(({ x, y }) => toImagePoint(x, y, SIDE, image.width, image.height)),
    )
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (removing) return
    if (marking) {
      event.currentTarget.setPointerCapture(event.pointerId)
      drawing.current = true
      setLine([at(event)])
      return
    }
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
    if (drawing.current) {
      const point = at(event)
      setLine((current) => [...current, point])
      return
    }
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
          onPointerUp={() => {
            drag.current = undefined
            finishLine()
          }}
          onPointerCancel={() => {
            drag.current = undefined
            drawing.current = false
            setLine([])
          }}
        >
          <canvas ref={canvas} width={SIDE} height={SIDE} />
          {marking || removing ? (
            <>
              <svg
                className="editor__line"
                viewBox={`0 0 ${SIDE} ${SIDE}`}
                aria-hidden="true"
              >
                <polyline points={line.map(({ x, y }) => `${x},${y}`).join(' ')} />
              </svg>
              {/* Muestra el gesto hasta que el usuario empieza a marcar */}
              {marking && !line.length && (
                <div className="editor__demo" aria-hidden="true">
                  <Pointer />
                </div>
              )}
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
        {removing ? (
          <div role="status">
            <p>{t.removing}</p>
            <div className="loader" />
          </div>
        ) : (
          <p role="status">{marking ? t.markHint : t.hint}</p>
        )}
        {cutout && (
          <button
            className="button-secondary"
            type="button"
            disabled={!image || removing}
            onClick={marking ? () => setMarking(false) : startMarking}
          >
            <Scissors aria-hidden="true" />{' '}
            {marking ? t.cancelMark : original ? t.retryCutout : t.cutout}
          </button>
        )}
        {original && !removing && (
          <button className="button-secondary" type="button" onClick={restore}>
            <Undo2 aria-hidden="true" /> {t.restore}
          </button>
        )}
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
            disabled={!image || busy || removing || marking}
            onClick={save}
          >
            {busy ? es.auth.loading : es.perfume.save}
          </button>
        </div>
      </div>
    </dialog>
  )
}
