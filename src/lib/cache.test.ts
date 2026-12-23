import { describe, expect, it, vi } from 'vitest'
import { cache } from './cache.ts'

const load = () => Promise.resolve(1)

describe('cache', () => {
  it('guarda por función y se vacía al cerrar sesión', () => {
    cache.set(load, 1)
    expect(cache.get(load)).toBe(1)
    cache.clear()
    expect(cache.get(load)).toBeUndefined()
  })

  it('avisa a quienes escuchan hasta que se dan de baja', () => {
    const listener = vi.fn()
    const stop = cache.onRefresh(listener)
    cache.refresh()
    stop()
    cache.refresh()
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
