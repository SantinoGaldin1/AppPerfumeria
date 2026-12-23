import { describe, expect, it } from 'vitest'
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
  it('siete para un pesado y más para un cítrico liviano', () => {
    expect(spraysFor(heavy, 'templado', 'diario')).toBe(7)
    expect(spraysFor(citrus, 'calor', 'diario')).toBe(11)
  })

  it('cambian con la ocasión y con la presencia elegida', () => {
    expect(spraysFor(heavy, 'templado', 'trabajo')).toBe(5)
    expect(spraysFor(heavy, 'templado', 'salida')).toBe(9)
    expect(spraysFor(heavy, 'templado', 'diario', 'tranquila')).toBe(5)
    expect(spraysFor(heavy, 'templado', 'diario', 'presencia')).toBe(9)
  })

  it('no se pasa de los límites', () => {
    const extract = { ...heavy, concentracion: 'Parfum' }
    expect(spraysFor(extract, 'calor', 'trabajo', 'tranquila')).toBe(3)
    expect(spraysFor(citrus, 'frio', 'salida', 'presencia')).toBe(14)
  })

  it('al combinar, la base lleva el doble que el de arriba', () => {
    expect(layeringSprays(heavy, citrus, 'templado', 'diario')).toEqual({
      base: 6,
      top: 3,
    })
  })
})
