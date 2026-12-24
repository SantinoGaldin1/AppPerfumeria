// Combinaciones (layering) por reglas propias, sin IA. Se trabaja con familias,
// acordes e intensidad, no con la pirámide de notas.
import { INTENSITIES, normalize, type Family, type Intensity } from './perfume.ts'

type Perfume = { familias: Family[]; acordes: string[]; intensidad: Intensity }

export type Layering<T> = {
  base: T // el más pesado: va primero, sobre la piel
  top: T // el más liviano: va arriba
  shared: string[] // acordes que tienen en común
}

const weight = (perfume: Perfume) => INTENSITIES.indexOf(perfume.intensidad)

/** Acordes de "a" que también tiene "b", sin mirar tildes ni mayúsculas. */
function sharedAccords(a: Perfume, b: Perfume) {
  const other = new Set(b.acordes.map(normalize))
  return a.acordes.filter((accord) => other.has(normalize(accord)))
}

function affinity(a: Perfume, b: Perfume) {
  const families = a.familias.filter((family) => b.familias.includes(family))
  return sharedAccords(a, b).length * 2 + families.length
}

/**
 * Busca con qué combinar "pick". Solo entre intensidades distintas: así siempre
 * hay una base y un perfume arriba, y nunca quedan dos pesados juntos. Ante un
 * empate gana el primero de "others", que ya vienen ordenados por recomendación.
 */
export function suggestLayering<T>(
  pick: T,
  others: T[],
  perfumeOf: (item: T) => Perfume,
): Layering<T> | undefined {
  const chosen = perfumeOf(pick)
  let partner: T | undefined
  let best = -1
  for (const item of others) {
    const perfume = perfumeOf(item)
    if (weight(perfume) === weight(chosen)) continue
    const points = affinity(chosen, perfume)
    if (points > best) [partner, best] = [item, points]
  }
  if (!partner) return undefined

  const heavier = weight(perfumeOf(partner)) > weight(chosen)
  const [base, top] = heavier ? [partner, pick] : [pick, partner]
  return { base, top, shared: sharedAccords(perfumeOf(base), perfumeOf(top)) }
}

/** De mejor a peor. */
export type Level = 'ideal' | 'buena' | 'probar' | 'evitar'

export type Rating<T> = Layering<T> & {
  level: Level
  families: Family[] // familias en común
  sameWeight: boolean // no hay una base clara
  score: number // para ordenar: más alto, mejor
}

const SWEET: Family[] = ['gourmand', 'ambar']
const LEVEL_POINTS: Record<Level, number> = { ideal: 3, buena: 2, probar: 1, evitar: 0 }

/**
 * Qué tan bien se llevan dos perfumes elegidos a mano. El más pesado siempre queda
 * de base; si pesan lo mismo, queda primero el primero.
 */
export function rateLayering<T>(
  first: T,
  second: T,
  perfumeOf: (item: T) => Perfume,
): Rating<T> {
  const a = perfumeOf(first)
  const b = perfumeOf(second)
  const [base, top] = weight(b) > weight(a) ? [second, first] : [first, second]
  const shared = sharedAccords(perfumeOf(base), perfumeOf(top))
  const families = a.familias.filter((family) => b.familias.includes(family))
  const sameWeight = weight(a) === weight(b)
  const sweet = [a, b].every((p) => p.familias.some((f) => SWEET.includes(f)))

  let level: Level
  if (a.intensidad === 'pesado' && b.intensidad === 'pesado')
    level = sweet ? 'evitar' : 'probar'
  else if (sameWeight) level = shared.length ? 'buena' : 'probar'
  else if (shared.length) level = 'ideal'
  else level = families.length ? 'buena' : 'probar'

  const score = LEVEL_POINTS[level] * 100 + affinity(a, b)
  return { base, top, shared, families, sameWeight, level, score }
}

/** Las mejores parejas de la colección (solo las recomendables). */
export function bestPairs<T>(items: T[], perfumeOf: (item: T) => Perfume, limit = 3) {
  return items
    .flatMap((a, i) => items.slice(i + 1).map((b) => rateLayering(a, b, perfumeOf)))
    .filter((pair) => pair.level === 'ideal' || pair.level === 'buena')
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
}
