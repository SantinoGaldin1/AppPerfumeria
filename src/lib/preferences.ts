// Preferencias de este dispositivo.
const KEY = 'coleccion:dibujos'

/** true: en la colección se muestran frascos dibujados en vez de las fotos propias. */
export const prefersDrawings = () => globalThis.localStorage?.getItem(KEY) === '1'

export const setPrefersDrawings = (value: boolean) =>
  globalThis.localStorage?.setItem(KEY, value ? '1' : '0')
