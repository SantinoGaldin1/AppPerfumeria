// Preparar un error antes de guardarlo. Lógica pura.

/** Recorta el texto y borra correos y claves largas: no hacen falta para arreglarlo. */
export function cleanError(text: string, max = 300) {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[correo]')
    .replace(/[\w-]{40,}(\.[\w-]+)*/g, '[clave]')
    .slice(0, max)
}

export type ErrorKind =
  'connection' | 'version' | 'permission' | 'storage' | 'data' | 'screen' | 'other'

// Los navegadores describen lo mismo con textos distintos (y en inglés)
const PATTERNS: [ErrorKind, RegExp][] = [
  ['version', /dynamically imported module|importing a module script|preload/i],
  ['connection', /failed to fetch|networkerror|load failed|network request|timeout/i],
  ['permission', /notallowederror|permission|not allowed|denied/i],
  ['storage', /quota|storage.*full/i],
  ['data', /zod|invalid_type|invalid input|unexpected token|json/i],
  ['screen', /cannot read|is not a function|is undefined|is not defined|null/i],
]

export function errorKind(message: string): ErrorKind {
  return PATTERNS.find(([, pattern]) => pattern.test(message))?.[0] ?? 'other'
}
