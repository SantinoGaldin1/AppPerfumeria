// Modo demo: una "base de datos" en memoria que responde como la de Supabase, para probar
// la app sin cuenta. Nada llega al servidor y todo se reinicia al recargar. Lógica pura.
import { FAMILIES, normalize } from './perfume.ts'

type Family = (typeof FAMILIES)[number]
type Row = Record<string, unknown>

const CATALOG: [string, string, Family[], string, string[]][] = [
  [
    'Lattafa',
    'Khamrah',
    ['gourmand', 'especiada'],
    'pesado',
    ['canela', 'dátil', 'vainilla'],
  ],
  [
    'Antonio Banderas',
    'King of Seduction',
    ['fresca', 'frutal'],
    'liviano',
    ['bergamota', 'manzana'],
  ],
  [
    'Yves Saint Laurent',
    'Black Opium',
    ['gourmand', 'floral'],
    'pesado',
    ['café', 'vainilla'],
  ],
  [
    'Jean Paul Gaultier',
    'Le Beau',
    ['amaderada', 'frutal'],
    'medio',
    ['coco', 'haba tonka'],
  ],
  ['Kevin', 'Black', ['amaderada', 'especiada'], 'medio', ['pimienta', 'cedro']],
  ['Nautica', 'Voyage', ['acuatica', 'fresca'], 'liviano', ['notas marinas', 'manzana']],
  ['Dior', 'Sauvage', ['citrica', 'especiada'], 'medio', ['bergamota', 'pimienta']],
  [
    'Carolina Herrera',
    'Good Girl',
    ['floral', 'gourmand'],
    'pesado',
    ['jazmín', 'cacao'],
  ],
]

export const DEMO_USER = {
  id: 'demo',
  email: 'demo@fragapp.pages.dev',
  aud: 'authenticated',
  app_metadata: {},
  user_metadata: { name: 'Invitado' },
  created_at: '2026-01-01T00:00:00Z',
}

/** Fecha local de hace "days" días, como la guarda el Diario. */
function daysAgo(days: number, now: Date) {
  const date = new Date(now)
  date.setDate(date.getDate() - days)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

export function createDemoDb(now = new Date()) {
  const perfumes: Row[] = CATALOG.map(
    ([marca, nombre, familias, intensidad, acordes], i) => ({
      id: `p${i}`,
      marca,
      nombre,
      marca_normalizada: normalize(marca),
      nombre_normalizado: normalize(nombre),
      concentracion: '',
      familias,
      intensidad,
      acordes,
      creado_por: null,
      publico: true,
      estado: 'verificado',
    }),
  )
  const owned = (i: number) => ({
    id: `c${i}`,
    perfume_id: `p${i}`,
    nota_personal: null,
    foto: null,
  })
  const tables: Record<string, Row[]> = {
    perfumes,
    coleccion: [0, 1, 2, 3, 4, 5].map(owned),
    deseados: [6, 7].map(owned),
    opiniones: [],
    correcciones: [],
    usos: [1, 0, 3, 0, 5].map((p, i) => ({
      id: `u${i}`,
      perfume_id: `p${p}`,
      fecha: daysAgo(i + 1, now),
    })),
    perfiles: [
      {
        id: 'demo',
        nombre: 'Invitado',
        foto: null,
        ciudad: 'Buenos Aires, Argentina',
        latitud: -34.6,
        longitud: -58.38,
      },
    ],
  }
  let next = 0

  /** ¿La fila cumple los filtros "eq" y "or ... ilike" del pedido? */
  function matches(row: Row, params: URLSearchParams) {
    return [...params].every(([key, value]) => {
      if (value.startsWith('eq.')) return String(row[key]) === value.slice(3)
      if (value === 'is.null') return row[key] == null
      if (value.startsWith('in.')) {
        return value
          .slice(4, -1)
          .replaceAll('"', '')
          .split(',')
          .includes(String(row[key]))
      }
      if (key !== 'or') return true
      return value
        .slice(1, -1)
        .split(',')
        .some((condition) => {
          const [column, , pattern] = condition.split('.')
          return String(row[column]).includes(pattern.replaceAll('%', ''))
        })
    })
  }

  return function query(
    table: string,
    method: string,
    params: URLSearchParams,
    body?: Row | Row[],
  ): Row[] {
    const rows = tables[table] ?? []
    // Como en la base: estas tablas traen los datos del perfume adentro
    const joined = (row: Row) =>
      row.perfume_id
        ? { ...row, perfumes: perfumes.find((p) => p.id === row.perfume_id) }
        : row

    if (method === 'POST' && body) {
      // "upsert": lo que coincide con las columnas únicas se reemplaza
      const keys = params.get('on_conflict')?.split(',')
      if (keys && !Array.isArray(body)) {
        const item = body as Row
        const same = (row: Row) =>
          keys.every((key) => key === 'usuario_id' || row[key] === item[key])
        tables[table] = [...rows.filter((row) => !same(row)), { ...item }]
        return [item]
      }
      const added = (Array.isArray(body) ? body : [body])
        // Como en la base: el mismo perfume no entra dos veces en la colección
        .filter(
          (item) =>
            table !== 'coleccion' || !rows.some((r) => r.perfume_id === item.perfume_id),
        )
        .map((item) => ({ id: `n${next++}`, nota_personal: null, foto: null, ...item }))
      rows.push(...added)
      return added
    }
    const found = rows.filter((row) => matches(row, params))
    if (method === 'DELETE') tables[table] = rows.filter((row) => !found.includes(row))
    if (method === 'PATCH') found.forEach((row) => Object.assign(row, body as Row))
    return found.map(joined)
  }
}
