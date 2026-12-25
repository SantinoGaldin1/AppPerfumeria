// Avisos de la campanita y apelaciones. Los permisos los pone la base.
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import { isOutdated } from '../lib/notices.ts'
import { isDemo } from './demo.ts'
import { getLocation } from './profile.ts'
import { supabase } from './supabase.ts'

const noticeSchema = z.object({
  id: z.string(),
  tipo: z.enum([
    'suspendido',
    'reactivado',
    'apelacion_rechazada',
    'apelacion_nueva',
    'perfume_aprobado',
    'perfume_pendiente',
    'reporte_nuevo',
  ]),
  datos: z.object({ perfume: z.string().optional() }),
  leido: z.boolean(),
  creado_en: z.string(),
})
export type Notice = z.infer<typeof noticeSchema>

const statusSchema = z.object({
  suspendido: z.boolean(),
  apelacion_pendiente: z.boolean(),
})

/** true si hay una versión más nueva publicada (solo en la web publicada). */
async function hasNewVersion() {
  if (!import.meta.env.PROD) return false
  const current = document.querySelector<HTMLScriptElement>('script[type=module]')?.src
  const response = await fetch('/', { cache: 'no-store' })
  return isOutdated(current, await response.text())
}

let loading: ReturnType<typeof fetchNotices> | undefined

/** Las pantallas precargadas piden lo mismo a la vez: se consulta una sola vez. */
export function loadNotices() {
  loading ??= fetchNotices().finally(() => (loading = undefined))
  return loading
}

/** Todo lo que muestra la campanita. Si algo falla, el resto se muestra igual. */
async function fetchNotices() {
  const [notices, status, city, outdated] = await Promise.all([
    supabase
      .from('avisos')
      .select('id, tipo, datos, leido, creado_en')
      .order('creado_en', { ascending: false })
      .limit(30)
      .then(({ data }) => z.array(noticeSchema).catch([]).parse(data)),
    supabase
      .rpc('mi_estado')
      .then(({ data }) => statusSchema.safeParse(data).data ?? null),
    getLocation().catch(() => null),
    hasNewVersion().catch(() => false),
  ])
  return { notices, status, outdated, noCity: !city && !isDemo() }
}

export type Notices = Awaited<ReturnType<typeof fetchNotices>>

/** El número rojo de la campanita. */
export const unreadCount = ({ notices, outdated }: Notices) =>
  notices.filter((notice) => !notice.leido).length + (outdated ? 1 : 0)

/** Marca como leído un aviso o, sin id, todos. */
export async function markRead(id?: string) {
  const request = supabase.from('avisos').update({ leido: true }).eq('leido', false)
  const { error } = await (id ? request.eq('id', id) : request)
  if (error) throw error
  cache.refresh()
}

export async function deleteNotices() {
  // La base solo deja borrar los propios; el filtro es obligatorio para borrar
  const { error } = await supabase.from('avisos').delete().not('id', 'is', null)
  if (error) throw error
  cache.refresh()
}

export async function appeal(message: string) {
  const { error } = await supabase.rpc('apelar', { p_mensaje: message.trim() })
  if (error) return error.message.includes('limite_apelaciones') ? 'limit' : 'failed'
  cache.refresh()
  return null
}

const appealSchema = z.object({
  id: z.string(),
  email: z.string(),
  mensaje: z.string(),
})

export async function listAppeals() {
  const { data, error } = await supabase.rpc('admin_apelaciones')
  if (error) throw error
  return z.array(appealSchema).parse(data)
}

export async function resolveAppeal(id: string, accept: boolean) {
  const { error } = await supabase.rpc('admin_resolver_apelacion', {
    p_id: id,
    p_aceptar: accept,
  })
  if (error) throw error
  cache.refresh()
}
