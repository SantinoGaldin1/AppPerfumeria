// Usos anotados en el Diario. RLS: cada uno ve y toca solo los suyos.
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import { localDate } from '../lib/diary.ts'
import { FAMILIES } from '../lib/perfume.ts'
import { supabase } from './supabase.ts'

const useSchema = z.object({
  id: z.string(),
  fecha: z.string(),
  perfumes: z.object({
    id: z.string(),
    marca: z.string(),
    nombre: z.string(),
    familias: z.array(z.enum(FAMILIES)),
  }),
})
export type Use = z.infer<typeof useSchema>

const DUPLICATE = '23505' // ya estaba anotado ese día

/** Del más nuevo al más viejo. */
export async function listUses(): Promise<Use[]> {
  // ponytail: solo los últimos 500; pedir por mes si el historial crece mucho
  const { data, error } = await supabase
    .from('usos')
    .select('id, fecha, perfumes (id, marca, nombre, familias)')
    .order('fecha', { ascending: false })
    .order('creado_en', { ascending: false })
    .limit(500)
  if (error) throw error
  return z.array(useSchema).parse(data)
}

/** fecha: "2026-12-23"; sin ella, hoy. */
export async function addUse(perfumeId: string, fecha = localDate(new Date())) {
  const { error } = await supabase.from('usos').insert({ perfume_id: perfumeId, fecha })
  if (error && error.code !== DUPLICATE) throw error
  cache.refresh()
}

export async function removeUse(id: string) {
  const { error } = await supabase.from('usos').delete().eq('id', id)
  if (error) throw error
  cache.refresh()
}
