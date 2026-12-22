import { describe, expect, it } from 'vitest'
import { es } from '../i18n/es.ts'
import { authErrorMessage, loginSchema, registerSchema } from './auth.ts'

describe('formularios de acceso', () => {
  it('rechaza un email mal escrito', () => {
    expect(loginSchema.safeParse({ email: 'ana@', password: 'x' }).success).toBe(false)
  })

  it('pide 8 caracteres al registrarse, pero no al entrar', () => {
    const data = { email: 'ana@example.com', password: '1234567' }
    expect(registerSchema.safeParse(data).success).toBe(false)
    expect(loginSchema.safeParse(data).success).toBe(true)
  })

  it('traduce errores conocidos y usa un mensaje genérico para el resto', () => {
    expect(authErrorMessage('invalid_credentials')).toBe(
      es.auth.errors.invalidCredentials,
    )
    expect(authErrorMessage('otra_cosa')).toBe(es.auth.errors.generic)
  })
})
