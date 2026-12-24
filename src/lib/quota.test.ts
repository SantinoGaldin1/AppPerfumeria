import { describe, expect, it } from 'vitest'
import { nextReset, timeUntil } from './quota.ts'

describe('cupo de IA', () => {
  const now = new Date('2026-12-31T18:40:00Z')

  it('se renueva a la medianoche UTC, aunque cambie el año', () => {
    expect(nextReset(now).toISOString()).toBe('2027-01-01T00:00:00.000Z')
  })

  it('dice cuánto falta', () => {
    expect(timeUntil(nextReset(now), now)).toBe('5 h 20 min')
    expect(timeUntil(new Date('2026-12-31T19:40:00Z'), now)).toBe('1 h')
    expect(timeUntil(new Date('2026-12-31T18:40:01Z'), now)).toBe('1 min')
  })
})
