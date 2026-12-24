# 0010: Avisos y notificaciones

Fecha: 2026-12-24

**Campanita:** avisos guardados en la base (suspensión, reactivación, apelación, perfume
aprobado) y otros calculados en el celular (versión nueva, falta la ciudad).

**Al celular:** Web Push, gratis. La función `notify` manda un mensaje genérico a la hora que
eligió cada persona y un resumen diario al administrador si hay pendientes. La dispara
`pg_cron` cada hora con un secreto (`supabase/admin/schedule-notify.sql`). Usa la librería
`web-push` (MPL-2.0) solo en el servidor.

**Claves:** se generan con `node scripts/vapid.mjs` y se guardan como secretos de Supabase.
La app pide la clave pública a la función, así no hace falta configurar nada en el hosting.
