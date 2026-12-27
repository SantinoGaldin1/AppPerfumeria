// Usos anotados en el Diario. RLS: cada uno ve y toca solo los suyos.
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import { localDate } from '../lib/diary.ts'
import { FAMILIES } from '../lib/perfume.ts'
import { supabase } from './supabase.ts'

const perfumeSchema = z.object({
  id: z.string(),
  marca: z.string(),
  nombre: z.string(),
  familias: z.array(z.enum(FAMILIES)),
})
const useSchema = z.object({
  id: z.string(),
  fecha: z.string(),
  encima_id: z.string().nullable().default(null),
  perfumes: perfumeSchema,
})
/** encima: el perfume de arriba, si ese día se usó una combinación. */
export type Use = z.infer<typeof useSchema> & { encima?: z.infer<typeof perfumeSchema> }

const DUPLICATE = '23505' // ya estaba anotado ese día

/** Del más nuevo al más viejo. */
export async function listUses(): Promise<Use[]> {
  // ponytail: solo los últimos 500; pedir por mes si el historial crece mucho
  const { data, error } = await supabase
    .from('usos')
    .select('id, fecha, encima_id, perfumes (id, marca, nombre, familias)')
    .order('fecha', { ascending: false })
    .order('creado_en', { ascending: false })
    .limit(500)
  if (error) throw error
  const uses = z.array(useSchema).parse(data)
  const ids = [...new Set(uses.flatMap((use) => use.encima_id ?? []))]
  if (!ids.length) return uses
  // Los de arriba se piden aparte (ver la migración diary_layering)
  const tops = await supabase
    .from('perfumes')
    .select('id, marca, nombre, familias')
    .in('id', ids)
  if (tops.error) throw tops.error
  const byId = new Map(
    z
      .array(perfumeSchema)
      .parse(tops.data)
      .map((perfume) => [perfume.id, perfume]),
  )
  return uses.map((use) => ({ ...use, encima: byId.get(use.encima_id ?? '') }))
}

/**
 * La combinación usada hoy, como una sola anotación. Si la base ya estaba anotada sola,
 * la reemplaza.
 */
export async function addLayering(baseId: string, topId: string) {
  const fecha = localDate(new Date())
  const { error } = await supabase
    .from('usos')
    .insert({ perfume_id: baseId, encima_id: topId, fecha })
  if (error && error.code !== DUPLICATE) throw error
  const alone = await supabase
    .from('usos')
    .delete()
    .eq('perfume_id', baseId)
    .eq('fecha', fecha)
    .is('encima_id', null)
  if (alone.error) throw alone.error
  cache.refresh()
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
