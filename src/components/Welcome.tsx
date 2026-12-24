import { Camera, CloudSun, Layers } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { es } from '../i18n/es.ts'

const t = es.welcome
const SEEN = 'fragapp:bienvenida' // ya se vio la presentación completa
const SPLASH_MS = 1900
const ICONS = [Camera, CloudSun, Layers]

/**
 * Animación de entrada. La primera vez presenta la app y espera "Comenzar"; después es
 * una bienvenida corta que se cierra sola (o al tocarla). La app carga por detrás.
 */
export function Welcome() {
  const [first] = useState(() => !localStorage.getItem(SEEN))
  const [leaving, setLeaving] = useState(false)
  const [done, setDone] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
    if (first) return
    const timer = setTimeout(() => setLeaving(true), SPLASH_MS)
    return () => clearTimeout(timer)
  }, [first])

  if (done) return null

  function start() {
    localStorage.setItem(SEEN, '1')
    setLeaving(true)
  }

  return (
    <dialog
      className={`welcome${leaving ? ' welcome--leaving' : ''}`}
      ref={dialog}
      aria-label={es.appName}
      onClose={() => setDone(true)}
      onClick={first ? undefined : () => setLeaving(true)}
      // Las animaciones de los hijos también llegan acá: solo importa la de salida
      onAnimationEnd={(event) => event.animationName === 'welcome-out' && setDone(true)}
    >
      {/* Luces de fondo: son las que el vidrio esmerilado deja ver */}
      <div className="welcome__lights" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="welcome__body">
        <svg className="welcome__bottle" viewBox="0 0 120 140" aria-hidden="true">
          <clipPath id="welcome-glass">
            <rect x="26" y="56" width="68" height="70" rx="6" />
          </clipPath>
          <g clipPath="url(#welcome-glass)">
            <path
              className="welcome__liquid"
              d="M20 82q17-9 34 0t34 0t34 0t34 0V140H20z"
            />
          </g>
          <rect
            className="welcome__glass"
            x="20"
            y="50"
            width="80"
            height="82"
            rx="12"
            pathLength="1"
          />
          <path className="welcome__glass" d="M46 50V36h28v14" pathLength="1" />
          <rect className="welcome__cap" x="38" y="8" width="44" height="26" rx="6" />
          {/* Reflejo del vidrio */}
          <path className="welcome__shine" d="M31 68v46" />
        </svg>
        <p className="welcome__name">
          <span>Frag</span>
          <span>App</span>
        </p>

        {first && (
          <div className="welcome__intro">
            <h1>{t.title}</h1>
            <ul>
              {t.steps.map((step, i) => {
                const Icon = ICONS[i]
                return (
                  <li key={step}>
                    <Icon aria-hidden="true" />
                    {step}
                  </li>
                )
              })}
            </ul>
            <button className="button-primary" type="button" onClick={start}>
              {t.start}
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
