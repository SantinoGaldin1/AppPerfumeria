// Preparar un error antes de guardarlo. Lógica pura.

/** Recorta el texto y borra correos y claves largas: no hacen falta para arreglarlo. */
export function cleanError(text: string, max = 300) {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[correo]')
    .replace(/[\w-]{40,}(\.[\w-]+)*/g, '[clave]')
    .slice(0, max)
}
