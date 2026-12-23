// Ubicación del usuario, guardada en su perfil. RLS: cada uno ve y edita solo el suyo.
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import { supabase } from './supabase.ts'
import type { City } from './weather/index.ts'

const locationSchema = z.object({
  ciudad: z.string().nullable(),
  latitud: z.number().nullable(),
  longitud: z.number().nullable(),
})

/** null si todavía no cargó su ciudad. */
export async function getLocation(): Promise<City | null> {
  const { data, error } = await supabase
    .from('perfiles')
    .select('ciudad, latitud, longitud')
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const { ciudad, latitud, longitud } = locationSchema.parse(data)
  if (!ciudad || latitud === null || longitud === null) return null
  return { name: ciudad, latitude: latitud, longitude: longitud }
}

export async function saveLocation(city: City) {
  const { data } = await supabase.auth.getSession()
  const { error } = await supabase
    .from('perfiles')
    .update({ ciudad: city.name, latitud: city.latitude, longitud: city.longitude })
    .eq('id', data.session!.user.id)
  if (error) throw error
  cache.refresh() // Colección y Hoy ya están abiertas: que tomen la ciudad nueva
}

const profileSchema = z.object({
  nombre: z.string().nullable(),
  foto: z.string().nullable(),
})

/** Nombre y foto elegidos por el usuario. */
export async function getProfile() {
  const { data, error } = await supabase
    .from('perfiles')
    .select('nombre, foto')
    .maybeSingle()
  if (error) throw error
  return profileSchema.parse(data ?? { nombre: null, foto: null })
}

export async function saveProfile(changes: { nombre?: string; foto?: string | null }) {
  const { data } = await supabase.auth.getSession()
  const { error } = await supabase
    .from('perfiles')
    .update(changes)
    .eq('id', data.session!.user.id)
  if (error) throw error
  cache.refresh()
}
