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

// Dibujos de frasco (src/components/BottleArt.tsx). El nombre describe la silueta: con
// eso la IA elige el más parecido
export const BOTTLE_SHAPES = [
  'rectangular',
  'conico_curvo',
  'redondo',
  'torre',
  'cilindro',
  'body_splash',
  'cuadrado',
  'ancho_bajo',
  'ovalado',
  'corazon',
  'hexagonal',
  'diamante',
  'petaca',
  'trapecio',
  'trapecio_invertido',
  'campana',
  'botella_cuello',
  'manzana',
  'estrella',
  'curvas',
  'arco',
  'gota',
  'reloj_arena',
  'facetado',
] as const
export const BOTTLE_COLORS = [
  'dorado',
  'ambar',
  'naranja',
  'rojo',
  'rosa',
  'violeta',
  'azul',
  'celeste',
  'verde',
  'marron',
  'negro',
  'transparente',
] as const
