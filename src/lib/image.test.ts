import { describe, expect, it } from 'vitest'
import {
  alphaBounds,
  centerCrop,
  cropBox,
  degreesToUpright,
  fitSize,
  isTooDark,
  resizeCrop,
  toImagePoint,
} from './image.ts'

describe('fitSize', () => {
  it('reduce manteniendo la proporción, vertical u horizontal', () => {
    expect(fitSize(4000, 3000, 1280)).toEqual({ width: 1280, height: 960 })
    expect(fitSize(3000, 4000, 1280)).toEqual({ width: 960, height: 1280 })
  })

  it('no agranda una foto chica', () => {
    expect(fitSize(640, 480, 1280)).toEqual({ width: 640, height: 480 })
  })
})

describe('cropBox', () => {
  it('recorta alrededor del frasco dejando margen', () => {
    expect(cropBox([100, 300, 900, 700], 1000, 1000)).toEqual({
      x: 268,
      y: 36,
      width: 464,
      height: 928,
    })
  })

  it('usa la foto entera si la caja no sirve', () => {
    const full = { x: 0, y: 0, width: 800, height: 600 }
    expect(cropBox([], 800, 600)).toEqual(full)
    expect(cropBox([900, 300, 100, 700], 800, 600)).toEqual(full)
    expect(cropBox([0, 0, 5000, 10], 800, 600)).toEqual(full)
  })
})

describe('degreesToUpright', () => {
  it('gira según hacia dónde apunta la parte de arriba', () => {
    expect(degreesToUpright('arriba')).toBe(0)
    expect(degreesToUpright('abajo')).toBe(180)
    expect(degreesToUpright('izquierda')).toBe(90)
    expect(degreesToUpright('derecha')).toBe(270)
  })
})

describe('resizeCrop', () => {
  const all = { x: 0, y: 0, width: 100, height: 100 }

  it('mueve solo la esquina arrastrada', () => {
    expect(resizeCrop(all, 'nw', 10, 20, 100, 30)).toEqual({
      x: 10,
      y: 20,
      width: 90,
      height: 80,
    })
    expect(resizeCrop(all, 'se', -40, -10, 100, 30)).toEqual({
      x: 0,
      y: 0,
      width: 60,
      height: 90,
    })
  })

  it('no se sale del cuadrado ni se hace más chico que el mínimo', () => {
    expect(resizeCrop(all, 'ne', 50, -50, 100, 30)).toEqual(all)
    expect(resizeCrop(all, 'sw', 500, -500, 100, 30)).toEqual({
      x: 70,
      y: 0,
      width: 30,
      height: 30,
    })
  })
})

describe('centerCrop', () => {
  it('recorta los costados de una foto ancha y arriba y abajo de una angosta', () => {
    expect(centerCrop(1920, 1080, 3 / 4)).toEqual({
      x: 555,
      y: 0,
      width: 810,
      height: 1080,
    })
    expect(centerCrop(900, 1600, 3 / 4)).toEqual({
      x: 0,
      y: 200,
      width: 900,
      height: 1200,
    })
  })
})

describe('isTooDark', () => {
  it('avisa solo con poca luz', () => {
    expect(isTooDark([10, 10, 10, 255, 20, 20, 20, 255])).toBe(true)
    expect(isTooDark([200, 200, 200, 255])).toBe(false)
  })
})

describe('alphaBounds', () => {
  it('encierra los píxeles visibles', () => {
    const pixels = new Uint8Array(4 * 4 * 4)
    pixels[(1 * 4 + 2) * 4 + 3] = 255
    pixels[(3 * 4 + 1) * 4 + 3] = 255
    expect(alphaBounds(pixels, 4, 4)).toEqual({ x: 1, y: 1, width: 2, height: 3 })
  })

  it('devuelve null si todo es transparente', () => {
    expect(alphaBounds(new Uint8Array(16), 2, 2)).toBeNull()
  })
})

describe('toImagePoint', () => {
  it('descuenta las franjas vacías de una foto vertical', () => {
    expect(toImagePoint(320, 160, 640, 300, 600)).toEqual({ x: 0.5, y: 0.25 })
    expect(toImagePoint(0, 700, 640, 300, 600)).toEqual({ x: 0, y: 1 })
  })
})
