// Quitar el fondo de la foto de un frasco.
import { alphaBounds, fitSize } from '../lib/image.ts'
import type { CutoutRequest, CutoutResponse } from './cutout.worker.ts'

const MAX_SIDE = 1024

type Points = { x: number; y: number }[]

let worker: Worker | undefined
// Un pedido por vez: las respuestas no llevan número
let queue: Promise<unknown> = Promise.resolve()

function send(request: CutoutRequest) {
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
    current.postMessage(request, 'image' in request ? [request.image] : [])
  })
}

function run(request: CutoutRequest) {
  const result = queue.then(async () => {
    const response = await send(request)
    if ('error' in response) throw new Error(response.error)
    return response
  })
  queue = result.catch(() => {})
  return result
}

function canvas(width: number, height: number) {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  return element
}

/**
 * Empieza a analizar la foto enseguida (es lo que tarda) y devuelve la función que
 * recorta el frasco marcado, sin fondo y ajustado a sus bordes.
 */
export function prepareCutout(source: ImageBitmap) {
  const size = fitSize(source.width, source.height, MAX_SIDE)
  const cut = canvas(size.width, size.height)
  const context = cut.getContext('2d', { willReadFrequently: true })!
  context.drawImage(source, 0, 0, size.width, size.height)

  const analyze = async () => run({ image: await createImageBitmap(cut) })
  let analyzed = analyze()
  analyzed.catch(() => {}) // el error se informa al recortar

  return async function apply(points: Points): Promise<ImageBitmap> {
    try {
      await analyzed
    } catch {
      analyzed = analyze() // falló (por ejemplo sin internet): se vuelve a intentar
      await analyzed
    }
    const result = await run({ points })
    if (!('mask' in result)) throw new Error('sin máscara')

    // La máscara (0 a 1) pasa a ser la transparencia, con el borde un poco definido
    const mask = canvas(result.width, result.height)
    const pixels = mask.getContext('2d')!.createImageData(result.width, result.height)
    result.mask.forEach((value, i) => {
      pixels.data[i * 4 + 3] = (value - 0.5) * 4 * 255 + 128
    })
    mask.getContext('2d')!.putImageData(pixels, 0, 0)

    const output = canvas(size.width, size.height)
    const painted = output.getContext('2d', { willReadFrequently: true })!
    painted.drawImage(cut, 0, 0)
    painted.globalCompositeOperation = 'destination-in'
    painted.drawImage(mask, 0, 0, size.width, size.height)

    const box = alphaBounds(
      painted.getImageData(0, 0, size.width, size.height).data,
      size.width,
      size.height,
    )
    if (!box) throw new Error('sin objeto')
    return createImageBitmap(output, box.x, box.y, box.width, box.height)
  }
}
