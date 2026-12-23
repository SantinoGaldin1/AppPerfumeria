import { describe, expect, it } from 'vitest'
import { layeringSprays, spraysFor } from './sprays.ts'

describe('atomizaciones', () => {
  it('menos cuanto más pesado', () => {
    expect(
      (['liviano', 'medio', 'pesado'] as const).map((i) =>
        spraysFor(i, undefined, 'diario'),
      ),
    ).toEqual([4, 3, 2])
  })

  it('se ajusta por clima y ocasión, sin bajar de una', () => {
    expect(spraysFor('medio', 'frio', 'salida')).toBe(5)
    expect(spraysFor('medio', 'calor', 'trabajo')).toBe(1)
    expect(spraysFor('pesado', 'calor', 'deporte')).toBe(1)
  })

  it('al combinar usa menos de cada uno', () => {
    expect(layeringSprays('pesado', 'liviano', 'templado', 'diario')).toEqual({
      base: 1,
      top: 2,
    })
    expect(layeringSprays('pesado', 'medio', 'calor', 'trabajo')).toEqual({
      base: 1,
      top: 1,
    })
  })
})
