// Fotos de la colección en Supabase Storage. Si no se puede subir (sin conexión, en la demo
// o sin la migración aplicada), se guarda la miniatura en la base como antes.
import { extensionOf, photoPath, photoUrl } from '../lib/photos.ts'
import { isDemo } from './demo.ts'
import { supabase } from './supabase.ts'

export const shownPhoto = (stored: string | null) =>
  photoUrl(stored, import.meta.env.VITE_SUPABASE_URL)

/** Recibe la miniatura como data URL y devuelve lo que hay que guardar en la base. */
export async function uploadPhoto(dataUrl: string) {
  if (isDemo()) return dataUrl
  const { data } = await supabase.auth.getSession()
  const user = data.session?.user.id
  if (!user) return dataUrl
  const file = await (await fetch(dataUrl)).blob()
  const path = `${user}/${crypto.randomUUID()}.${extensionOf(file.type)}`
  const { error } = await supabase.storage
    .from('fotos')
    // El nombre no se repite: el celular la puede guardar un año
    .upload(path, file, { contentType: file.type, cacheControl: '31536000' })
  return error ? dataUrl : path
}

/** Borra el archivo de una foto que ya no se usa. Si falla, no interrumpe nada. */
export async function removePhoto(urlOrPath: string | null) {
  if (!urlOrPath || urlOrPath.startsWith('data:')) return
  const path = photoPath(urlOrPath) ?? urlOrPath
  await supabase.storage
    .from('fotos')
    .remove([path])
    .catch(() => {})
}

let moved = false

/** Pasa a Storage las fotos que todavía están dentro de la base, una vez por visita. */
export async function moveOldPhotos(items: { id: string; foto: string | null }[]) {
  if (moved || isDemo()) return
  moved = true
  for (const { id, foto } of items) {
    if (!foto?.startsWith('data:')) continue
    const stored = await uploadPhoto(foto)
    if (stored === foto) return // Storage no disponible: otro día
    const { error } = await supabase
      .from('coleccion')
      .update({ foto: stored })
      .eq('id', id)
    if (error) return removePhoto(stored)
  }
}
