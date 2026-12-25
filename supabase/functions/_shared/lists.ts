// Listas cerradas de la app. Única fuente: la usan el frontend (src/lib/perfume.ts)
// y la función de backend. Sin importaciones, para que funcione en los dos lados.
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
  'Body Splash',
  'Eau de Cologne',
  'Eau de Toilette',
  'Eau de Parfum',
  'Parfum',
] as const
export const INTENSITIES = ['liviano', 'medio', 'pesado'] as const
