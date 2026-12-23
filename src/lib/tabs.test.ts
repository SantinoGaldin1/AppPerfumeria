import { describe, expect, it } from 'vitest'
import { swipeTarget } from './tabs.ts'

describe('swipeTarget', () => {
  it('a la izquierda va a la siguiente y a la derecha a la anterior', () => {
    expect(swipeTarget('/hoy', -100)).toBe('/diario')
    expect(swipeTarget('/hoy', 100)).toBe('/')
  })

  it('no cambia en los extremos, con poco recorrido o fuera de las principales', () => {
    expect(swipeTarget('/', 100)).toBeUndefined()
    expect(swipeTarget('/perfil', -100)).toBeUndefined()
    expect(swipeTarget('/hoy', -20)).toBeUndefined()
    expect(swipeTarget('/agregar', -100)).toBeUndefined()
  })
})
