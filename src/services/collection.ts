// Acceso a la colección y al catálogo de perfumes. RLS en la base garantiza que cada
// usuario solo toque lo suyo; acá no se vuelve a comprobar.
// Las funciones que escriben devuelven el mensaje de error, o null si salió bien.
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import { es } from '../i18n/es.ts'
import {
  DURATIONS,
  FAMILIES,
  INTENSITIES,
  isSamePerfume,
  normalize,
  PROJECTIONS,
  colorField,
  shapeField,
  searchWords,
  type PerfumeValues,
} from '../lib/perfume.ts'
import { listCorrections } from './feedback.ts'
import { thumbnail } from './image.ts'
import { moveOldPhotos, removePhoto, shownPhoto, uploadPhoto } from './photos.ts'
import { supabase } from './supabase.ts'

const { errors } = es.perfume
const DUPLICATE = '23505' // código de PostgreSQL para "ya existe"

// "Mi frasco": solo de la colección de cada persona. La Wishlist no lo tiene
const bottleShape = {
  es_dupe: z.boolean().nullable().default(null),
  no_original: z.boolean().nullable().default(null),
  dupe_de: z.string().nullable().default(null),
  duracion: z.enum(DURATIONS).nullable().default(null),
  proyeccion: z.enum(PROJECTIONS).nullable().default(null),
  // Dibujo elegido para este frasco; vacío usa el del catálogo
  forma: shapeField.nullable().default(null),
  color: colorField.nullable().default(null),
  // true: el dibujo en vez de su foto; null sigue la preferencia de Perfil
  ver_dibujo: z.boolean().nullable().default(null),
}
export type Bottle = z.infer<z.ZodObject<typeof bottleShape>>

// Lo que devuelve la base también es un dato externo: se valida
const itemSchema = z.object({
  ...bottleShape,
  id: z.string(),
  nota_personal: z.string().nullable(),
  // Miniatura propia (ruta en Storage o incrustada); la Wishlist no tiene
  foto: z.string().nullable().default(null).transform(shownPhoto),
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
    forma: shapeField.default(''),
    color: colorField.default(''),
  }),
})

export type CollectionItem = z.infer<typeof itemSchema> & {
  /** Los datos del catálogo, si la persona los corrigió para sí */
  original?: Pick<CatalogPerfume, 'intensidad' | 'familias'>
}
export type CatalogPerfume = z.infer<typeof itemSchema>['perfumes']

const COLUMNS =
  'id, nota_personal, perfumes (id, marca, nombre, concentracion, familias, acordes, intensidad, creado_por, estado, forma, color)'

// ponytail: la miniatura viaja con la lista; con cientos de perfumes, pasar a Storage
const OWNED = `foto, es_dupe, no_original, dupe_de, duracion, proyeccion, forma, color, ver_dibujo, ${COLUMNS}`

/** Aplica las correcciones propias: así las ven Hoy, Combinar y los filtros. */
async function withCorrections(items: CollectionItem[]): Promise<CollectionItem[]> {
  const own = new Map((await listCorrections()).map((c) => [c.perfume_id, c]))
  return items.map((item) => {
    const fix = own.get(item.perfumes.id)
    if (!fix) return item
    const { intensidad, familias } = item.perfumes
    return {
      ...item,
      original: { intensidad, familias },
      perfumes: { ...item.perfumes, intensidad: fix.intensidad, familias: fix.familias },
    }
  })
}

export async function listCollection(): Promise<CollectionItem[]> {
  const { data, error } = await supabase
    .from('coleccion')
    .select(OWNED)
    .order('agregado_en', { ascending: false })
  if (error) throw error
  const items = z.array(itemSchema).parse(data)
  void moveOldPhotos(items).catch(() => {})
  return withCorrections(items)
}

export async function getItem(id: string): Promise<CollectionItem | null> {
  const { data, error } = await supabase
    .from('coleccion')
    .select(OWNED)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data ? (await withCorrections([itemSchema.parse(data)]))[0] : null
}

/** Catálogo compartido por texto: cada palabra puede estar en la marca o en el nombre. */
export async function searchCatalog(query: string, limit = 8): Promise<CatalogPerfume[]> {
  const words = searchWords(query)
  // Sin texto solo tiene sentido para recorrer el catálogo (límite grande)
  if (!words.length && limit <= 8) return []
  let request = supabase
    .from('perfumes')
    .select(
      'id, marca, nombre, concentracion, familias, acordes, intensidad, creado_por, estado, forma, color',
    )
    // Lo pendiente de aprobar no se ofrece, ni siquiera a quien lo cargó
    .eq('publico', true)
  for (const word of words) {
    request = request.or(
      `marca_normalizada.ilike.%${word}%,nombre_normalizado.ilike.%${word}%`,
    )
  }
  const { data, error } = await request
    .order('marca_normalizada')
    .order('nombre_normalizado')
    .limit(limit)
  if (error) throw error
  return z.array(itemSchema.shape.perfumes).parse(data)
}

/** Perfumes del catálogo compartido que coinciden con lo que se leyó en la foto. */
export async function findInCatalog(reading: {
  marca: string
  nombre: string
  concentracion: string
}): Promise<CatalogPerfume[]> {
  // ponytail: busca por marca o por nombre exactos; si la IA partió distinto los dos,
  // no lo encuentra. Con un catálogo grande, pasar a búsqueda por similitud (pg_trgm).
  const results = await Promise.all(
    (['marca', 'nombre'] as const).map((field) =>
      supabase
        .from('perfumes')
        .select(
          'id, marca, nombre, concentracion, familias, acordes, intensidad, creado_por, estado, forma, color',
        )
        .eq(
          field === 'marca' ? 'marca_normalizada' : 'nombre_normalizado',
          normalize(reading[field]),
        )
        .eq('publico', true)
        .limit(200),
    ),
  )
  const found = new Map<string, CatalogPerfume>()
  for (const { data, error } of results) {
    if (error) throw error
    for (const perfume of z.array(itemSchema.shape.perfumes).parse(data)) {
      if (isSamePerfume(reading, perfume)) found.set(perfume.id, perfume)
    }
  }
  return [...found.values()]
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
    // Vacío no se manda: al editar no tiene que borrar el dibujo guardado
    ...(values.forma && { forma: values.forma }),
    ...(values.color && { color: values.color }),
  }
}

/** De dónde salieron los datos de un perfume nuevo del catálogo. */
type Source = 'editado_por_usuario' | 'estimado_ia'

/** Devuelve el id del perfume del catálogo; si no existe, lo crea. */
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

  // Puede que otra persona lo haya cargado y todavía no sea público
  const hidden = await supabase.rpc('perfume_existente', {
    p_marca: perfume.marca_normalizada,
    p_nombre: perfume.nombre_normalizado,
    p_concentracion: perfume.concentracion,
  })
  if (typeof hidden.data === 'string') return hidden.data

  const created = await supabase.from('perfumes').insert(perfume).select('id').single()
  if (!created.error) return created.data.id
  // Otra persona lo creó entre la búsqueda y el alta: usamos el suyo
  if (created.error.code === DUPLICATE) {
    const again = await find()
    if (again.data) return again.data.id
  }
  throw created.error
}

/** Dónde se guarda un perfume: lo que tengo o lo que quiero comprar. */
export type List = 'coleccion' | 'deseados'

/** La base rechaza los cambios al catálogo de una cuenta suspendida. */
const isSuspended = (error: unknown) =>
  String((error as { message?: string })?.message).includes('cuenta_suspendida')

export async function addPerfume(
  values: PerfumeValues,
  source: Source,
  list: List = 'coleccion',
  photo = '',
  drawing: boolean | null = null,
): Promise<string | null> {
  let perfumeId: string
  try {
    perfumeId = await findOrCreatePerfume(values, source)
  } catch (error) {
    if (isSuspended(error)) return errors.suspended
    throw error
  }
  const { forma, color } = values
  return addToList(perfumeId, values.nota_personal, list, photo, {
    forma,
    color,
    ver_dibujo: drawing,
  })
}

/** Suma a una lista un perfume que ya está en el catálogo. */
export async function addToList(
  perfumeId: string,
  note = '',
  list: List = 'coleccion',
  photo = '',
  look: { forma?: string; color?: string; ver_dibujo?: boolean | null } = {},
): Promise<string | null> {
  // Si no se puede achicar, se guarda sin foto: no vale perder el perfume por eso
  const small =
    photo && list === 'coleccion' ? await thumbnail(photo).catch(() => null) : null
  const foto = small && (await uploadPhoto(small).catch(() => small))
  const { error } = await supabase.from(list).insert({
    perfume_id: perfumeId,
    nota_personal: note || null,
    ...(foto && { foto }),
    // La Wishlist no guarda dibujo propio: usa el del catálogo
    ...(list === 'coleccion' && look.forma && { forma: look.forma }),
    ...(list === 'coleccion' && look.color && { color: look.color }),
    ...(list === 'coleccion' &&
      look.ver_dibujo != null && { ver_dibujo: look.ver_dibujo }),
  })
  if (!error) return null
  await removePhoto(foto) // no quedó guardada: el archivo sobra
  if (error.code === DUPLICATE) {
    return list === 'coleccion'
      ? errors.duplicateInCollection
      : errors.duplicateInWishlist
  }
  throw error
}

export async function saveBottle(itemId: string, change: Partial<Bottle>) {
  const { error } = await supabase.from('coleccion').update(change).eq('id', itemId)
  if (error) throw error
  cache.refresh()
}

/** photo: la miniatura ya encuadrada, como data URL. */
export async function savePhoto(itemId: string, photo: string) {
  const before = (await getItem(itemId))?.foto ?? null
  const stored = await uploadPhoto(photo)
  const { error } = await supabase
    .from('coleccion')
    .update({ foto: stored })
    .eq('id', itemId)
  if (error) {
    await removePhoto(stored)
    throw error
  }
  await removePhoto(before)
  cache.refresh()
}

export async function listWishlist(): Promise<CollectionItem[]> {
  const { data, error } = await supabase
    .from('deseados')
    .select(COLUMNS)
    .order('agregado_en', { ascending: false })
  if (error) throw error
  return z.array(itemSchema).parse(data)
}

export async function removeWish(id: string) {
  const { error } = await supabase.from('deseados').delete().eq('id', id)
  if (error) throw error
  cache.refresh()
}

/** "Ya lo compré": pasa a la colección y sale de la Wishlist. */
export async function buyWish(item: CollectionItem) {
  // Si ya estaba en la colección devuelve un aviso: igual se saca de la Wishlist
  await addToList(item.perfumes.id, item.nota_personal ?? '')
  await removeWish(item.id)
}

/** Los datos del perfume solo se cambian si lo creó este usuario (canEditPerfume). */
export async function updateItem(
  item: CollectionItem,
  values: PerfumeValues,
  canEditPerfume: boolean,
): Promise<string | null> {
  let locked = false
  if (canEditPerfume) {
    const { data, error } = await supabase
      .from('perfumes')
      .update(toPerfume(values))
      .eq('id', item.perfumes.id)
      .select('id')
    if (error?.code === DUPLICATE) return errors.duplicateInCatalog
    if (error && isSuspended(error)) return errors.suspended
    if (error) throw error
    // La base no lo deja cambiar si otra persona ya lo tiene
    locked = data.length === 0
  }
  const { error } = await supabase
    .from('coleccion')
    .update({ nota_personal: values.nota_personal || null })
    .eq('id', item.id)
  if (error) throw error
  return locked ? errors.sharedPerfume : null
}

/** Suma varios del catálogo a la colección; los que ya estaban se ignoran. */
export async function addMany(perfumeIds: string[]) {
  const { error } = await supabase.from('coleccion').upsert(
    perfumeIds.map((id) => ({ perfume_id: id })),
    { onConflict: 'usuario_id,perfume_id', ignoreDuplicates: true },
  )
  if (error) throw error
  cache.refresh()
}

export async function removeItem(id: string) {
  const { data, error } = await supabase
    .from('coleccion')
    .delete()
    .eq('id', id)
    .select('foto')
  if (error) throw error
  await removePhoto(data?.[0]?.foto ?? null)
}
