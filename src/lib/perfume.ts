// Reglas de los perfumes: listas cerradas, normalización y validación. Sin React ni red.
import { z } from 'zod'
import {
  CONCENTRATIONS,
  FAMILIES,
  INTENSITIES,
} from '../../supabase/functions/_shared/lists.ts'
import { es } from '../i18n/es.ts'

// La recomendación diaria se va a basar en estas listas, por eso son cerradas
export { CONCENTRATIONS, FAMILIES, INTENSITIES }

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
})

export type PerfumeValues = z.infer<typeof perfumeSchema>

/** Quita la marca si el nombre la repite: "Kevin" + "Kevin Black" → "Black". */
export function stripBrand(marca: string, nombre: string): string {
  const brand = `${marca.trim()} `
  const name = nombre.trim()
  return brand.trim() && normalize(name).startsWith(normalize(brand) + ' ')
    ? name.slice(brand.length).trim()
    : name
}

type Identity = { marca: string; nombre: string; concentracion: string }

/**
 * ¿Son el mismo perfume? Se compara marca y nombre juntos, porque la IA a veces
 * reparte distinto las palabras. Dos concentraciones distintas son dos perfumes;
 * si una no se conoce, se considera el mismo.
 */
export function isSamePerfume(a: Identity, b: Identity): boolean {
  const key = (p: Identity) => normalize(`${p.marca} ${stripBrand(p.marca, p.nombre)}`)
  if (!a.marca.trim() || !a.nombre.trim() || key(a) !== key(b)) return false
  return !a.concentracion || !b.concentracion || a.concentracion === b.concentracion
}
