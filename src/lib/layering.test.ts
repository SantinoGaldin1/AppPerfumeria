import { describe, expect, it } from 'vitest'
import { bestPairs, rateLayering, suggestLayering } from './layering.ts'
import type { Family, Intensity } from './perfume.ts'

const perfume = (intensidad: Intensity, acordes: string[], familia: Family) => ({
  intensidad,
  acordes,
  familias: [familia],
})
const heavy = perfume('pesado', ['Vainilla', 'cuero'], 'ambar')
const light = perfume('liviano', ['limón'], 'citrica')
const match = perfume('liviano', ['vainílla'], 'fresca')
const twin = perfume('pesado', ['vainilla'], 'gourmand')
const suggest = (pick: typeof heavy, others: (typeof heavy)[]) =>
  suggestLayering(pick, others, (p) => p)

describe('suggestLayering', () => {
  it('el pesado va de base, sea cual sea el recomendado', () => {
    expect(suggest(heavy, [light])).toMatchObject({ base: heavy, top: light })
    expect(suggest(light, [heavy])).toMatchObject({ base: heavy, top: light })
  })

  it('prefiere el que comparte acordes', () => {
    const result = suggest(heavy, [heavy, light, match])
    expect(result).toMatchObject({ top: match, shared: ['Vainilla'] })
  })

  it('no combina dos de la misma intensidad', () => {
    expect(suggest(heavy, [heavy, twin])).toBeUndefined()
    expect(suggest(heavy, [])).toBeUndefined()
  })
})

describe('rateLayering', () => {
  const rate = (a: typeof heavy, b: typeof heavy) => rateLayering(a, b, (p) => p)

  it('ordena base y arriba aunque se elijan al revés', () => {
    expect(rate(match, heavy)).toMatchObject({
      base: heavy,
      top: match,
      level: 'ideal',
    })
  })

  it('avisa que no conviene juntar dos pesados y dulces', () => {
    expect(rate(heavy, twin).level).toBe('evitar')
  })

  it('sin nada en común queda para probar', () => {
    expect(rate(heavy, light).level).toBe('probar')
  })

  it('las mejores parejas van ordenadas y sin las dudosas', () => {
    const pairs = bestPairs([heavy, light, match, twin], (p) => p)
    expect(pairs[0].level).toBe('ideal')
    expect(pairs.every((p) => p.level === 'ideal' || p.level === 'buena')).toBe(true)
  })
})
