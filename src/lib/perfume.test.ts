import { describe, expect, it } from 'vitest'
import { normalize, parseAccords, perfumeSchema } from './perfume.ts'

const valid = {
  marca: ' Lattafa ',
  nombre: 'Khamrah',
  concentracion: 'Eau de Parfum',
  familias: ['gourmand'],
  acordes: 'Vainilla, canela',
  intensidad: 'pesado',
  nota_personal: '',
}

describe('perfumes', () => {
  it('normaliza tildes, mayúsculas y espacios', () => {
    expect(normalize('  Árabe   NOCHE ')).toBe('arabe noche')
  })

  it('separa los acordes y quita vacíos y repetidos', () => {
    expect(parseAccords('Vainilla, cuero , vainilla,')).toEqual(['vainilla', 'cuero'])
  })

  it('limpia los datos de un formulario válido', () => {
    const result = perfumeSchema.parse(valid)
    expect(result.marca).toBe('Lattafa')
    expect(result.acordes).toEqual(['vainilla', 'canela'])
  })

  it('exige marca, familia e intensidad', () => {
    for (const change of [{ marca: '  ' }, { familias: [] }, { intensidad: undefined }])
      expect(perfumeSchema.safeParse({ ...valid, ...change }).success).toBe(false)
  })
})
