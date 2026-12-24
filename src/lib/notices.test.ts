import { describe, expect, it } from 'vitest'
import { isOutdated } from './notices.ts'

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
