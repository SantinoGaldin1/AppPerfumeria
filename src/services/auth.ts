// Operaciones de cuenta. Las pantallas llaman a estas funciones y nunca a Supabase
// directo. Cada una devuelve el mensaje de error, o null si salió bien.
import type { AuthError } from '@supabase/supabase-js'
import { authErrorMessage } from '../lib/auth.ts'
import { supabase } from './supabase.ts'

const toMessage = (error: AuthError | null) =>
  error ? authErrorMessage(error.code) : null

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  return toMessage(error)
}

/** needsConfirmation: true si Supabase pide confirmar el email antes de entrar. */
export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin },
  })
  return { error: toMessage(error), needsConfirmation: !error && !data.session }
}

export async function sendPasswordRecovery(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    // El enlace del correo vuelve a la app con una sesión temporal
    redirectTo: `${window.location.origin}/cambiar-clave`,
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
  await supabase.auth.signOut()
}
