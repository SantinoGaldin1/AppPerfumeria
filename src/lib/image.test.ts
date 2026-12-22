import { describe, expect, it } from 'vitest'
import { cropBox, degreesToUpright, fitSize } from './image.ts'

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
