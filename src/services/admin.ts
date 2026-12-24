// Panel de administrador. Quién puede usarlo lo decide la base (ver la migración admin).
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import { normalize } from '../lib/perfume.ts'
import { supabase } from './supabase.ts'

const summarySchema = z.object({
  usuarios: z.number(),
  usuarios_nuevos: z.number(),
  usuarios_activos: z.number(),
  guardados: z.number(),
  catalogo: z.number(),
  sin_revisar: z.number(),
  lecturas_hoy: z.number(),
  busquedas_hoy: z.number(),
  base_bytes: z.number(),
  populares: z.array(
    z.object({ marca: z.string(), nombre: z.string(), veces: z.number() }),
  ),
})

const pendingSchema = z.object({
  id: z.string(),
  marca: z.string(),
  nombre: z.string(),
  concentracion: z.string(),
  usos: z.number(),
})
export type Pending = z.infer<typeof pendingSchema>

/** Solo para mostrar u ocultar el acceso. Si falla, no se muestra. */
export async function isAdmin() {
  const { data } = await supabase.rpc('es_admin')
  return data === true
}

export async function getSummary() {
  const { data, error } = await supabase.rpc('admin_resumen')
  if (error) throw error
  return summarySchema.parse(data)
}

export async function listPending(): Promise<Pending[]> {
  const { data, error } = await supabase.rpc('admin_pendientes')
  if (error) throw error
  return z.array(pendingSchema).parse(data)
}

async function approve({ id, marca, nombre }: Pick<Pending, 'id' | 'marca' | 'nombre'>) {
  const { error } = await supabase.rpc('admin_aprobar', {
    p_id: id,
    p_marca: marca.trim(),
    p_nombre: nombre.trim(),
    p_marca_normalizada: normalize(marca),
    p_nombre_normalizado: normalize(nombre),
  })
  if (error) throw error
}

/** Aprueba uno o varios y recarga la lista una sola vez. */
export async function approvePerfumes(list: Parameters<typeof approve>[0][]) {
  try {
    for (const perfume of list) await approve(perfume)
  } finally {
    cache.refresh() // aunque falle a la mitad, los anteriores ya quedaron
  }
}

/** false si no se pudo borrar porque alguien lo tiene guardado. */
export async function deletePerfume(id: string) {
  const { data, error } = await supabase.rpc('admin_borrar', { p_id: id })
  if (error) throw error
  cache.refresh()
  return data === true
}
