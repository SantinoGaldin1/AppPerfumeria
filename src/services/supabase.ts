// Cliente único de Supabase. Solo usa datos públicos: lo que protege la información
// son las políticas RLS de la base (ver supabase/migrations).
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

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
)
