import { describe, expect, it } from 'vitest'
import { formatMinutes, isOutdated, timeAgo } from './notices.ts'

const page = '<script type="module" src="/assets/index-Ab_1-x.js"></script>'

describe('isOutdated', () => {
  it('avisa solo si el archivo publicado es otro', () => {
    expect(isOutdated('https://x.dev/assets/index-Ab_1-x.js', page)).toBe(false)
    expect(isOutdated('https://x.dev/assets/index-VIEJO.js', page)).toBe(true)
  })

  it('no avisa si no se puede comparar', () => {
    expect(isOutdated(undefined, page)).toBe(false)
    expect(isOutdated('https://x.dev/assets/index-a.js', 'sin conexión')).toBe(false)
  })
})

describe('timeAgo', () => {
  const now = new Date('2026-12-24T12:00:00Z')

  it('dice hace cuánto fue', () => {
    expect(timeAgo('2026-12-24T11:59:30Z', now)).toBe('Recién')
    expect(timeAgo('2026-12-24T11:15:00Z', now)).toBe('Hace 45 min')
    expect(timeAgo('2026-12-24T09:00:00Z', now)).toBe('Hace 3 h')
    expect(timeAgo('2026-12-23T09:00:00Z', now)).toBe('Ayer')
  })
})

describe('formatMinutes', () => {
  it('escribe la hora con dos cifras', () => {
    expect(formatMinutes(510)).toBe('08:30')
    expect(formatMinutes(1439)).toBe('23:59')
  })
})
