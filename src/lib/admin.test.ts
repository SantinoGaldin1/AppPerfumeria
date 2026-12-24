import { describe, expect, it } from 'vitest'
import { adminAlerts, DB_LIMIT_BYTES } from './admin.ts'

const calm = { lecturas_hoy: 10, busquedas_hoy: 2, base_bytes: 1000, sin_revisar: 0 }

describe('adminAlerts', () => {
  it('no avisa nada cuando todo está tranquilo', () => {
    expect(adminAlerts(calm)).toEqual([])
  })

  it('avisa al llegar al 80 % de un tope y si hay catálogo sin revisar', () => {
    expect(
      adminAlerts({
        lecturas_hoy: 320,
        busquedas_hoy: 120,
        base_bytes: DB_LIMIT_BYTES * 0.9,
        sin_revisar: 3,
      }),
    ).toEqual(['lecturas', 'busquedas', 'base', 'pendientes'])
  })
})
