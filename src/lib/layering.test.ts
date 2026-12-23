import { describe, expect, it } from 'vitest'
import { suggestLayering } from './layering.ts'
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
