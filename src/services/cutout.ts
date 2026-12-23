// Quitar el fondo de la foto de un frasco.
import { alphaBounds, fitSize } from '../lib/image.ts'
import type { CutoutRequest, CutoutResponse } from './cutout.worker.ts'

const MAX_SIDE = 1024
// La guía de la cámara deja el frasco parado en el centro: se marca esa línea
export const CENTER_LINE = Array.from({ length: 12 }, (_, i) => ({
  x: 0.5,
  y: 0.42 + (i * 0.2) / 11,
}))

let worker: Worker | undefined

function run(request: CutoutRequest) {
  worker ??= new Worker(new URL('./cutout.worker.ts', import.meta.url), {
    type: 'module',
  })
  const current = worker
  return new Promise<CutoutResponse>((resolve, reject) => {
    current.onmessage = (event: MessageEvent<CutoutResponse>) => resolve(event.data)
    current.onerror = (event) => {
      current.terminate()
      worker = undefined
      reject(new Error(event.message))
    }
    current.postMessage(request, [request.image])
  })
}

function canvas(width: number, height: number) {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  return element
}

/** Devuelve el frasco solo, sin fondo y ajustado a sus bordes. */
export async function removeBackground(
  source: ImageBitmap,
  points: CutoutRequest['points'],
): Promise<ImageBitmap> {
  const size = fitSize(source.width, source.height, MAX_SIDE)
  const cut = canvas(size.width, size.height)
  const context = cut.getContext('2d', { willReadFrequently: true })!
  context.drawImage(source, 0, 0, size.width, size.height)

  const result = await run({ image: await createImageBitmap(cut), points })
  if ('error' in result) throw new Error(result.error)

  // La máscara (0 a 1) pasa a ser la transparencia, con el borde un poco definido
  const mask = canvas(result.width, result.height)
  const pixels = mask.getContext('2d')!.createImageData(result.width, result.height)
  result.mask.forEach((value, i) => {
    pixels.data[i * 4 + 3] = (value - 0.5) * 4 * 255 + 128
  })
  mask.getContext('2d')!.putImageData(pixels, 0, 0)
  context.globalCompositeOperation = 'destination-in'
  context.drawImage(mask, 0, 0, size.width, size.height)

  const box = alphaBounds(
    context.getImageData(0, 0, size.width, size.height).data,
    size.width,
    size.height,
  )
  if (!box) throw new Error('sin objeto')
  return createImageBitmap(cut, box.x, box.y, box.width, box.height)
}
