// Reglas de los perfumes: listas cerradas, normalización y validación. Sin React ni red.
import { z } from 'zod'
import {
  BOTTLE_COLORS,
  BOTTLE_SHAPES,
  CONCENTRATIONS,
  FAMILIES,
  INTENSITIES,
} from '../../supabase/functions/_shared/lists.ts'
import { es } from '../i18n/es.ts'

// La recomendación diaria se va a basar en estas listas, por eso son cerradas
export { BOTTLE_COLORS, BOTTLE_SHAPES, CONCENTRATIONS, FAMILIES, INTENSITIES }

export type BottleShape = (typeof BOTTLE_SHAPES)[number]
export type BottleColor = (typeof BOTTLE_COLORS)[number]
/** Vacío = automático. Un valor desconocido también, para no romper la pantalla. */
export const shapeField = z.enum(['', ...BOTTLE_SHAPES]).catch('')
export const colorField = z.enum(['', ...BOTTLE_COLORS]).catch('')

/** Acordes más comunes, para elegirlos tocando en vez de escribir. */
export const COMMON_ACCORDS = [
  'vainilla',
  'cítrico',
  'floral',
  'frutal',
  'dulce',
  'amaderado',
  'fresco',
  'especiado',
  'ámbar',
  'almizcle',
  'cuero',
  'tabaco',
  'café',
  'coco',
  'caramelo',
  'chocolate',
  'rosa',
  'jazmín',
  'lavanda',
  'bergamota',
  'pachulí',
  'oud',
  'marino',
  'aromático',
]

/** Agrega o saca un acorde del texto separado por comas. */
export function toggleAccord(text: string, accord: string) {
  const accords = parseAccords(text)
  const next = accords.includes(accord)
    ? accords.filter((other) => other !== accord)
    : [...accords, accord]
  return next.join(', ')
}

type Look = { forma?: string | null; color?: string | null }
/** Cómo se dibuja un frasco: manda lo que eligió la persona y si no, lo del catálogo. */
export function lookOf(item: Look & { perfumes: Look }) {
  return {
    shape: item.forma || item.perfumes.forma || undefined,
    color: item.color || item.perfumes.color || undefined,
  }
}

export type Family = (typeof FAMILIES)[number]
export type Intensity = (typeof INTENSITIES)[number]

/** Minúsculas, sin tildes y sin espacios de más: así se comparan marcas y nombres. */
export function normalize(text: string): string {
  return text
    .normalize('NFD') // separa la letra de su tilde
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** "Vainilla, cuero , " → ['vainilla', 'cuero'] sin repetidos. */
export function parseAccords(text: string): string[] {
  const accords = text.split(',').map((accord) => accord.trim().toLowerCase())
  return [...new Set(accords.filter(Boolean))].slice(0, 10)
}

const { errors } = es.perfume
const shortText = (missing: string) =>
  z.string().trim().min(1, missing).max(80, errors.tooLong)

export const perfumeSchema = z.object({
  marca: shortText(errors.missingBrand),
  nombre: shortText(errors.missingName),
  concentracion: z.enum(['', ...CONCENTRATIONS]),
  familias: z.array(z.enum(FAMILIES)).min(1, errors.missingFamily),
  acordes: z.string().max(300, errors.tooLong).transform(parseAccords),
  intensidad: z.enum(INTENSITIES, errors.missingIntensity),
  nota_personal: z.string().trim().max(500, errors.tooLong),
  forma: shapeField.default(''),
  color: colorField.default(''),
})

export type PerfumeValues = z.infer<typeof perfumeSchema>

/**
 * Quita la marca si el nombre la repite, al principio o al final:
 * "Kevin" + "Kevin Black" → "Black". Si el nombre es solo la marca, se deja.
 */
export function stripBrand(marca: string, nombre: string): string {
  const brand = normalize(marca)
  const words = nombre.trim().split(/\s+/)
  const size = brand.split(' ').length
  if (!brand || words.length <= size) return nombre.trim()
  if (normalize(words.slice(0, size).join(' ')) === brand) {
    return words.slice(size).join(' ')
  }
  if (normalize(words.slice(-size).join(' ')) === brand) {
    return words.slice(0, -size).join(' ')
  }
  return words.join(' ')
}

type Identity = { marca: string; nombre: string; concentracion: string }

/**
 * ¿Son el mismo perfume? Se comparan las palabras de marca y nombre juntas, sin
 * importar el orden ni las repetidas, porque la IA a veces las reparte distinto.
 * Dos concentraciones distintas son dos perfumes; si una no se conoce, se
 * considera el mismo.
 */
export function isSamePerfume(a: Identity, b: Identity): boolean {
  const key = (p: Identity) =>
    [...new Set(normalize(`${p.marca} ${p.nombre}`).split(' '))].sort().join(' ')
  if (!a.marca.trim() || !a.nombre.trim() || key(a) !== key(b)) return false
  return !a.concentracion || !b.concentracion || a.concentracion === b.concentracion
}

/** Para mostrar: cada acorde con mayúscula inicial, separados por comas y con punto. */
export function formatAccords(accords: string[]): string {
  if (!accords.length) return ''
  const list = accords.map((accord) => accord.charAt(0).toUpperCase() + accord.slice(1))
  return `${list.join(', ')}.`
}

/** Palabras de una búsqueda, sin tildes ni signos (que rompen el filtro de la base). */
export function searchWords(query: string): string[] {
  return normalize(query)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .slice(0, 6)
}

/** true si la marca y el nombre tienen todas las palabras buscadas, en cualquier orden. */
export function matchesSearch(
  perfume: { marca: string; nombre: string },
  query: string,
): boolean {
  const text = normalize(`${perfume.marca} ${perfume.nombre}`)
  return searchWords(query).every((word) => text.includes(word))
}

/** Cómo rinde el frasco de cada persona (ver "Mi frasco"). */
export const DURATIONS = ['corta', 'media', 'larga'] as const
export const PROJECTIONS = ['suave', 'moderada', 'fuerte'] as const
export type Projection = (typeof PROJECTIONS)[number]

/** Qué frasco es. null si la persona no lo dijo. */
export function bottleKind(bottle: {
  es_dupe?: boolean | null
  no_original?: boolean | null
}) {
  if (bottle.no_original) return 'no_original'
  if (bottle.es_dupe) return 'dupe'
  return bottle.es_dupe === false ? 'original' : null
}

/** La foto a mostrar: ninguna si para este frasco (o en general) se prefiere el dibujo. */
export function photoOf(
  item: { foto?: string | null; ver_dibujo?: boolean | null },
  preferDrawings: boolean,
) {
  return (item.ver_dibujo ?? preferDrawings) ? null : item.foto
}
