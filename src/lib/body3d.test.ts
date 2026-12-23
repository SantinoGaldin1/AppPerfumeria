import { describe, expect, it } from 'vitest'
import { isFacing, rotate, SPOTS } from './body3d.ts'

const nape = SPOTS.find((spot) => spot.zone === 'nuca')!
const chest = SPOTS.find((spot) => spot.zone === 'pecho')!

describe('maniquí', () => {
  it('de frente se ve el pecho y de espaldas la nuca', () => {
    expect([isFacing(chest, 0), isFacing(nape, 0)]).toEqual([true, false])
    expect([isFacing(chest, Math.PI), isFacing(nape, Math.PI)]).toEqual([false, true])
  })

  it('media vuelta invierte adelante y atrás', () => {
    const turned = rotate({ x: 3, y: 1, z: 5 }, Math.PI)
    expect([turned.x, turned.y, turned.z].map(Math.round)).toEqual([-3, 1, -5])
  })
})
