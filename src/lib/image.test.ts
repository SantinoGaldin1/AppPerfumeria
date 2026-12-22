import { describe, expect, it } from 'vitest'
import { fitSize } from './image.ts'

describe('fitSize', () => {
  it('reduce manteniendo la proporción, vertical u horizontal', () => {
    expect(fitSize(4000, 3000, 1280)).toEqual({ width: 1280, height: 960 })
    expect(fitSize(3000, 4000, 1280)).toEqual({ width: 960, height: 1280 })
  })

  it('no agranda una foto chica', () => {
    expect(fitSize(640, 480, 1280)).toEqual({ width: 640, height: 480 })
  })
})
