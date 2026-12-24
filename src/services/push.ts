// Activar y desactivar las notificaciones de este celular.
import { z } from 'zod'
import { isDemo } from './demo.ts'
import { supabase } from './supabase.ts'

export const pushSupported = () =>
  !isDemo() && 'serviceWorker' in navigator && 'PushManager' in window

/** El registro del service worker: solo existe en la web publicada. */
async function registration() {
  if (!pushSupported()) return null
  return (await navigator.serviceWorker.getRegistration()) ?? null
}

async function current() {
  return (await (await registration())?.pushManager.getSubscription()) ?? null
}

export type Hours = { hora: number | null; hora_admin: number | null }
const OFF: Hours = { hora: null, hora_admin: null }

const hoursSchema = z.object({
  hora: z.number().nullable(),
  hora_admin: z.number().nullable(),
})

/** Las horas elegidas en este celular. available: false si acá no se puede. */
export async function getPush() {
  if (!(await registration())) return { available: false, ...OFF }
  const subscription = await current()
  if (!subscription) return { available: true, ...OFF }
  const { data } = await supabase
    .from('suscripciones')
    .select('hora, hora_admin')
    .eq('endpoint', subscription.endpoint)
    .maybeSingle()
  return { available: true, ...(hoursSchema.safeParse(data).data ?? OFF) }
}

/** Guarda las horas; pide permiso la primera vez. Devuelve el motivo si no se pudo. */
export async function savePush(hours: Hours): Promise<'denied' | 'failed' | null> {
  try {
    const worker = await registration()
    if (!worker) return 'failed'
    if ((await Notification.requestPermission()) !== 'granted') return 'denied'

    let subscription = await current()
    if (!subscription) {
      const { data } = await supabase.functions.invoke('notify', { body: {} })
      const { publicKey } = z.object({ publicKey: z.string() }).parse(data)
      subscription = await worker.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: publicKey,
      })
    }
    const { keys } = subscription.toJSON()
    const { error } = await supabase.rpc('guardar_suscripcion', {
      p_endpoint: subscription.endpoint,
      p_p256dh: keys!.p256dh,
      p_auth: keys!.auth,
      p_hora: hours.hora,
      p_hora_admin: hours.hora_admin,
      p_zona: Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
    return error ? 'failed' : null
  } catch {
    return 'failed'
  }
}

/** Al cerrar sesión: que este celular no reciba avisos de la cuenta que salió. */
export async function removePush() {
  const subscription = await current().catch(() => null)
  if (!subscription) return
  await supabase.from('suscripciones').delete().eq('endpoint', subscription.endpoint)
  await subscription.unsubscribe()
}
