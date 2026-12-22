# Estado del proyecto

Última actualización: 2026-12-22

## Hecho

- Pasos 1 a 3 del orden de desarrollo (ver `CLAUDE.md`).
- El paso 3 (colección) está en `dev`; falta pasarlo a `main`.

## Sigue

- Pasos 4 y 5 hechos y probados por el autor en PC y celular (en `dev`, no en `main`).
- A verificar: que la IA enderece bien la foto (hay botón para girar a mano).
- Después: paso 6, "Buscar con IA" con candidatos (reutiliza la pantalla "¿Es este?").

## Pendientes anotados

- **Antes del próximo PR a `main`:** volver `DAILY_LIMIT` de 50 a 20 en `read-label` (está
  en 50 solo para las pruebas del autor) y volver a publicar la función.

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
