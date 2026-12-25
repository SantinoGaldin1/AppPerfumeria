import { describe, expect, it } from 'vitest'
import { suitsSeason } from './seasons.ts'

describe('suitsSeason', () => {
  const fresh = { familias: ['citrica' as const], intensidad: 'liviano' as const }
  const warm = { familias: ['ambar' as const], intensidad: 'pesado' as const }

  it('lo fresco va en verano y no en invierno', () => {
    expect(suitsSeason(fresh, 'verano')).toBe(true)
    expect(suitsSeason(fresh, 'invierno')).toBe(false)
  })

  it('lo pesado y cálido va en invierno y no en verano', () => {
    expect(suitsSeason(warm, 'invierno')).toBe(true)
    expect(suitsSeason(warm, 'verano')).toBe(false)
  })
})
