import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase.ts'

/**
 * Sesión actual: undefined mientras se está averiguando, null si no hay.
 * Se actualiza sola al entrar, salir o renovarse.
 */
export function useSession() {
  const [session, setSession] = useState<Session | null>()

  useEffect(() => {
    // El primer evento (INITIAL_SESSION) trae la sesión guardada, si existe
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  return session
}
