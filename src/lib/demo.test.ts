import { describe, expect, it } from 'vitest'
import { createDemoDb } from './demo.ts'

const none = new URLSearchParams()
const by = (query: string) => new URLSearchParams(query)

describe('createDemoDb', () => {
  it('devuelve la colección con los datos de cada perfume', () => {
    const query = createDemoDb()
    const [first] = query('coleccion', 'GET', none)
    expect(first.perfumes).toMatchObject({ marca: 'Lattafa' })
  })

  it('agrega, filtra y borra en memoria', () => {
    const query = createDemoDb()
    const [created] = query('usos', 'POST', none, {
      perfume_id: 'p2',
      fecha: '2026-01-01',
    })
    expect(query('usos', 'GET', by('fecha=eq.2026-01-01'))).toHaveLength(1)
    query('usos', 'DELETE', by(`id=eq.${created.id}`))
    expect(query('usos', 'GET', by('fecha=eq.2026-01-01'))).toHaveLength(0)
  })

  it('agrega varios sin repetir lo que ya estaba', () => {
    const query = createDemoDb()
    const before = query('coleccion', 'GET', none).length
    query('coleccion', 'POST', none, [{ perfume_id: 'p0' }, { perfume_id: 'p6' }])
    expect(query('coleccion', 'GET', none)).toHaveLength(before + 1)
  })

  it('busca en el catálogo por palabras', () => {
    const query = createDemoDb()
    const params = by(
      'or=(marca_normalizada.ilike.%dior%,nombre_normalizado.ilike.%dior%)',
    )
    expect(query('perfumes', 'GET', params).map((p) => p.nombre)).toEqual(['Sauvage'])
  })
})
