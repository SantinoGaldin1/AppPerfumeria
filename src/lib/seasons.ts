// Para qué estación va un perfume. Se deduce de sus familias e intensidad: el catálogo no
// guarda estaciones. Lógica pura.
import type { Family, Intensity } from './perfume.ts'

export const SEASONS = ['verano', 'otono', 'invierno', 'primavera'] as const
export type Season = (typeof SEASONS)[number]

// "no" es la intensidad que no va en esa estación
const RULES: Record<Season, { families: Family[]; no: Intensity }> = {
  verano: { families: ['citrica', 'acuatica', 'fresca', 'frutal'], no: 'pesado' },
  otono: { families: ['amaderada', 'especiada', 'frutal', 'floral'], no: 'liviano' },
  invierno: {
    families: ['ambar', 'amaderada', 'gourmand', 'especiada'],
    no: 'liviano',
  },
  primavera: { families: ['floral', 'frutal', 'fresca', 'citrica'], no: 'pesado' },
}

export function suitsSeason(
  perfume: { familias: Family[]; intensidad: Intensity },
  season: Season,
): boolean {
  const { families, no } = RULES[season]
  return perfume.intensidad !== no && perfume.familias.some((f) => families.includes(f))
}
