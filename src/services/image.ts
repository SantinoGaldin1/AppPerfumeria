// Comprime la foto en el celular antes de enviarla: sube más rápido y gasta menos cuota.
import { fitSize } from '../lib/image.ts'

const MAX_SIDE = 1280
const QUALITY = 0.8

/** Devuelve la foto como JPEG en base64 (sin el prefijo "data:"). */
export async function compressImage(file: File): Promise<string> {
  // from-image respeta la orientación con la que se sacó la foto
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const { width, height } = fitSize(bitmap.width, bitmap.height, MAX_SIDE)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', QUALITY).split(',')[1]
}
