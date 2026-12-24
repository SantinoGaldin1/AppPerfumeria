import { describe, expect, it } from 'vitest'
import { isDue, localTime } from '../../supabase/functions/_shared/due.ts'

const now = new Date('2026-12-24T11:30:00Z')

describe('localTime', () => {
  it('pasa a la hora del celular', () => {
    expect(localTime('America/Argentina/Buenos_Aires', now)).toEqual({
      date: '2026-12-24',
      hour: 8,
    })
  })

  it('usa la de Argentina si la zona no existe', () => {
    expect(localTime('Marte/Olimpo', now).hour).toBe(8)
  })
})

describe('isDue', () => {
  const local = { date: '2026-12-24', hour: 8 }

  it('manda una vez, a la hora elegida', () => {
    expect(isDue(8, '2026-12-23', local)).toBe(true)
    expect(isDue(8, '2026-12-24', local)).toBe(false)
    expect(isDue(9, null, local)).toBe(false)
    expect(isDue(null, null, local)).toBe(false)
  })
})
