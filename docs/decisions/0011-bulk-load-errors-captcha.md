# 0011: Carga de varios, registro de errores y CAPTCHA

Fecha: 2026-12-24

**Carga de varios:** desde el catálogo (sin IA) o con una foto de varios frascos (modo
`multi` de `read-label`, cuenta como una lectura). Con 20 lecturas por día, cargar una
colección de a una foto tardaría días.

**Errores:** tabla propia en vez de un servicio externo como Sentry: sin dependencias ni
cuentas, y sin guardar quién fue. Topes de 5 por visita, 300 por día y 30 días.

**CAPTCHA:** Cloudflare Turnstile (gratis). Se activa con `VITE_TURNSTILE_SITE_KEY` y
"Attack Protection" en Supabase, en ese orden.
