# Estado del proyecto

Última actualización: 2026-12-22

## Hecho

- Pasos 1 a 3 del orden de desarrollo (ver `CLAUDE.md`).
- El paso 3 (colección) está en `dev`; falta pasarlo a `main`.

## Sigue

- En `main`: pasos 1 a 9, Wishlist, Diario, catálogo, fotos propias y PWA. Falta que el autor
  confirme que se puede instalar desde la web pública.
- En `dev`: atomizaciones nuevas con botones de presencia, motivo según ocasión y pantalla
  "Dónde atomizar" con silueta 3D. Falta que el autor lo pruebe en el celular.
- Después: lo necesario para compartir el link (eliminar cuenta,
  SMTP propio, límites 20 y 3 publicados), paso 10 y APK.
- El archivo principal sigue en ~610 kB; alojar las tipografías requiere una dependencia.
- El tercer botón del "+" está reservado.

## Pendientes anotados

- **Antes del próximo PR a `main`:** en `read-label`, volver los límites de prueba
  (50 lecturas y 15 búsquedas) a 20 y 3, y volver a publicar la función.

- Eliminar cuenta (Edge Function con la clave secreta).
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
