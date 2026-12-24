# Estado del proyecto

Última actualización: 2026-12-24

## Sigue

- En `main`: pasos 1 a 9 y los agregados (Wishlist, Diario con calendario, catálogo, fotos,
  PWA, atomizaciones, silueta 3D, Perfil, eliminar cuenta).
- Publicado el 2026-12-24: bienvenida animada, estilo de vidrio, barra flotante, "Quitar
  fondo" al agregar y plantillas de correo (`supabase/templates/`, se pegan a mano en el
  panel). Falta probarlo en un celular.
- El autor configuró SMTP propio con Gmail; la recuperación de contraseña funciona (llega a
  spam). "Confirm email" sigue apagado hasta tener dominio.
- Publicado: revisión completa del catálogo, suspender usuarios, aviso en color y
  confirmación al cerrar sesión (migración `20261224180000_admin_review_and_suspend.sql`).
- Publicado: campanita con avisos y apelaciones, y notificaciones al celular (migración
  aplicada, claves cargadas, `notify` publicada y tarea `fragapp-notify` programada). Falta
  comprobar que llegue una notificación real.
- En `dev`, sin publicar: avisos rediseñados, hora con minutos y push de apelaciones. Al
  publicar: `npx supabase db push --remote` y volver a publicar `notify`. El 2026-12-24 el
  servidor envió la primera notificación; falta verla llegar al celular.
- Recorte y cámara propia ya publicados (`docs/decisions/0007-background-removal.md`).
- Migraciones que el autor tiene que aplicar tras publicar:
  `npx supabase db push --remote`.
- Cuenta de prueba: registrar `santugaldin8+demo@gmail.com` y correr
  `npx supabase db query --remote -f supabase/demo/demo-account.sql`.
- Antes de compartir el link: publicar `read-label` con
  20 y 3. Después, paso 10 y APK.
- El archivo principal sigue en ~610 kB; alojar las tipografías requiere una dependencia.
- El tercer botón del "+" está reservado.

## Cómo se publica (pedido del autor: PR solo si lo pide)

1. En `dev`, límites de `read-label` a 20 y 3; commit y push.
2. PR `dev` → `main` describiendo cada parte, esperar CI y mergear.
3. Verificar https://fragapp.pages.dev y volver `dev` a 50 y 15.

Pruebas visuales: archivos temporales `tmp-*.html/.tsx` con `fetch` y sesión simulados, a
320 a 430 px, y borrarlos antes del commit. `/dev/phone.html` muestra la app en un iPhone 13.
