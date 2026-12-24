// Registro de errores: lo que se rompe en los celulares llega al panel de administrador.
import { z } from 'zod'
import { cleanError } from '../lib/errors.ts'
import { isDemo } from './demo.ts'
import { supabase } from './supabase.ts'

const sent = new Set<string>()
const MAX_PER_VISIT = 5 // un error en bucle no debe llenar la base

export function reportError(error: unknown) {
  if (!import.meta.env.PROD || isDemo()) return
  const message = cleanError(error instanceof Error ? error.message : String(error))
  if (!message || sent.has(message) || sent.size >= MAX_PER_VISIT) return
  sent.add(message)
  const detail = error instanceof Error ? (error.stack ?? '') : ''
  void supabase
    .rpc('registrar_error', {
      p_mensaje: message,
      p_detalle: cleanError(detail, 1000),
      p_ruta: window.location.pathname,
    })
    .then(() => {})
}

/** Los errores que nadie atrapó. */
export function watchErrors() {
  window.addEventListener('error', (event) => reportError(event.error ?? event.message))
  window.addEventListener('unhandledrejection', (event) => reportError(event.reason))
}

const rowSchema = z.object({
  mensaje: z.string(),
  veces: z.number(),
  ruta: z.string(),
  ultima: z.string(),
})

export async function listErrors() {
  const { data, error } = await supabase.rpc('admin_errores')
  if (error) throw error
  return z.array(rowSchema).parse(data)
}

export async function clearErrors() {
  const { error } = await supabase.rpc('admin_borrar_errores')
  if (error) throw error
}
