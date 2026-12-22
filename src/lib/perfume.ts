// Reglas de los perfumes: listas cerradas, normalización y validación. Sin React ni red.
import { z } from 'zod'
import { es } from '../i18n/es.ts'

// La recomendación diaria se va a basar en estas listas, por eso son cerradas
export const FAMILIES = [
  'citrica',
  'acuatica',
  'fresca',
  'floral',
  'frutal',
  'especiada',
  'amaderada',
  'ambar',
  'gourmand',
] as const
export const CONCENTRATIONS = [
  'Eau de Cologne',
  'Eau de Toilette',
  'Eau de Parfum',
  'Parfum',
] as const
export const INTENSITIES = ['liviano', 'medio', 'pesado'] as const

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
