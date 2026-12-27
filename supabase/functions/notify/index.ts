// Notificaciones al celular. Dos usos:
// - La app pide la clave pública para suscribirse (es pública, no es un secreto).
// - Una tarea programada llama cada minuto con un secreto y se avisa a quienes les toca:
//   la recomendación diaria, el resumen del administrador y las suspensiones o apelaciones.
import { withSupabase } from 'npm:@supabase/server@1'
import webpush from 'npm:web-push@3'
import { dailyMessage, GENERIC, type Message } from '../_shared/daily.ts'
import { isDue, localTime } from '../_shared/due.ts'

const APP_URL = 'https://fragapp.pages.dev'

// Avisos de la campanita que además llegan al celular apenas ocurren
const NOTICES: Record<string, { title: string; body: string; url: string }> = {
  suspendido: {
    title: '⛔ Tu cuenta fue suspendida',
    body: 'Tocá para ver el motivo y apelar.',
    url: '/avisos',
  },
  reactivado: {
    title: '✅ ¡Levantamos tu suspensión!',
    body: 'Ya podés volver a usar todo FragApp.',
    url: '/avisos',
  },
  apelacion_rechazada: {
    title: '❌ Revisamos tu apelación',
    body: 'No fue aprobada. Tocá para ver el detalle.',
    url: '/avisos',
  },
  apelacion_nueva: {
    title: '📨 Nueva apelación',
    body: 'Un usuario pide que levantes su suspensión.',
    url: '/admin',
  },
}

type Subscription = {
  endpoint: string
  usuario_id: string
  p256dh: string
  auth: string
  minuto: number | null
  minuto_admin: number | null
  zona: string
  ultimo: string | null
  ultimo_admin: string | null
}

export default {
  fetch: withSupabase({ auth: 'none' }, async (request, context) => {
    const publicKey = Deno.env.get('VAPID_PUBLIC_KEY')
    const privateKey = Deno.env.get('VAPID_PRIVATE_KEY')
    if (!publicKey || !privateKey) {
      return Response.json({ code: 'not_configured' }, { status: 503 })
    }

    const secret = Deno.env.get('CRON_SECRET')
    const given = request.headers.get('x-cron-secret')
    // Sin el secreto solo se entrega la clave pública
    if (!given) return Response.json({ publicKey })
    if (!secret || given !== secret) {
      return Response.json({ code: 'forbidden' }, { status: 403 })
    }

    webpush.setVapidDetails(APP_URL, publicKey, privateKey)
    const db = context.supabaseAdmin
    const now = new Date()

    const count = async (table: string, filter: [string, string, unknown]) => {
      let query = db.from(table).select('*', { count: 'exact', head: true })
      query = query.filter(...(filter as [string, string, string]))
      if (table === 'perfumes') {
        query = query.not('creado_por', 'is', null).eq('rechazado', false)
      }
      return (await query).count ?? 0
    }
    const [pending, appeals, admins, subscriptions] = await Promise.all([
      count('perfumes', ['estado', 'neq', 'verificado']),
      count('apelaciones', ['estado', 'eq', 'pendiente']),
      db.from('administradores').select('usuario_id'),
      // ponytail: lee todas las suscripciones; con miles, filtrar por hora en la base
      db.from('suscripciones').select('*').limit(1000),
    ])
    const adminIds = new Set(admins.data?.map((row) => row.usuario_id))

    /** La recomendación de esa persona. Si algo falla, el mensaje de siempre. */
    async function daily(userId: string, local: { date: string; minutes: number }) {
      try {
        const own = (table: string, columns: string) =>
          db.from(table).select(columns).eq('usuario_id', userId)
        const [items, uses, opinions, corrections, profile] = await Promise.all([
          own(
            'coleccion',
            'agregado_en, perfumes (id, marca, nombre, familias, intensidad)',
          ),
          own('usos', 'perfume_id, encima_id, fecha')
            .order('fecha', { ascending: false })
            .limit(500),
          own('opiniones', 'perfume_id, ocasion, clima, gusta'),
          own('correcciones', 'perfume_id, intensidad, familias'),
          db.from('perfiles').select('latitud, longitud').eq('id', userId).maybeSingle(),
        ])
        if (items.error) throw items.error
        return dailyMessage({
          items: items.data,
          // En una combinación cuentan los dos como usados
          uses: ((uses.data ?? []) as unknown as Record<string, string>[]).flatMap(
            ({ perfume_id, encima_id, fecha }) =>
              [perfume_id, encima_id].flatMap((id) =>
                id ? [{ perfume_id: id, fecha }] : [],
              ),
          ),
          opinions: opinions.data ?? [],
          corrections: corrections.data ?? [],
          weather: await weatherAt(profile.data),
          local,
        } as Parameters<typeof dailyMessage>[0])
      } catch (error) {
        console.error('daily', error)
        return GENERIC
      }
    }

    async function weatherAt(
      place: { latitud: number | null; longitud: number | null } | null,
    ) {
      if (place?.latitud == null || place.longitud == null) return undefined
      try {
        const response = await fetch(
          'https://api.open-meteo.com/v1/forecast?current=temperature_2m,weather_code' +
            `&latitude=${place.latitud}&longitude=${place.longitud}`,
          { signal: AbortSignal.timeout(5_000) },
        )
        const { current } = await response.json()
        return { temperature: current.temperature_2m, code: current.weather_code }
      } catch {
        return undefined // sin clima igual se recomienda
      }
    }

    async function send(
      to: Subscription,
      title: string,
      body: string,
      url: string,
      useUrl?: string,
    ) {
      try {
        await webpush.sendNotification(
          { endpoint: to.endpoint, keys: { p256dh: to.p256dh, auth: to.auth } },
          JSON.stringify({ title, body, url, useUrl }),
          // urgencia alta: que llegue aunque el celular esté en reposo; si está sin
          // internet, se intenta durante 12 horas
          { TTL: 3600 * 12, urgency: 'high' },
        )
        return true
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode
        // El celular ya no acepta avisos: se borra
        if (status === 404 || status === 410) {
          await db.from('suscripciones').delete().eq('endpoint', to.endpoint)
        } else console.error('push', status)
        return false
      }
    }

    let sent = 0
    const all = (subscriptions.data ?? []) as Subscription[]

    // Avisos recién creados: se mandan una vez a los celulares con notificaciones
    const { data: fresh } = await db
      .from('avisos')
      .select('id, usuario_id, tipo')
      .eq('enviado', false)
      .in('tipo', Object.keys(NOTICES))
      .limit(100)
    for (const notice of fresh ?? []) {
      // Se marca antes de enviar: es preferible perder uno que repetirlo cada minuto
      await db.from('avisos').update({ enviado: true }).eq('id', notice.id)
      const { title, body, url } = NOTICES[notice.tipo]
      for (const item of all) {
        const on = item.minuto !== null || item.minuto_admin !== null
        if (item.usuario_id === notice.usuario_id && on) {
          if (await send(item, title, body, url)) sent++
        }
      }
    }

    for (const item of all) {
      const local = localTime(item.zona, now)
      const mark = async (column: 'ultimo' | 'ultimo_admin') => {
        sent++
        await db
          .from('suscripciones')
          .update({ [column]: local.date })
          .eq('endpoint', item.endpoint)
      }

      if (isDue(item.minuto, item.ultimo, local)) {
        const message: Message | null = await daily(item.usuario_id, local)
        if (message) {
          const { title, body, url, useUrl } = message
          if (await send(item, title, body, url, useUrl)) await mark('ultimo')
        }
      }

      const parts = [
        pending && `${pending} ${pending === 1 ? 'perfume' : 'perfumes'} por revisar`,
        appeals && `${appeals} ${appeals === 1 ? 'apelación' : 'apelaciones'}`,
      ].filter(Boolean)
      if (
        parts.length &&
        adminIds.has(item.usuario_id) &&
        isDue(item.minuto_admin, item.ultimo_admin, local) &&
        (await send(item, '🔔 FragApp admin', `Tenés ${parts.join(' y ')}.`, '/admin'))
      ) {
        await mark('ultimo_admin')
      }
    }
    return Response.json({ sent })
  }),
}
