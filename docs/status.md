# Estado del proyecto

Última actualización: 2026-12-22

## Hecho

- Pasos 1 a 3 del orden de desarrollo (ver `CLAUDE.md`).
- El paso 3 (colección) está en `dev`; falta pasarlo a `main`.

## Sigue

- Pasos 4 y 5 en `main`. Paso 6 ("Buscar con IA") en `dev`, probado por el autor.
- Paso 7 (clima): código en `dev` (ciudad en Perfil, temperatura junto a los títulos).
  Falta que el autor lo pruebe.
- A decidir: filtros de la colección por familia (datos ya guardados) o por estación
  (habría que definir reglas).
- En Supabase → Authentication → URL Configuration, autorizar las direcciones de
  localhost, la de la red local y la pública.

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
