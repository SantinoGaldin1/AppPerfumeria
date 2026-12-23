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
