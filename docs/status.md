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
- Publicado: avisos rediseñados con filtros y borrado, hora con minutos y push de
  apelaciones (migración `20261224230000_notify_minutes.sql` y función `notify`). Falta ver
  una notificación llegar al celular.
- Publicado: agregar varios, registro de errores, CAPTCHA activo, transiciones, fotos en
  Storage, pruebas e2e y `npm run backup`. Falta: `npx supabase db push --remote` y publicar
  `delete-account`. Sigue la APK; dominio y clima comercial se pagan, quedan para si se vende.
- Recorte y cámara propia ya publicados (`docs/decisions/0007-background-removal.md`).
- Migraciones que el autor tiene que aplicar tras publicar:
  `npx supabase db push --remote`.
- Cuenta de prueba: registrar `santugaldin8+demo@gmail.com` y correr
  `npx supabase db query --remote -f supabase/demo/demo-account.sql`.
- Antes de compartir el link: publicar `read-label` con
  20 y 3. Después, paso 10 y APK.
- El archivo principal sigue en ~610 kB; alojar las tipografías requiere una dependencia.
- Publicado: pantalla "Combinar" (`/combinar`), tercer botón del "+".
- Aplicada la migración de Storage y publicada `delete-account`.
- Publicado: README y capturas nuevas, y login sin scroll en celulares bajos.
- APK generada con PWABuilder (`dev.pages.fragapp`), publicada en Releases de GitHub. La
  clave de firma la guarda el autor fuera del repositorio. Falta probarla en el celular.
- Publicado: sin recarga al deslizar, demo solo en `/login?demo` y notificación sin la inicial
  (falta confirmarlo en el celular). En la APK la barra con la dirección sigue apareciendo al
  abrir; la firma y `assetlinks.json` están bien.
- Publicado: sin selección de texto, menú al mantener apretado ni recuadro al tocar.

- Publicado: Preguntas frecuentes (`/preguntas`, textos en `src/i18n/faq.ts`) y "Combinar"
  ágil con cientos de perfumes. Probado con 20/30/40 usuarios simulados sobre una copia local
  de la base, sin errores ni datos cruzados.
- Publicado: cartel de límite de IA con cuenta regresiva y `notify` con urgencia alta.
  Cuota real de Gemini: 500 por día y 15 por minuto.
- En pausa hasta que la prueben los amigos del autor: pasar a Capacitor (sin barra de
  direcciones y con sonido propio). Sonido elegido: "cristal"
  (`docs-personales/sonidos/fragapp-cristal.wav`, fuera de Git).

- En `dev`, sin publicar: opiniones, correcciones, seguimiento en Administrador y
  notificación con el nombre del perfume, "Lo usé" y recordatorio. Antes de pasar a `main`:
  `npx supabase db push --remote` (migración `20261226000000_feedback.sql`) y publicar
  `notify`.

## Cómo se publica (pedido del autor: PR solo si lo pide)

1. En `dev`, límites de `read-label` a 20 y 3; commit y push.
2. PR `dev` → `main` describiendo cada parte, esperar CI y mergear.
3. Verificar https://fragapp.pages.dev y volver `dev` a 50 y 15.

Pruebas visuales: archivos temporales `tmp-*.html/.tsx` con `fetch` y sesión simulados, a
320 a 430 px, y borrarlos antes del commit. `/dev/phone.html` muestra la app en un iPhone 13.
