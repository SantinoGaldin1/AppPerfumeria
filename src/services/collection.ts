// Acceso a la colección y al catálogo de perfumes. RLS en la base garantiza que cada
// usuario solo toque lo suyo; acá no se vuelve a comprobar.
// Las funciones que escriben devuelven el mensaje de error, o null si salió bien.
import { z } from 'zod'
import { es } from '../i18n/es.ts'
import { FAMILIES, INTENSITIES, normalize, type PerfumeValues } from '../lib/perfume.ts'
import { supabase } from './supabase.ts'

const { errors } = es.perfume
const DUPLICATE = '23505' // código de PostgreSQL para "ya existe"

// Lo que devuelve la base también es un dato externo: se valida
const itemSchema = z.object({
  id: z.string(),
  nota_personal: z.string().nullable(),
  perfumes: z.object({
    id: z.string(),
    marca: z.string(),
    nombre: z.string(),
    concentracion: z.string(),
    familias: z.array(z.enum(FAMILIES)),
    acordes: z.array(z.string()),
    intensidad: z.enum(INTENSITIES),
    creado_por: z.string().nullable(),
    estado: z.string(),
  }),
})

export type CollectionItem = z.infer<typeof itemSchema>

const COLUMNS =
  'id, nota_personal, perfumes (id, marca, nombre, concentracion, familias, acordes, intensidad, creado_por, estado)'

export async function listCollection(): Promise<CollectionItem[]> {
  const { data, error } = await supabase
    .from('coleccion')
    .select(COLUMNS)
    .order('agregado_en', { ascending: false })
  if (error) throw error
  return z.array(itemSchema).parse(data)
}

export async function getItem(id: string): Promise<CollectionItem | null> {
  const { data, error } = await supabase
    .from('coleccion')
    .select(COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data ? itemSchema.parse(data) : null
}

/** Columnas del catálogo a partir del formulario. */
function toPerfume(values: PerfumeValues) {
  // nota_personal no es del catálogo: va en la tabla coleccion
  const { marca, nombre, concentracion, familias, acordes, intensidad } = values
  return {
    marca,
    nombre,
    concentracion,
    familias,
    acordes,
    intensidad,
    marca_normalizada: normalize(values.marca),
    nombre_normalizado: normalize(values.nombre),
  }
}

/** Devuelve el id del perfume del catálogo; si no existe, lo crea. */
/** De dónde salieron los datos de un perfume nuevo del catálogo. */
type Source = 'editado_por_usuario' | 'estimado_ia'

async function findOrCreatePerfume(
  values: PerfumeValues,
  fuente: Source,
): Promise<string> {
  const perfume = { ...toPerfume(values), fuente }
  const find = () =>
    supabase
      .from('perfumes')
      .select('id')
      .eq('marca_normalizada', perfume.marca_normalizada)
      .eq('nombre_normalizado', perfume.nombre_normalizado)
      .eq('concentracion', perfume.concentracion)
      .maybeSingle()

  const found = await find()
  if (found.error) throw found.error
  if (found.data) return found.data.id

  const created = await supabase.from('perfumes').insert(perfume).select('id').single()
  if (!created.error) return created.data.id
  // Otra persona lo creó entre la búsqueda y el alta: usamos el suyo
  if (created.error.code === DUPLICATE) {
    const again = await find()
    if (again.data) return again.data.id
  }
  throw created.error
}

export async function addPerfume(
  values: PerfumeValues,
  source: Source,
): Promise<string | null> {
  const perfumeId = await findOrCreatePerfume(values, source)
  const { error } = await supabase
    .from('coleccion')
    .insert({ perfume_id: perfumeId, nota_personal: values.nota_personal || null })
  if (!error) return null
  if (error.code === DUPLICATE) return errors.duplicateInCollection
  throw error
}

/** Los datos del perfume solo se cambian si lo creó este usuario (canEditPerfume). */
export async function updateItem(
  item: CollectionItem,
  values: PerfumeValues,
  canEditPerfume: boolean,
): Promise<string | null> {
  if (canEditPerfume) {
    const { error } = await supabase
      .from('perfumes')
      .update(toPerfume(values))
      .eq('id', item.perfumes.id)
    if (error?.code === DUPLICATE) return errors.duplicateInCatalog
    if (error) throw error
  }
  const { error } = await supabase
    .from('coleccion')
    .update({ nota_personal: values.nota_personal || null })
    .eq('id', item.id)
  if (error) throw error
  return null
}

export async function removeItem(id: string) {
  const { error } = await supabase.from('coleccion').delete().eq('id', id)
  if (error) throw error
}
