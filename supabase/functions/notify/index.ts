// Notificaciones al celular. Dos usos:
// - La app pide la clave pública para suscribirse (es pública, no es un secreto).
// - Una tarea programada llama cada minuto con un secreto y se avisa a quienes les toca:
//   la recomendación diaria, el resumen del administrador y las suspensiones o apelaciones.
import { withSupabase } from 'npm:@supabase/server@1'
import webpush from 'npm:web-push@3'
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
      if (table === 'perfumes') query = query.not('creado_por', 'is', null)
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

    async function send(to: Subscription, title: string, body: string, url: string) {
      try {
        await webpush.sendNotification(
          { endpoint: to.endpoint, keys: { p256dh: to.p256dh, auth: to.auth } },
          JSON.stringify({ title, body, url }),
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

      if (
        isDue(item.minuto, item.ultimo, local) &&
        (await send(
          item,
          '✨ FragApp',
          'Tu recomendación de perfume te está esperando 🧴',
          '/hoy',
        ))
      ) {
        await mark('ultimo')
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
