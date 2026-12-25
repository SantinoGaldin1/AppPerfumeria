import { describe, expect, it } from 'vitest'
import {
  feedbackPoints,
  climateOf,
  isNight,
  rankPerfumes,
  suits,
  skyOf,
  type Context,
} from './recommendation.ts'

const fresh = { familias: ['citrica' as const], intensidad: 'liviano' as const }
const floral = { familias: ['floral' as const], intensidad: 'medio' as const }
const heavy = { familias: ['ambar' as const], intensidad: 'pesado' as const }
const all = [floral, heavy, fresh]

const base: Context = { rain: false, night: false, occasion: 'diario' }
const best = (context: Partial<Context>, day = 0) =>
  rankPerfumes(all, (p) => p, { ...base, ...context }, day)[0]

describe('recomendación', () => {
  it('con calor elige lo liviano y fresco; con frío, lo pesado', () => {
    expect(best({ temperature: 30 })).toBe(fresh)
    expect(best({ temperature: 8 })).toBe(heavy)
  })

  it('de noche en una cita sube la intensidad; en deporte la baja', () => {
    expect(best({ temperature: 18, night: true, occasion: 'cita' })).toBe(heavy)
    expect(best({ temperature: 18, occasion: 'deporte' })).toBe(fresh)
  })

  it('sin clima sigue recomendando', () => {
    expect(best({})).toBe(floral)
  })

  it('rota los empates según el día', () => {
    const twins = [{ ...floral }, { ...floral }]
    const first = (day: number) => rankPerfumes(twins, (p) => p, base, day)[0]
    expect(first(0)).toBe(twins[0])
    expect(first(1)).toBe(twins[1])
    expect(rankPerfumes([], (p) => p, base, 3)).toEqual([])
  })

  it('traduce el código del cielo', () => {
    expect([0, 3, 45, 61, 73, 81, 95].map(skyOf)).toEqual([
      'despejado',
      'nublado',
      'niebla',
      'lluvia',
      'nieve',
      'lluvia',
      'tormenta',
    ])
  })

  it('entre parecidos, prefiere el que no se usó hace poco', () => {
    const twins = [{ ...floral, recentlyUsed: true }, floral]
    expect(rankPerfumes(twins, (p) => p, base, 0)[0]).toBe(floral)
  })

  it('el mismo perfume no gana en todas las ocasiones', () => {
    const woody = { familias: ['amaderada' as const], intensidad: 'medio' as const }
    const sweet = { familias: ['gourmand' as const], intensidad: 'pesado' as const }
    const top = (occasion: Context['occasion']) =>
      rankPerfumes([woody, sweet], (p) => p, { ...base, temperature: 20, occasion }, 0)[0]
    expect([top('diario'), top('salida'), top('cita')]).toEqual([woody, sweet, sweet])
  })

  it('avisa cuando un perfume no acompaña la ocasión', () => {
    const at = (occasion: Context['occasion']) =>
      suits(heavy, { ...base, temperature: 20, occasion })
    expect([at('cita'), at('deporte'), at('trabajo')]).toEqual([true, false, false])
  })

  it('clasifica el clima y la hora', () => {
    expect([climateOf(24), climateOf(15), climateOf(20), climateOf()]).toEqual([
      'calor',
      'frio',
      'templado',
      undefined,
    ])
    expect([isNight(19), isNight(3), isNight(12)]).toEqual([true, true, false])
  })
})

it('las opiniones de la noche no se mezclan con las del día', () => {
  const day = { rain: false, night: false, occasion: 'diario' as const }
  const opinions = [{ perfume_id: 'a', ocasion: 'noche', clima: 'sin_dato', gusta: true }]
  expect(feedbackPoints(opinions, 'a', day)).toBe(0)
  expect(feedbackPoints(opinions, 'a', { ...day, night: true })).toBeGreaterThan(0)
})
