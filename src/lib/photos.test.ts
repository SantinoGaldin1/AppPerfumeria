import { describe, expect, it } from 'vitest'
import { extensionOf, photoPath, photoUrl } from './photos.ts'

const base = 'https://x.supabase.co'

describe('photoUrl y photoPath', () => {
  it('arma la dirección de un archivo y vuelve a su ruta', () => {
    const url = photoUrl('u1/a.webp', base)
    expect(url).toBe(`${base}/storage/v1/object/public/fotos/u1/a.webp`)
    expect(photoPath(url)).toBe('u1/a.webp')
  })

  it('deja como están las miniaturas incrustadas y lo vacío', () => {
    expect(photoUrl('data:image/webp;base64,AAA', base)).toBe(
      'data:image/webp;base64,AAA',
    )
    expect(photoUrl(null, base)).toBeNull()
    expect(photoPath('data:image/webp;base64,AAA')).toBeNull()
  })

  it('elige la extensión', () => {
    expect(extensionOf('image/png')).toBe('png')
    expect(extensionOf('image/webp')).toBe('webp')
  })
})
