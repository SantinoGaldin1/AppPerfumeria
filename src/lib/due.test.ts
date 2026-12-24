import { describe, expect, it } from 'vitest'
import { isDue, localTime } from '../../supabase/functions/_shared/due.ts'

const now = new Date('2026-12-24T11:30:00Z')

describe('localTime', () => {
  it('pasa a la hora del celular', () => {
    expect(localTime('America/Argentina/Buenos_Aires', now)).toEqual({
      date: '2026-12-24',
      minutes: 510,
    })
  })

  it('usa la de Argentina si la zona no existe', () => {
    expect(localTime('Marte/Olimpo', now).minutes).toBe(510)
  })
})

describe('isDue', () => {
  const local = { date: '2026-12-24', minutes: 510 }

  it('manda una vez, desde la hora elegida y con un margen', () => {
    expect(isDue(510, '2026-12-23', local)).toBe(true)
    expect(isDue(505, null, local)).toBe(true)
    expect(isDue(510, '2026-12-24', local)).toBe(false)
    expect(isDue(511, null, local)).toBe(false)
    expect(isDue(400, null, local)).toBe(false)
    expect(isDue(null, null, local)).toBe(false)
  })
})
