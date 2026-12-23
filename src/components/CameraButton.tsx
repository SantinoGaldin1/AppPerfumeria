import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { es } from '../i18n/es.ts'
import { centerCrop, isTooDark } from '../lib/image.ts'

const t = es.camera
const RATIO = 3 / 4 // el mismo que .camera__stage

type Props = {
  className: string
  children: ReactNode
  onPhoto: (file: File) => void
}

/** Botón que abre la cámara propia, con guía del frasco y consejos. */
export function CameraButton({ className, children, onPhoto }: Props) {
  const [open, setOpen] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) onPhoto(file)
  }

  // Sin acceso a la cámara desde la web (por ejemplo, sin HTTPS): la del celular
  if (!navigator.mediaDevices?.getUserMedia) {
    return (
      <label className={`${className} photo__button`}>
        {children}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleChange}
        />
      </label>
    )
  }

  return (
    <>
      <button className={className} type="button" onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <Camera onPhoto={onPhoto} onFile={handleChange} onClose={() => setOpen(false)} />
      )}
    </>
  )
}

type CameraProps = {
  onPhoto: (file: File) => void
  onFile: (event: ChangeEvent<HTMLInputElement>) => void
  onClose: () => void
}

function Camera({ onPhoto, onFile, onClose }: CameraProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    dialog.current?.showModal()
    let stream: MediaStream | undefined
    let closed = false
    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 960 },
          frameRate: { ideal: 30 },
        },
      })
      .then((opened) => {
        // Si se cerró mientras se pedía permiso, la cámara se apaga enseguida
        if (closed) return opened.getTracks().forEach((track) => track.stop())
        stream = opened
        video.current!.srcObject = opened
      })
      .catch(() => setFailed(true))

    // Una vez por segundo se mira una copia diminuta para avisar si falta luz
    const sample = document.createElement('canvas')
    sample.width = sample.height = 16
    const context = sample.getContext('2d', { willReadFrequently: true })!
    const timer = setInterval(() => {
      if (!video.current?.videoWidth) return
      context.drawImage(video.current, 0, 0, 16, 16)
      setDark(isTooDark(context.getImageData(0, 0, 16, 16).data))
    }, 1000)

    return () => {
      closed = true
      clearInterval(timer)
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  function shoot() {
    const source = video.current!
    const area = centerCrop(source.videoWidth, source.videoHeight, RATIO)
    const canvas = document.createElement('canvas')
    canvas.width = area.width
    canvas.height = area.height
    canvas
      .getContext('2d')!
      .drawImage(
        source,
        area.x,
        area.y,
        area.width,
        area.height,
        0,
        0,
        area.width,
        area.height,
      )
    canvas.toBlob(
      (blob) => {
        if (!blob) return setFailed(true)
        onPhoto(new File([blob], 'foto.jpg', { type: 'image/jpeg' }))
        onClose()
      },
      'image/jpeg',
      0.9,
    )
  }

  return (
    <dialog className="camera" ref={dialog} aria-label={t.title} onClose={onClose}>
      <div className="camera__body">
        {failed ? (
          <p role="alert">{t.failed}</p>
        ) : (
          <>
            <div className="camera__stage">
              <video
                ref={video}
                autoPlay
                playsInline
                muted
                onPlaying={() => setReady(true)}
              />
              {/* Silueta de un frasco: dónde ponerlo y de qué tamaño */}
              <svg viewBox="0 0 300 400" aria-hidden="true">
                <path d="M122 70h56v40h-10v22h32q26 0 26 26v158q0 26-26 26H100q-26 0-26-26V158q0-26 26-26h32v-22h-10z" />
              </svg>
              {dark && <p role="status">{t.dark}</p>}
            </div>
            <ul className="camera__tips">
              {t.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
            <button
              className="button-primary"
              type="button"
              disabled={!ready}
              onClick={shoot}
            >
              {t.shoot}
            </button>
          </>
        )}
        <label className="button-secondary photo__button">
          {t.phone}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(event) => {
              onFile(event)
              onClose()
            }}
          />
        </label>
        <button className="button-secondary" type="button" onClick={onClose}>
          {t.close}
        </button>
      </div>
    </dialog>
  )
}
