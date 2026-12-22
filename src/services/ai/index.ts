// Puerta de entrada a la IA. Las pantallas no saben qué proveedor hay detrás: para
// cambiarlo, se cambia la función de backend o este archivo.
import { FunctionsHttpError } from '@supabase/supabase-js'
import { z } from 'zod'
import { es } from '../../i18n/es.ts'
import { CONCENTRATIONS, FAMILIES, INTENSITIES, stripBrand } from '../../lib/perfume.ts'
import { degreesToUpright, DIRECTIONS } from '../../lib/image.ts'
import { compressImage, cropPhoto } from '../image.ts'
import { supabase } from '../supabase.ts'

// La respuesta del backend es un dato externo: se valida
const labelSchema = z.object({
  encontrado: z.boolean(),
  marca: z.string(),
  nombre: z.string(),
  concentracion: z.enum(['', ...CONCENTRATIONS]),
  familias: z.array(z.enum(FAMILIES)),
  acordes: z.array(z.string()),
  intensidad: z.enum(INTENSITIES),
  // Si el backend no la manda, se muestra la foto sin recortar
  caja: z.array(z.number()).default([]),
  orientacion: z.enum(DIRECTIONS).default('arriba'),
})

export type LabelReading = z.infer<typeof labelSchema>
/** photo: la foto recortada al frasco, para mostrarla */
type Result = { data: LabelReading; photo: string } | { error: string }

const { errors } = es.photo

export async function readLabel(file: File): Promise<Result> {
  let image: string
  try {
    image = await compressImage(file)
  } catch {
    return { error: errors.badImage }
  }

  const { data, error } = await supabase.functions.invoke('read-label', {
    body: { image },
  })
  if (error) {
    const body =
      error instanceof FunctionsHttpError
        ? await error.context.json().catch(() => null)
        : null
    if (body?.code === 'daily_limit') return { error: errors.dailyLimit }
    if (body?.code === 'quota') return { error: errors.quota }
    return { error: errors.generic }
  }

  const reading = labelSchema.safeParse(data)
  if (!reading.success) return { error: errors.generic }
  if (!reading.data.encontrado) return { error: errors.notFound }
  const { marca, nombre } = reading.data
  const photo = await cropPhoto(
    image,
    reading.data.caja,
    degreesToUpright(reading.data.orientacion),
  ).catch(() => `data:image/jpeg;base64,${image}`)
  return { data: { ...reading.data, nombre: stripBrand(marca, nombre) }, photo }
}
