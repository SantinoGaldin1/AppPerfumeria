// Puerta de entrada a la IA. Las pantallas no saben qué proveedor hay detrás: para
// cambiarlo, se cambia la función de backend o este archivo.
import { FunctionsHttpError } from '@supabase/supabase-js'
import { z } from 'zod'
import { es } from '../../i18n/es.ts'
import {
  colorField,
  CONCENTRATIONS,
  FAMILIES,
  INTENSITIES,
  normalize,
  perfumeSchema,
  shapeField,
  stripBrand,
  type PerfumeValues,
} from '../../lib/perfume.ts'
import { degreesToUpright, DIRECTIONS } from '../../lib/image.ts'
import { compressImage, cropPhoto } from '../image.ts'
import { supabase } from '../supabase.ts'
import { announceLimit } from './limit.ts'

// La respuesta del backend es un dato externo: se valida
const perfumeFields = {
  marca: z.string(),
  nombre: z.string(),
  concentracion: z.enum(['', ...CONCENTRATIONS]),
  familias: z.array(z.enum(FAMILIES)),
  acordes: z.array(z.string()),
  intensidad: z.enum(INTENSITIES),
  forma: shapeField.default(''),
  color: colorField.default(''),
}
const photoFields = {
  // Si el backend no los manda, se muestra la foto tal cual
  caja: z.array(z.number()).default([]),
  orientacion: z.enum(DIRECTIONS).default('arriba'),
}
const labelSchema = z.object({
  encontrado: z.boolean(),
  ...perfumeFields,
  ...photoFields,
})
const searchSchema = z.object({
  candidatos: z.array(z.object(perfumeFields)),
  ...photoFields,
})

export type LabelReading = z.infer<typeof labelSchema>
/** Un perfume propuesto por la búsqueda, ya validado para guardarlo. */
export type Candidate = Omit<PerfumeValues, 'nota_personal'>
/** photo: la foto recortada al frasco, para mostrarla */
type Result<T> = { data: T; photo: string } | { error: string }

const { errors } = es.photo

/** Llama a la función de backend y traduce sus errores a mensajes. */
async function invoke(body: { mode: 'label' | 'search' | 'name' | 'multi' | 'fill' }) {
  const { data, error } = await supabase.functions.invoke('read-label', { body })
  if (!error) return { data: data as unknown }

  const detail =
    error instanceof FunctionsHttpError
      ? await error.context.json().catch(() => null)
      : null
  if (detail?.code === 'daily_limit' && body.mode === 'fill') {
    return { error: errors.fillLimit }
  }
  if (detail?.code === 'daily_limit') {
    const photo = body.mode === 'label' || body.mode === 'multi'
    announceLimit(photo ? 'photo' : 'search')
    return { error: photo ? errors.dailyLimit : errors.searchLimit }
  }
  if (detail?.code === 'quota') return { error: errors.quota }
  if (detail?.code === 'demo') return { error: errors.demo }
  return { error: errors.generic }
}

/** Comprime la foto y se la manda al backend en el modo pedido. */
async function ask(mode: 'label' | 'search' | 'multi', file: File) {
  let image: string
  try {
    image = await compressImage(file)
  } catch {
    return { error: errors.badImage }
  }
  return { ...(await invoke({ mode, image } as { mode: typeof mode })), image }
}

/** Descarta los candidatos que no se podrían guardar (sin nombre, sin familia...). */
function toCandidates(list: z.infer<typeof searchSchema>['candidatos']): Candidate[] {
  return list.flatMap((candidate) => {
    const parsed = perfumeSchema.safeParse({
      ...candidate,
      nombre: stripBrand(candidate.marca, candidate.nombre),
      acordes: candidate.acordes.join(', '),
      nota_personal: '',
    })
    return parsed.success ? [parsed.data] : []
  })
}

// ponytail: recuerda las respuestas solo mientras la app está abierta
const byName = new Map<string, Candidate[]>()

/** Candidatos a partir del nombre escrito. Solo texto: gasta muy pocos tokens. */
export async function searchByName(
  query: string,
): Promise<{ data: Candidate[] } | { error: string }> {
  const key = normalize(query)
  const known = byName.get(key)
  if (known) return { data: known }

  const response = await invoke({ mode: 'name', query } as { mode: 'name' })
  if ('error' in response) return { error: response.error! }
  const result = searchSchema.pick({ candidatos: true }).safeParse(response.data)
  if (!result.success) return { error: errors.generic }
  const candidates = toCandidates(result.data.candidatos)
  if (!candidates.length) return { error: errors.noCandidates }
  byName.set(key, candidates)
  return { data: candidates }
}

/** Recorta y endereza la foto; si algo falla, se muestra como llegó. */
function preparePhoto(
  image: string,
  { caja, orientacion }: { caja: number[]; orientacion: (typeof DIRECTIONS)[number] },
) {
  return cropPhoto(image, caja, degreesToUpright(orientacion)).catch(
    () => `data:image/jpeg;base64,${image}`,
  )
}

export async function readLabel(file: File): Promise<Result<LabelReading>> {
  const response = await ask('label', file)
  if ('error' in response) return { error: response.error! }

  const reading = labelSchema.safeParse(response.data)
  if (!reading.success) return { error: errors.generic }
  if (!reading.data.encontrado) return { error: errors.notFound }
  const { marca, nombre } = reading.data
  return {
    data: { ...reading.data, nombre: stripBrand(marca, nombre) },
    photo: await preparePhoto(response.image, reading.data),
  }
}

/** "Buscar con IA": hasta 3 candidatos, del más probable al menos probable. */
export async function searchPerfume(file: File): Promise<Result<Candidate[]>> {
  const response = await ask('search', file)
  if ('error' in response) return { error: response.error! }

  const result = searchSchema.safeParse(response.data)
  if (!result.success) return { error: errors.generic }
  const candidates = toCandidates(result.data.candidatos)
  if (!candidates.length) return { error: errors.noCandidates }
  return { data: candidates, photo: await preparePhoto(response.image, result.data) }
}

/** Varios frascos en una foto. Cuenta como una sola lectura del día. */
export async function readShelf(
  file: File,
): Promise<{ data: Candidate[] } | { error: string }> {
  const response = await ask('multi', file)
  if ('error' in response) return { error: response.error! }
  const result = z
    .object({ perfumes: z.array(z.object(perfumeFields)) })
    .safeParse(response.data)
  if (!result.success) return { error: errors.generic }
  const found = toCandidates(result.data.perfumes)
  return found.length ? { data: found } : { error: errors.noneFound }
}

const fillSchema = z.object({
  encontrado: z.boolean(),
  familias: z.array(z.enum(FAMILIES)),
  acordes: z.array(z.string()),
  intensidad: z.enum(INTENSITIES),
  forma: shapeField.default(''),
  color: colorField.default(''),
})
type Filled = Omit<z.infer<typeof fillSchema>, 'encontrado'>
const byPerfume = new Map<string, Filled>()

/** "Completar con IA": los datos de un perfume a partir de su marca y nombre. */
export async function completePerfume(
  marca: string,
  nombre: string,
): Promise<{ data: Filled } | { error: string }> {
  const key = normalize(`${marca} ${nombre}`)
  const known = byPerfume.get(key)
  if (known) return { data: known }

  const response = await invoke({ mode: 'fill', marca, nombre } as { mode: 'fill' })
  if ('error' in response) return { error: response.error! }
  const result = fillSchema.safeParse(response.data)
  if (!result.success) return { error: errors.generic }
  const { encontrado, ...data } = result.data
  if (!encontrado) return { error: errors.unknownPerfume }
  byPerfume.set(key, data)
  return { data }
}
