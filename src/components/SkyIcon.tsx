import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Moon,
  Sun,
} from 'lucide-react'
import { skyOf } from '../lib/recommendation.ts'

const ICONS = {
  despejado: Sun,
  nublado: Cloud,
  niebla: CloudFog,
  lluvia: CloudRain,
  nieve: CloudSnow,
  tormenta: CloudLightning,
}

/** El dibujo del cielo: sol, nube, lluvia... y luna si está despejado de noche. */
export function SkyIcon({ code, night }: { code: number; night?: boolean }) {
  const sky = skyOf(code)
  const Icon = sky === 'despejado' && night ? Moon : ICONS[sky]
  return <Icon className="sky-icon" data-sky={sky} aria-hidden="true" />
}
