import { LogOut } from 'lucide-react'
import { es } from '../i18n/es.ts'
import { exitDemo, isDemo } from '../services/demo.ts'

/** Aviso de que se está en la demo, con la salida. No se muestra con una cuenta. */
export function DemoChip() {
  if (!isDemo()) return null
  return (
    <button className="demo-chip" type="button" onClick={exitDemo}>
      {es.demo.chip}
      <LogOut aria-hidden="true" />
    </button>
  )
}
