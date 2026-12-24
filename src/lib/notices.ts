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
