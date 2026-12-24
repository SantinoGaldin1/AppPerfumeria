// Entrar, salir y atender los pedidos del modo demo (los datos están en lib/demo.ts).
import { createDemoDb, DEMO_USER } from '../lib/demo.ts'

const FLAG = 'fragapp:demo'
/** La sesión de la demo se guarda aparte: nunca pisa una sesión real. */
export const DEMO_SESSION_KEY = 'fragapp-demo-session'

export const isDemo = () => globalThis.localStorage?.getItem(FLAG) === '1'

export function enterDemo() {
  localStorage.setItem(FLAG, '1')
  localStorage.setItem(
    DEMO_SESSION_KEY,
    JSON.stringify({
      // No es un token de verdad: ningún pedido sale del dispositivo
      access_token: 'demo.demo.demo',
      refresh_token: 'demo',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: 4102444800,
      user: DEMO_USER,
    }),
  )
  window.location.assign('/')
}

export function exitDemo() {
  localStorage.removeItem(FLAG)
  localStorage.removeItem(DEMO_SESSION_KEY)
  window.location.assign('/login')
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

/** Reemplaza a fetch dentro del cliente de Supabase mientras dura la demo. */
export function demoFetch(): typeof fetch {
  const query = createDemoDb()
  return async (input, init) => {
    const request = new Request(input, init)
    const url = new URL(request.url)
    // La IA gasta cuota real: en la demo no está disponible
    if (url.pathname.includes('/functions/')) return json({ code: 'demo' }, 403)
    if (url.pathname.includes('/auth/')) return json(DEMO_USER)
    const table = url.pathname.split('/rest/v1/')[1]
    if (!table || table.startsWith('rpc/')) return json(false)

    const text = await request.text()
    const body = text ? JSON.parse(text) : undefined
    const rows = query(table, request.method, url.searchParams, body)
    // .single() pide un objeto en vez de una lista
    if (request.headers.get('accept')?.includes('pgrst.object')) {
      return rows.length
        ? json(rows[0])
        : json({ code: 'PGRST116', details: 'The result contains 0 rows' }, 406)
    }
    return json(rows)
  }
}
