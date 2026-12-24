// Lo que cada persona opina de las recomendaciones y cómo ve cada perfume. RLS: cada uno
// ve y toca solo lo suyo.
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import { FAMILIES, INTENSITIES, type Family, type Intensity } from '../lib/perfume.ts'
import type { Opinion } from '../lib/recommendation.ts'
import { supabase } from './supabase.ts'

const opinionSchema = z.object({
  perfume_id: z.string(),
  ocasion: z.string(),
  clima: z.string(),
  gusta: z.boolean(),
})
const correctionSchema = z.object({
  perfume_id: z.string(),
  intensidad: z.enum(INTENSITIES),
  familias: z.array(z.enum(FAMILIES)).min(1),
})
export type Correction = z.infer<typeof correctionSchema>

/** Si no se pueden leer, se recomienda igual: son un extra. */
export async function listOpinions(): Promise<Opinion[]> {
  const { data } = await supabase
    .from('opiniones')
    .select('perfume_id, ocasion, clima, gusta')
  return z.array(opinionSchema).catch([]).parse(data)
}

export async function rate(opinion: Opinion) {
  const { error } = await supabase
    .from('opiniones')
    .upsert(opinion, { onConflict: 'usuario_id,perfume_id,ocasion,clima' })
  if (error) throw error
  cache.refresh()
}

export async function listCorrections(): Promise<Correction[]> {
  const { data } = await supabase
    .from('correcciones')
    .select('perfume_id, intensidad, familias')
  return z.array(correctionSchema).catch([]).parse(data)
}

export async function saveCorrection(
  perfumeId: string,
  intensidad: Intensity,
  familias: Family[],
) {
  const { error } = await supabase
    .from('correcciones')
    .upsert(
      { perfume_id: perfumeId, intensidad, familias },
      { onConflict: 'usuario_id,perfume_id' },
    )
  if (error) throw error
  cache.refresh()
}

export async function removeCorrection(perfumeId: string) {
  const { error } = await supabase
    .from('correcciones')
    .delete()
    .eq('perfume_id', perfumeId)
  if (error) throw error
  cache.refresh()
}
