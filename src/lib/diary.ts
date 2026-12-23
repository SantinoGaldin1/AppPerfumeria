// Fechas y resumen del Diario. Lógica pura.

/** La fecha local como "2026-12-23" (toISOString daría la de Londres). */
export function localDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Usado en los 3 días anteriores. Hoy no cuenta: la recomendación no debe cambiar
 *  apenas se anota que se usa. */
export function isRecent(fecha: string, today: string): boolean {
  const days = (Date.parse(today) - Date.parse(fecha)) / 86_400_000
  return days >= 1 && days <= 3
}

/** Los más usados, con cuántas veces. */
export function mostUsed<T>(uses: T[], idOf: (use: T) => string, top = 3) {
  const count = new Map<string, { use: T; times: number }>()
  for (const use of uses) {
    const entry = count.get(idOf(use)) ?? { use, times: 0 }
    count.set(idOf(use), { ...entry, times: entry.times + 1 })
  }
  return [...count.values()].sort((a, b) => b.times - a.times).slice(0, top)
}

/** Las casillas de un mes, empezando en lunes; null son los huecos antes del día 1. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const first = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return [
    ...Array<null>(first).fill(null),
    ...Array.from({ length: days }, (_, i) => localDate(new Date(year, month, i + 1))),
  ]
}
