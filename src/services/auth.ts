// Operaciones de cuenta. Las pantallas llaman a estas funciones y nunca a Supabase
// directo. Cada una devuelve el mensaje de error, o null si salió bien.
import type { AuthError } from '@supabase/supabase-js'
import { authErrorMessage } from '../lib/auth.ts'
import { exitDemo, isDemo } from './demo.ts'
import { removePush } from './push.ts'
import { supabase } from './supabase.ts'

const toMessage = (error: AuthError | null) =>
  error ? authErrorMessage(error.code) : null

export async function signIn(email: string, password: string, captchaToken?: string) {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken },
  })
  return toMessage(error)
}

/** needsConfirmation: true si Supabase pide confirmar el email antes de entrar. */
export async function signUp(email: string, password: string, captchaToken?: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin, captchaToken },
  })
  return { error: toMessage(error), needsConfirmation: !error && !data.session }
}

export async function sendPasswordRecovery(email: string, captchaToken?: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    // El enlace del correo vuelve a la app con una sesión temporal
    redirectTo: `${window.location.origin}/cambiar-clave`,
    captchaToken,
  })
  return toMessage(error)
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password })
  return toMessage(error)
}

/** Lleva a la pantalla de Google; al volver, la sesión queda iniciada. */
export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  })
  return toMessage(error)
}

export async function signOut() {
  if (isDemo()) return exitDemo()
  await removePush().catch(() => {}) // sin conexión se sale igual
  await supabase.auth.signOut()
}

/** Borra la cuenta y sus datos (función delete-account). No se puede deshacer. */
export async function deleteAccount(confirm: string) {
  const { error } = await supabase.functions.invoke('delete-account', {
    body: { confirm },
  })
  if (error) throw error
  // El clima guardado tiene las coordenadas de la ciudad
  Object.keys(localStorage)
    .filter((key) => key.startsWith('clima:'))
    .forEach((key) => localStorage.removeItem(key))
  // Solo local: en el servidor la cuenta ya no existe
  await supabase.auth.signOut({ scope: 'local' })
}
