// ¿A este celular le toca ahora? Lógica pura, probada desde src/lib/due.test.ts.

const DEFAULT_ZONE = 'America/Argentina/Buenos_Aires'

/** Fecha (AAAA-MM-DD) y hora (0 a 23) en la zona horaria del celular. */
export function localTime(zone: string, now: Date) {
  let parts: Intl.DateTimeFormatPart[]
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  } as const
  try {
    parts = new Intl.DateTimeFormat('en-CA', {
      ...options,
      timeZone: zone,
    }).formatToParts(now)
  } catch {
    // Zona desconocida: no se deja sin aviso
    parts = new Intl.DateTimeFormat('en-CA', {
      ...options,
      timeZone: DEFAULT_ZONE,
    }).formatToParts(now)
  }
  const get = (type: string) => parts.find((part) => part.type === type)!.value
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    hour: Number(get('hour')),
  }
}

/** true si es la hora elegida y hoy todavía no se mandó. */
export function isDue(
  chosen: number | null,
  lastSent: string | null,
  local: { date: string; hour: number },
) {
  return chosen !== null && chosen === local.hour && lastSent !== local.date
}
