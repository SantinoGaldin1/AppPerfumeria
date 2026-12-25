// Panel de administrador. Quién puede usarlo lo decide la base (ver la migración admin).
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import {
  FAMILIES,
  INTENSITIES,
  normalize,
  searchWords,
  type PerfumeValues,
} from '../lib/perfume.ts'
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
  familias: z.array(z.enum(FAMILIES)).default([]),
  acordes: z.array(z.string()).default([]),
  intensidad: z.enum(INTENSITIES).default('medio'),
  autor: z.string().nullable().default(null),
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

/** Los datos que el administrador puede corregir al aprobar. */
export type Approval = { id: string } & Pick<
  PerfumeValues,
  'marca' | 'nombre' | 'familias' | 'acordes' | 'intensidad'
>

async function approve({ id, marca, nombre, ...data }: Approval) {
  const { error } = await supabase.rpc('admin_aprobar', {
    p_id: id,
    p_marca: marca.trim(),
    p_nombre: nombre.trim(),
    p_marca_normalizada: normalize(marca),
    p_nombre_normalizado: normalize(nombre),
    p_familias: data.familias,
    p_acordes: data.acordes,
    p_intensidad: data.intensidad,
  })
  if (error) throw error
}

/** Aprueba uno o varios y recarga la lista una sola vez. */
export async function approvePerfumes(list: Approval[]) {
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

const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  cargados: z.number(),
  pendientes: z.number(),
  suspendido: z.boolean(),
  es_administrador: z.boolean(),
})

/** Hasta 50 usuarios, primero los que tienen perfumes sin revisar. */
export async function listUsers(query: string) {
  const { data, error } = await supabase.rpc('admin_usuarios', {
    p_buscar: query.trim(),
  })
  if (error) throw error
  return z.array(userSchema).parse(data)
}

export async function suspendUser(id: string, suspend: boolean) {
  const { error } = await supabase.rpc('admin_suspender', {
    p_usuario: id,
    p_suspender: suspend,
  })
  if (error) throw error
  cache.refresh()
}

const statsSchema = z.object({
  me_gusto: z.number(),
  no_era: z.number(),
  rechazados: z.array(
    z.object({ marca: z.string(), nombre: z.string(), no: z.number(), si: z.number() }),
  ),
})

export async function getOpinionStats() {
  const { data, error } = await supabase.rpc('admin_opiniones')
  if (error) throw error
  return statsSchema.parse(data)
}

const correctedSchema = z.object({
  perfume_id: z.string(),
  marca: z.string(),
  nombre: z.string(),
  intensidad_actual: z.string(),
  familias_actuales: z.array(z.string()),
  intensidad: z.string(),
  familias: z.array(z.string()),
  personas: z.number(),
})

export async function listCorrected() {
  const { data, error } = await supabase.rpc('admin_correcciones')
  if (error) throw error
  return z.array(correctedSchema).parse(data)
}

/** Aprobar la pasa al catálogo de todos; si no, solo sale de la lista. */
export async function resolveCorrection(
  item: z.infer<typeof correctedSchema>,
  approve: boolean,
) {
  const { error } = await supabase.rpc('admin_resolver_correccion', {
    p_perfume: item.perfume_id,
    p_aprobar: approve,
    p_intensidad: item.intensidad,
    p_familias: item.familias,
  })
  if (error) throw error
  cache.refresh()
}

/** Rechazar no borra: quien lo cargó lo conserva, pero no entra al catálogo. */
export async function rejectPerfume(id: string) {
  const { error } = await supabase.rpc('admin_rechazar', { p_id: id })
  if (error) throw error
  cache.refresh()
}

const catalogSchema = z.object({
  id: z.string(),
  marca: z.string(),
  nombre: z.string(),
  concentracion: z.string(),
  familias: z.array(z.enum(FAMILIES)),
  acordes: z.array(z.string()),
  intensidad: z.enum(INTENSITIES),
  publico: z.boolean(),
})
export type CatalogEntry = z.infer<typeof catalogSchema>

/** Hasta 20 perfumes del catálogo entero, incluidos los que no son públicos. */
export async function searchAllPerfumes(query: string) {
  const words = searchWords(query)
  if (!words.length) return []
  const { data, error } = await supabase.rpc('admin_catalogo', { p_buscar: words })
  if (error) throw error
  return z.array(catalogSchema).parse(data)
}

/** false si ya hay otro perfume con esa marca, nombre y concentración. */
export async function editPerfume(
  id: string,
  { marca, nombre, concentracion, familias, acordes, intensidad }: PerfumeValues,
) {
  const { error } = await supabase.rpc('admin_editar', {
    p_id: id,
    p_marca: marca,
    p_nombre: nombre,
    p_marca_normalizada: normalize(marca),
    p_nombre_normalizado: normalize(nombre),
    p_concentracion: concentracion,
    p_familias: familias,
    p_acordes: acordes,
    p_intensidad: intensidad,
  })
  if (error?.code === '23505') return false
  if (error) throw error
  cache.refresh()
  return true
}
