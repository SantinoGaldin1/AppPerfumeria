# Estado del proyecto

Última actualización: 2026-12-22

## Hecho

- Pasos 1 a 3 del orden de desarrollo (ver `CLAUDE.md`).
- El paso 3 (colección) está en `dev`; falta pasarlo a `main`.

## Sigue

- Paso 4 (foto con IA): hecho y probado por el autor en PC y celular.
- Paso 5 (buscar en el catálogo y confirmar): código en `dev`, falta probarlo con
  datos reales.
- Después: paso 6, "Buscar con IA" con candidatos (reutiliza la pantalla "¿Es este?").

## Pendientes anotados

- Eliminar cuenta (Edge Function con la clave secreta).
- Filtros por familia en la colección (wireframe 01).
- Botón "+" sin centrar en la barra inferior (el autor lo dejó así por ahora).
- Formulario manual con mucha información para un usuario común: la IA lo completa.
- Antes de difundir la demo: SMTP propio y activar "Confirm email".
- Pulido (paso 10): evaluar Google Identity Services para que Google no muestre el
  dominio de Supabase.

## Cuentas y servicios

- Supabase: proyecto `hxaxsdiiwjiauzcrlaaj`. Migraciones con `npx supabase db push --remote`.
- Cloudflare Pages: proyecto `fragapp` (`fragapp.pages.dev`), publica `main`.
- Google OAuth: proyecto `FragApp`, publicado sin logotipo ni verificación.
- Las claves secretas no están en el repositorio.
