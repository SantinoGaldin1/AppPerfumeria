import { describe, expect, it } from 'vitest'
import { INTENSITIES, CONCENTRATIONS } from './perfume.ts'
import { OCCASIONS } from './recommendation.ts'
import { layeringSprays, spraysFor, sprayZones } from './sprays.ts'

const heavy = {
  intensidad: 'pesado' as const,
  familias: ['ambar' as const],
  concentracion: 'Eau de Parfum',
}
const citrus = {
  intensidad: 'liviano' as const,
  familias: ['citrica' as const],
  concentracion: 'Eau de Toilette',
}

describe('atomizaciones', () => {
  it('los botones siempre suben y bajan, dentro de los límites', () => {
    for (const intensidad of INTENSITIES)
      for (const concentracion of ['', ...CONCENTRATIONS])
        for (const familias of [citrus.familias, heavy.familias])
          for (const climate of [undefined, 'calor', 'frio', 'templado'] as const)
            for (const occasion of OCCASIONS) {
              const perfume = { intensidad, concentracion, familias }
              const [low, mid, high] = (
                ['tranquila', 'normal', 'presencia'] as const
              ).map((presence) => spraysFor(perfume, climate, occasion, presence))
              expect(low).toBeGreaterThanOrEqual(5)
              expect(low).toBeLessThan(mid)
              expect(mid).toBeLessThan(high)
              expect(high).toBeLessThanOrEqual(11)
              // Impar: siempre hay una en la nuca
              expect(sprayZones(mid)).toContainEqual(['nuca', 1])
              expect(sprayZones(low)).toContainEqual(['nuca', 1])
              expect(sprayZones(high)).toContainEqual(['nuca', 1])
            }
  })

  it('una salida con frío y presencia llega a 11', () => {
    expect(spraysFor(citrus, 'frio', 'salida', 'presencia')).toBe(11)
  })

  it('al combinar, la base lleva más que el de arriba', () => {
    const { base, top } = layeringSprays(heavy, citrus, 'templado', 'diario')
    expect(base).toBeGreaterThan(top)
  })
})

it('la proyección del frasco suma o resta un par, sin salirse de los límites', () => {
  const perfume = { intensidad: 'medio', familias: [], concentracion: '' } as const
  const count = (proyeccion: 'suave' | 'moderada' | 'fuerte') =>
    spraysFor({ ...perfume, familias: [], proyeccion }, 'templado', 'diario')
  expect([count('suave'), count('moderada'), count('fuerte')]).toEqual([9, 7, 5])
  expect(
    spraysFor(
      { ...perfume, familias: [], proyeccion: 'suave' },
      'frio',
      'salida',
      'presencia',
    ),
  ).toBeLessThanOrEqual(11)
})

describe('body splash', () => {
  const base = { intensidad: 'medio' as const, familias: [] }
  it('pide más que un Eau de Parfum', () => {
    const splash = spraysFor(
      { ...base, concentracion: 'Body Splash' },
      undefined,
      'diario',
    )
    const parfum = spraysFor(
      { ...base, concentracion: 'Eau de Parfum' },
      undefined,
      'diario',
    )
    expect(splash).toBeGreaterThan(parfum)
  })
})

it('al combinar van más y los dos comparten el pecho', () => {
  const perfume = { intensidad: 'medio' as const, familias: [], concentracion: '' }
  const { base, top } = layeringSprays(perfume, perfume, 'templado', 'diario')
  expect([base, top]).toEqual([7, 4])
  expect(sprayZones(base, 'base')).toContainEqual(['nuca', 1])
  expect(sprayZones(base, 'base').map(([zone]) => zone)).toContain('pecho')
  expect(sprayZones(top, 'encima').map(([zone]) => zone)).toContain('pecho')
  for (const count of [5, 9, 12]) {
    expect(sprayZones(count).reduce((sum, [, n]) => sum + n, 0)).toBe(count)
  }
})

it('ninguna zona de dos lados queda despareja', () => {
  for (const layer of ['solo', 'base', 'encima'] as const) {
    for (let count = 3; count <= 8; count++) {
      const zones = sprayZones(count, layer)
      expect(zones.reduce((sum, [, n]) => sum + n, 0)).toBe(count)
      for (const [zone, n] of zones) if (zone !== 'nuca') expect(n % 2).toBe(0)
    }
  }
})
