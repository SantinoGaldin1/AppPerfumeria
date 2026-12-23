// Recorta el fondo en un hilo aparte: el modelo tarda varios segundos y en el hilo
// principal congelaría la pantalla. La foto no sale del teléfono.
import { InteractiveSegmenter, type BrushMode } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_module_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_module_internal.wasm?url'

// MagicTouch de Google (Apache-2.0). Pesa 30 MB, más de lo que admite Cloudflare Pages
// por archivo: se baja de Google la primera vez y queda guardado en el teléfono.
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/interactive_segmenter_v2/magic_touch/int8/1/interactive_segmentation.task'
const CACHE = 'fragapp-model' // sw.js no lo borra al actualizar la app
const FOREGROUND = 1 as BrushMode // "esto es lo que quiero"

type Points = { x: number; y: number }[]
// Primero llega la foto (la parte lenta) y después la línea que marca el frasco
export type CutoutRequest = { image: ImageBitmap } | { points: Points }
export type CutoutResponse =
  | { ready: true }
  | { mask: Float32Array; width: number; height: number }
  | { error: string }

async function loadModel() {
  const cache = await caches.open(CACHE)
  let response = await cache.match(MODEL_URL)
  if (!response) {
    response = await fetch(MODEL_URL)
    if (!response.ok) throw new Error(`modelo: ${response.status}`)
    await cache.put(MODEL_URL, response.clone())
  }
  return new Uint8Array(await response.arrayBuffer())
}

let segmenter: Promise<InteractiveSegmenter> | undefined

self.onmessage = async ({ data }: MessageEvent<CutoutRequest>) => {
  try {
    segmenter ??= loadModel().then((model) =>
      InteractiveSegmenter.createFromModelBuffer(
        { wasmLoaderPath, wasmBinaryPath },
        model,
      ),
    )
    const model = await segmenter
    if ('image' in data) {
      model.setImage(data.image)
      self.postMessage({ ready: true } satisfies CutoutResponse)
      return
    }
    const mask = model.segment([
      { brushMode: FOREGROUND, point: data.points, isCompleted: true },
    ])
    const values = mask.getAsFloat32Array().slice()
    const response: CutoutResponse = {
      mask: values,
      width: mask.width,
      height: mask.height,
    }
    mask.close()
    self.postMessage(response, { transfer: [values.buffer] })
  } catch (error) {
    segmenter = undefined // el próximo intento vuelve a cargar
    self.postMessage({ error: String(error) } satisfies CutoutResponse)
  }
}
