// Cálculos de la campanita. Lógica pura.

/** El archivo principal que carga una página: cambia con cada versión publicada. */
export function mainScript(html: string) {
  return html.match(/\/assets\/index-[\w-]+\.js/)?.[0]
}

/** true si el servidor ya publica una versión distinta de la que está abierta. */
export function isOutdated(current: string | undefined, latestHtml: string) {
  const latest = mainScript(latestHtml)
  return !!current && !!latest && !current.endsWith(latest)
}

/** "Recién", "Hace 5 min", "Hace 3 h", "Ayer", "Hace 4 días" o la fecha. */
export function timeAgo(date: string, now = new Date()) {
  const then = new Date(date)
  const minutes = Math.floor((now.getTime() - then.getTime()) / 60_000)
  if (minutes < 1) return 'Recién'
  if (minutes < 60) return `Hace ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `Hace ${hours} h`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Ayer'
  return days < 7 ? `Hace ${days} días` : then.toLocaleDateString('es-AR')
}

/** 510 → "08:30" */
export function formatMinutes(minutes: number) {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`
}
