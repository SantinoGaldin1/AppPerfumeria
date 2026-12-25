// "Reportar un error": lo que la persona escribe y el administrador lee.
import { z } from 'zod'
import { cache } from '../lib/cache.ts'
import { supabase } from './supabase.ts'

/** 'limit' si ya mandó varios hoy, 'failed' si no se pudo, null si salió bien. */
export async function sendReport(message: string) {
  const { error } = await supabase.rpc('reportar', { p_mensaje: message.trim() })
  if (!error) return null
  return error.message.includes('limite_reportes') ? 'limit' : 'failed'
}

const reportSchema = z.object({
  id: z.string(),
  email: z.string(),
  mensaje: z.string(),
  creado_en: z.string(),
})

export async function listReports() {
  const { data, error } = await supabase.rpc('admin_reportes')
  if (error) throw error
  return z.array(reportSchema).parse(data)
}

export async function deleteReport(id: string) {
  const { error } = await supabase.rpc('admin_borrar_reporte', { p_id: id })
  if (error) throw error
  cache.refresh()
}
