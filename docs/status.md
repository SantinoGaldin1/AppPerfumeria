# Estado del proyecto

Última actualización: 2026-12-22

## Hecho

- Pasos 1 a 3 del orden de desarrollo (ver `CLAUDE.md`).
- El paso 3 (colección) está en `dev`; falta pasarlo a `main`.

## Sigue

- En `main`: pasos 1 a 9, Wishlist, buscar por nombre y catálogo ampliado. Confirmar que
  la función esté publicada (`npx supabase functions deploy read-label --use-api`).
- En `dev`: Diario con "Lo uso hoy". **Aplicar la migración `20261223200000_diary.sql`
  (`npx supabase db push --remote`) antes de usarlo y antes de pasar a `main`.**
- En `dev`: fotos en la colección (migración `20261223220000_photo_limit.sql`), respuesta
  al toque, siluetas de carga y pantallas que se descargan al abrirlas.
- El archivo principal sigue en ~610 kB (180 kB comprimido): casi todo son librerías.
  Falta decidir si alojar las tipografías en la app (requiere sumar una dependencia).
- En `dev`: editor de foto (recortar, girar, PNG sin fondo; migración
  `20261223230000_photo_types.sql`) y PWA. La instalación se prueba recién publicada.
- Después: reglas de atomizaciones, filtro por estación, paso 10 y APK.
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
