import { describe, expect, it } from 'vitest'
import { swipeIndex } from './swipe.ts'

const after = (dx: number, ms = 1000, index = 1) => swipeIndex(index, dx, ms, 400, 4)

describe('swipeIndex', () => {
  it('cambia al pasar el 30% del ancho, en la dirección del dedo', () => {
    expect(after(-130)).toBe(2)
    expect(after(130)).toBe(0)
    expect(after(-100)).toBe(1)
  })

  it('un golpe rápido y corto también cambia', () => {
    expect(after(-40, 100)).toBe(2)
    expect(after(-10, 10)).toBe(1)
  })

  it('no se pasa de los extremos', () => {
    expect(after(300, 100, 0)).toBe(0)
    expect(after(-300, 100, 3)).toBe(3)
  })
})
