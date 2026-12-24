// Cliente único de Supabase. Solo usa datos públicos: lo que protege la información
// son las políticas RLS de la base (ver supabase/migrations).
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import { DEMO_SESSION_KEY, demoFetch, isDemo } from './demo.ts'

const env = z
  .object({
    VITE_SUPABASE_URL: z.url(),
    VITE_SUPABASE_PUBLISHABLE_KEY: z.string().startsWith('sb_publishable_'),
  })
  .parse(import.meta.env)

// Por defecto guarda la sesión en el navegador y la renueva sola
export const supabase = createClient(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_PUBLISHABLE_KEY,
  // En la demo los pedidos se atienden en el dispositivo, con datos de ejemplo
  isDemo()
    ? {
        auth: { storageKey: DEMO_SESSION_KEY, autoRefreshToken: false },
        global: { fetch: demoFetch() },
      }
    : undefined,
)

// Al entrar con el enlace de "olvidé mi contraseña", ir siempre a cambiarla, aunque
// Supabase haya dejado al usuario en otra página (dirección no autorizada en el panel)
supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') cache.clear()
  if (event === 'PASSWORD_RECOVERY' && window.location.pathname !== '/cambiar-clave') {
    window.location.replace('/cambiar-clave')
  }
})
