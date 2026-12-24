// Qué necesita atención en el panel de administrador. Lógica pura.

/** Topes diarios de IA para toda la app: los mismos que pone la base. */
export const AI_CAPS = { lecturas: 400, busquedas: 150 }
/** Espacio de la base en el plan gratuito de Supabase. */
export const DB_LIMIT_BYTES = 500 * 1024 * 1024
const WARN_AT = 0.8

export type Alert = 'lecturas' | 'busquedas' | 'base' | 'pendientes'

export function adminAlerts(summary: {
  lecturas_hoy: number
  busquedas_hoy: number
  base_bytes: number
  sin_revisar: number
}): Alert[] {
  const alerts: Alert[] = []
  if (summary.lecturas_hoy >= AI_CAPS.lecturas * WARN_AT) alerts.push('lecturas')
  if (summary.busquedas_hoy >= AI_CAPS.busquedas * WARN_AT) alerts.push('busquedas')
  if (summary.base_bytes >= DB_LIMIT_BYTES * WARN_AT) alerts.push('base')
  if (summary.sin_revisar > 0) alerts.push('pendientes')
  return alerts
}
