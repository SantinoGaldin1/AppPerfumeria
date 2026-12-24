import { describe, expect, it } from 'vitest'
import { cleanError, errorKind } from './errors.ts'

describe('cleanError', () => {
  it('quita correos y claves antes de guardar', () => {
    const text = `falló ana@x.com con ${'a'.repeat(50)}.bbb.ccc`
    expect(cleanError(text)).toBe('falló [correo] con [clave]')
  })

  it('recorta lo largo', () => {
    expect(cleanError('hola mundo', 4)).toBe('hola')
  })
})

describe('errorKind', () => {
  it('clasifica los mensajes del navegador', () => {
    expect(errorKind('TypeError: Failed to fetch')).toBe('connection')
    expect(errorKind('Failed to fetch dynamically imported module: /a.js')).toBe(
      'version',
    )
    expect(errorKind('NotAllowedError: Permission denied')).toBe('permission')
    expect(errorKind("Cannot read properties of undefined (reading 'x')")).toBe('screen')
    expect(errorKind('algo raro')).toBe('other')
  })
})
