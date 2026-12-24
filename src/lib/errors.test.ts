import { describe, expect, it } from 'vitest'
import { cleanError } from './errors.ts'

describe('cleanError', () => {
  it('quita correos y claves antes de guardar', () => {
    const text = `falló ana@x.com con ${'a'.repeat(50)}.bbb.ccc`
    expect(cleanError(text)).toBe('falló [correo] con [clave]')
  })

  it('recorta lo largo', () => {
    expect(cleanError('hola mundo', 4)).toBe('hola')
  })
})
