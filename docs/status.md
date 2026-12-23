# Estado del proyecto

Última actualización: 2026-12-22

## Hecho

- Pasos 1 a 3 del orden de desarrollo (ver `CLAUDE.md`).
- El paso 3 (colección) está en `dev`; falta pasarlo a `main`.

## Sigue

- En `main`: pasos 1 a 9 y los agregados (Wishlist, Diario con calendario, catálogo, fotos,
  PWA, atomizaciones, silueta 3D, Perfil, eliminar cuenta).
- Migraciones que el autor tiene que aplicar tras publicar:
  `npx supabase db push --remote`.
- Cuenta de prueba: registrar `santugaldin8+demo@gmail.com` y correr
  `npx supabase db query --remote -f supabase/demo/demo-account.sql`.
- Antes de compartir el link: SMTP propio con "Confirm email" y publicar `read-label` con
  20 y 3. Después, paso 10 y APK.
- El archivo principal sigue en ~610 kB; alojar las tipografías requiere una dependencia.
- El tercer botón del "+" está reservado.

## Cómo se publica (pedido del autor: PR solo si lo pide)

1. En `dev`, límites de `read-label` a 20 y 3; commit y push.
2. PR `dev` → `main` describiendo cada parte, esperar CI y mergear.
3. Verificar https://fragapp.pages.dev y volver `dev` a 50 y 15.

Pruebas visuales: archivos temporales `tmp-preview.html/.tsx` con `fetch` simulado, a
320 px, y borrarlos antes del commit.
