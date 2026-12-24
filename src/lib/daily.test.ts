import { describe, expect, it } from 'vitest'
import {
  dailyMessage,
  GENERIC,
  type DailyData,
  type Owned,
} from '../../supabase/functions/_shared/daily.ts'
import { feedbackPoints } from './recommendation.ts'

const item = (
  id: string,
  intensidad: Owned['perfumes']['intensidad'],
  familia: Owned['perfumes']['familias'][number],
): Owned => ({
  agregado_en: '2026-01-01T10:00:00Z',
  perfumes: { id, marca: 'M', nombre: id, familias: [familia], intensidad },
})
const fresh = item('Fresco', 'liviano', 'citrica')
const heavy = item('Pesado', 'pesado', 'ambar')

const data: DailyData = {
  items: [heavy, fresh],
  uses: [],
  opinions: [],
  corrections: [],
  weather: { temperature: 30, code: 0 },
  local: { date: '2026-12-21', minutes: 600 }, // lunes
}

describe('dailyMessage', () => {
  it('nombra el perfume que conviene y permite anotarlo', () => {
    expect(dailyMessage(data)).toMatchObject({
      title: '☀️ Hoy, 30°',
      body: 'Fresco · M',
      useUrl: '/hoy?usar=Fresco',
    })
  })

  it('sin perfumes manda el mensaje de siempre', () => {
    expect(dailyMessage({ ...data, items: [] })).toEqual(GENERIC)
  })

  it('tiene en cuenta las correcciones propias', () => {
    const corrections = [
      { perfume_id: 'Fresco', intensidad: 'pesado', familias: ['ambar'] },
      { perfume_id: 'Pesado', intensidad: 'liviano', familias: ['citrica'] },
    ] as const
    const own = corrections.map((c) => ({ ...c, familias: [...c.familias] }))
    expect(dailyMessage({ ...data, corrections: own }).useUrl).toBe('/hoy?usar=Pesado')
  })

  it('el domingo rescata uno que hace más de un mes que no se usa', () => {
    const sunday = {
      ...data,
      local: { date: '2026-12-20', minutes: 600 },
      uses: [{ perfume_id: 'Fresco', fecha: '2026-12-18' }],
    }
    expect(dailyMessage(sunday).body).toContain('Pesado')
    expect(dailyMessage({ ...sunday, uses: [] }).title).toContain('Hoy')
  })
})

describe('feedbackPoints', () => {
  const context = {
    temperature: 30,
    rain: false,
    night: false,
    occasion: 'diario' as const,
  }
  const no = { perfume_id: 'a', ocasion: 'diario', clima: 'calor', gusta: false }

  it('solo cuenta en la misma ocasión y clima', () => {
    expect(feedbackPoints([no], 'a', context)).toBeLessThan(0)
    expect(feedbackPoints([no], 'a', { ...context, temperature: 5 })).toBe(0)
    expect(feedbackPoints([no], 'b', context)).toBe(0)
  })
})
