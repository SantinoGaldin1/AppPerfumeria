// Cuándo se renueva el cupo diario de IA. La base cuenta por día en hora universal (UTC),
// así que vuelve a cero a la medianoche UTC (las 21 en Argentina).

export function nextReset(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1))
}

/** "5 h 20 min" o "12 min", redondeando para arriba: nunca dice "0 min". */
export function timeUntil(date: Date, now = new Date()): string {
  const minutes = Math.max(1, Math.ceil((date.getTime() - now.getTime()) / 60_000))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!hours) return `${rest} min`
  return rest ? `${hours} h ${rest} min` : `${hours} h`
}
