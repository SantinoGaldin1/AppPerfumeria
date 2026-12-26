import { describe, expect, it } from 'vitest'
import {
  formatAccords,
  matchesSearch,
  searchWords,
  isSamePerfume,
  normalize,
  stripBrand,
  parseAccords,
  perfumeSchema,
  bottleKind,
  lookOf,
  photoOf,
  toggleAccord,
} from './perfume.ts'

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

  it('reconoce un repetido aunque cambien tildes o falte la concentración', () => {
    const saved = { marca: 'Kevin', nombre: 'Black', concentracion: 'Eau de Toilette' }
    const read = { marca: 'KEVIN', nombre: ' black ', concentracion: '' }
    expect(isSamePerfume(read, saved)).toBe(true)
    expect(isSamePerfume({ ...read, concentracion: 'Parfum' }, saved)).toBe(false)
    expect(isSamePerfume({ ...read, nombre: 'Red' }, saved)).toBe(false)
  })

  it('quita la marca repetida en el nombre', () => {
    expect(stripBrand('Kevin', 'Kevin Black')).toBe('Black')
    expect(stripBrand('Kevin', 'Kevingston')).toBe('Kevingston')
    expect(stripBrand('Kevin', 'Kevin')).toBe('Kevin')
    const saved = { marca: 'Kevin', nombre: 'Black', concentracion: '' }
    expect(isSamePerfume({ ...saved, nombre: 'KEVIN Black' }, saved)).toBe(true)
  })

  it('ignora la marca repetida en cualquier perfume y en cualquier lugar', () => {
    expect(stripBrand('The Icon', 'The Icon Banderas')).toBe('Banderas')
    expect(stripBrand('Antonio Banderas', 'The Icon Antonio Banderas')).toBe('The Icon')
    const saved = { marca: 'Antonio Banderas', nombre: 'The Icon', concentracion: '' }
    expect(isSamePerfume({ ...saved, nombre: 'The Icon Banderas' }, saved)).toBe(true)
  })

  it('muestra los acordes con mayúscula y punto final', () => {
    expect(formatAccords(['coco', 'ámbar gris'])).toBe('Coco, Ámbar gris.')
    expect(formatAccords([])).toBe('')
  })
})

describe('searchWords', () => {
  it('separa en palabras y descarta tildes y signos', () => {
    expect(searchWords("  Jéan-Paul, L'eau (%) ")).toEqual(['jean', 'paul', 'l', 'eau'])
    expect(searchWords(',.()')).toEqual([])
  })
})

describe('matchesSearch', () => {
  const perfume = { marca: 'Antonio Banderas', nombre: 'King of Seduction' }

  it('busca cada palabra en marca y nombre, en cualquier orden', () => {
    expect(matchesSearch(perfume, 'seduction BANDERAS')).toBe(true)
    expect(matchesSearch(perfume, 'banderas blue')).toBe(false)
    expect(matchesSearch(perfume, '  ')).toBe(true)
  })
})

describe('bottleKind', () => {
  it('distingue original, dupe, no original y sin respuesta', () => {
    expect(bottleKind({ es_dupe: false })).toBe('original')
    expect(bottleKind({ es_dupe: true })).toBe('dupe')
    expect(bottleKind({ es_dupe: false, no_original: true })).toBe('no_original')
    expect(bottleKind({})).toBeNull()
  })
})

describe('dibujo del frasco y acordes', () => {
  it('manda la elección propia sobre la del catálogo', () => {
    const perfumes = { forma: 'torre', color: 'rojo' }
    expect(lookOf({ perfumes })).toEqual({ shape: 'torre', color: 'rojo' })
    expect(lookOf({ forma: 'gota', color: null, perfumes })).toEqual({
      shape: 'gota',
      color: 'rojo',
    })
  })
  it('agrega y saca un acorde', () => {
    expect(toggleAccord('cuero', 'vainilla')).toBe('cuero, vainilla')
    expect(toggleAccord('cuero, vainilla', 'cuero')).toBe('vainilla')
  })
})

describe('photoOf', () => {
  it('manda lo elegido para ese perfume y si no, la preferencia general', () => {
    expect(photoOf({ foto: 'a.jpg' }, false)).toBe('a.jpg')
    expect(photoOf({ foto: 'a.jpg' }, true)).toBeNull()
    expect(photoOf({ foto: 'a.jpg', ver_dibujo: true }, false)).toBeNull()
    expect(photoOf({ foto: 'a.jpg', ver_dibujo: false }, true)).toBe('a.jpg')
  })
})
