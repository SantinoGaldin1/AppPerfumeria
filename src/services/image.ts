// Comprime la foto en el celular antes de enviarla: sube más rápido y gasta menos cuota.
import { cropBox, fitSize } from '../lib/image.ts'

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

/**
 * Recorta la foto alrededor del frasco, la gira para que quede parado y la devuelve
 * lista para un <img>.
 */
export async function cropPhoto(
  image: string,
  box: number[],
  degrees = 0,
): Promise<string> {
  // Llega el base64 de la IA, o una foto ya preparada como data URL
  const source = image.startsWith('data:') ? image : `data:image/jpeg;base64,${image}`
  const element = new Image()
  element.src = source
  await element.decode()
  const { x, y, width, height } = cropBox(
    box,
    element.naturalWidth,
    element.naturalHeight,
  )
  // Con un cuarto de vuelta, el ancho y el alto se intercambian
  const sideways = degrees % 180 !== 0
  const canvas = document.createElement('canvas')
  canvas.width = sideways ? height : width
  canvas.height = sideways ? width : height
  const context = canvas.getContext('2d')!
  context.translate(canvas.width / 2, canvas.height / 2)
  context.rotate((degrees * Math.PI) / 180)
  context.drawImage(element, x, y, width, height, -width / 2, -height / 2, width, height)
  // Una foto sin fondo se guarda en WebP: en JPEG lo transparente saldría negro
  const type = source.startsWith('data:image/jpeg') ? 'image/jpeg' : 'image/webp'
  return canvas.toDataURL(type, QUALITY)
}

const THUMB_SIDE = 320 // px: alcanza para la tarjeta y pesa unos 15 KB

/** Achica una foto (como data URL) a la miniatura que se guarda en la colección. */
export async function thumbnail(source: string): Promise<string> {
  const element = new Image()
  element.src = source
  await element.decode()
  const { width, height } = fitSize(
    element.naturalWidth,
    element.naturalHeight,
    THUMB_SIDE,
  )
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')!.drawImage(element, 0, 0, width, height)
  // WebP pesa poco y conserva la transparencia; donde no se puede, sale PNG
  return canvas.toDataURL('image/webp', 0.8)
}
