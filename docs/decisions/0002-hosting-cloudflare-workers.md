# Hosting: Cloudflare Workers (archivos estáticos)

Fecha: 2026-12-22

El frontend se publica con Cloudflare Workers conectado al repositorio: rama de producción
`main` y configuración en `wrangler.jsonc`.

Motivo: es gratis, su plan gratuito permite uso comercial (por si la app se vende) y es el
camino que Cloudflare recomienda hoy en lugar de Pages. La configuración queda versionada.
