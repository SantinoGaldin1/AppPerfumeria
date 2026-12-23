# Estado del proyecto

Última actualización: 2026-12-22

## Hecho

- Pasos 1 a 3 del orden de desarrollo (ver `CLAUDE.md`).
- El paso 3 (colección) está en `dev`; falta pasarlo a `main`.

## Sigue

- Pasos 4 a 8 en `main`, con menú "+" y deslizado entre pantallas.
- En `dev`: paso 9 (combinación en Hoy, probado) y Wishlist. **La Wishlist necesita
  aplicar la migración `20261223000000_wishlist.sql` (`npx supabase db push --remote`)
  antes de usarla y antes de pasar a `main`.**
- "Buscar por nombre" en `dev`: necesita publicar la función
  (`npx supabase functions deploy read-label --use-api`).
- Catálogo (~1.600 perfumes): aplicar las migraciones `20261223120000_catalog_seed.sql`
  y `20261223180000_catalog_extended.sql` (`npx supabase db push --remote`). Las marcas
  locales cargadas a mano conviene revisarlas.
- Combinación: faltan reglas para las atomizaciones (hoy siempre 2 de base y 1 arriba).
- Después, a definir orden: Diario con "Lo uso", fotos en la colección, filtro por
  estación y paso 10 (pulido, capturas y demo).
- El tercer botón del "+" está reservado.

## Pendientes anotados

- **Diario** (con el paso 8): anotar el perfume usado cada día desde "Hoy", para no repetir
  recomendaciones y ver estadísticas. La idea de un comparador de precios quedó descartada
  por ahora.
- **Foto en la colección** (hacer después del paso 6): mostrar en la grilla y en el detalle
  la foto recortada que sacó el usuario. Se guarda achicada en `coleccion.foto` (la columna
  ya existe). No usar fotos de Google: son de terceros y quedan fuera del MVP.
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
