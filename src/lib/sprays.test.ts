import { describe, expect, it } from 'vitest'
import { INTENSITIES, CONCENTRATIONS } from './perfume.ts'
import { OCCASIONS } from './recommendation.ts'
import { layeringSprays, spraysFor } from './sprays.ts'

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
              expect(high).toBeLessThanOrEqual(occasion === 'salida' ? 12 : 9)
            }
  })

  it('el clima cambia cuánto se suma', () => {
    const extra = (climate: 'frio' | 'calor') =>
      spraysFor(heavy, climate, 'salida', 'presencia') -
      spraysFor(heavy, climate, 'salida')
    expect(extra('frio')).toBeGreaterThan(extra('calor'))
  })

  it('una salida con frío y presencia llega a 12', () => {
    expect(spraysFor(citrus, 'frio', 'salida', 'presencia')).toBe(12)
  })

  it('al combinar, la base lleva más que el de arriba', () => {
    const { base, top } = layeringSprays(heavy, citrus, 'templado', 'diario')
    expect(base).toBeGreaterThan(top)
  })
})

it('la proyección del frasco suma o resta una, sin salirse de los límites', () => {
  const perfume = { intensidad: 'medio', familias: [], concentracion: '' } as const
  const count = (proyeccion: 'suave' | 'moderada' | 'fuerte') =>
    spraysFor({ ...perfume, familias: [], proyeccion }, 'templado', 'diario')
  expect([count('suave'), count('moderada'), count('fuerte')]).toEqual([8, 7, 6])
  expect(
    spraysFor(
      { ...perfume, familias: [], proyeccion: 'suave' },
      'frio',
      'salida',
      'presencia',
    ),
  ).toBeLessThanOrEqual(12)
})

describe('body splash', () => {
  const base = { intensidad: 'medio' as const, familias: [] }
  it('pide una atomización más que un Eau de Parfum', () => {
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
    expect(splash).toBe(parfum + 1)
  })
})
