// ¿A este celular le toca ahora? Lógica pura, probada desde src/lib/due.test.ts.

const DEFAULT_ZONE = 'America/Argentina/Buenos_Aires'

/** Fecha (AAAA-MM-DD) y minuto del día (0 a 1439) en la zona horaria del celular. */
export function localTime(zone: string, now: Date) {
  let parts: Intl.DateTimeFormatPart[]
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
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
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  }
}

// Si la tarea se salteó alguna vuelta, todavía se manda dentro de este margen
const LATE_MINUTES = 10

/** true si ya llegó la hora elegida y hoy todavía no se mandó. */
export function isDue(
  chosen: number | null,
  lastSent: string | null,
  local: { date: string; minutes: number },
) {
  if (chosen === null || lastSent === local.date) return false
  const passed = local.minutes - chosen
  return passed >= 0 && passed < LATE_MINUTES
}
