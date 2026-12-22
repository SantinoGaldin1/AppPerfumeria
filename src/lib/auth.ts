// Reglas de los formularios de acceso. Lógica pura: sin React ni red.
import { z } from 'zod'
import { es } from '../i18n/es.ts'

export const MIN_PASSWORD_LENGTH = 8

const email = z.email(es.auth.errors.invalidEmail)
const newPassword = z.string().min(MIN_PASSWORD_LENGTH, es.auth.errors.shortPassword)

export const loginSchema = z.object({
  email,
  // Al entrar no se exige largo mínimo: eso lo decide el servidor
  password: z.string().min(1, es.auth.errors.missingPassword),
})
export const registerSchema = z.object({ email, password: newPassword })
export const recoverSchema = z.object({ email })
export const newPasswordSchema = z.object({ password: newPassword })

/** Traduce el código de error de Supabase a un mensaje entendible. */
export function authErrorMessage(code: string | undefined): string {
  switch (code) {
    case 'invalid_credentials':
      return es.auth.errors.invalidCredentials
    case 'email_not_confirmed':
      return es.auth.errors.emailNotConfirmed
    case 'user_already_exists':
    case 'email_exists':
      return es.auth.errors.userExists
    case 'weak_password':
      return es.auth.errors.weakPassword
    case 'same_password':
      return es.auth.errors.samePassword
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return es.auth.errors.rateLimit
    default:
      return es.auth.errors.generic
  }
}
