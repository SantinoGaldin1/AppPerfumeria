import { describe, expect, it } from 'vitest'
import { isRecent, localDate, monthGrid, mostUsed } from './diary.ts'

describe('diario', () => {
  it('arma la fecha con la hora local', () => {
    expect(localDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  it('es reciente si fue en los 3 días anteriores, sin contar hoy', () => {
    const recent = (fecha: string) => isRecent(fecha, '2026-03-02')
    expect(['2026-03-02', '2026-03-01', '2026-02-27', '2026-02-26'].map(recent)).toEqual([
      false,
      true,
      true,
      false,
    ])
  })

  it('ordena por cantidad de usos', () => {
    const result = mostUsed(['a', 'b', 'b', 'c', 'b', 'c'], (id) => id, 2)
    expect(result.map(({ use, times }) => [use, times])).toEqual([
      ['b', 3],
      ['c', 2],
    ])
  })
})

describe('monthGrid', () => {
  it('arma el mes empezando en lunes', () => {
    // Marzo de 2027 empieza lunes y tiene 31 días
    const march = monthGrid(2027, 2)
    expect([march.length, march[0], march[30]]).toEqual([31, '2027-03-01', '2027-03-31'])
    // Diciembre de 2026 empieza martes: un hueco
    expect(monthGrid(2026, 11).slice(0, 2)).toEqual([null, '2026-12-01'])
  })
})
