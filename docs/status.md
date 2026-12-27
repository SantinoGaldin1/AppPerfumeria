# Estado del proyecto

Última actualización: 2026-12-24

## Sigue

2026-12-26, publicado: Hoy más prolijo (versión 2 elegida por el autor) y atomizaciones
parejas por lado.

2026-12-26, publicado: zonas de atomización en Hoy, layering con más atomizaciones y la
combinación en el Diario (migración `20261230000000` aplicada y `notify` publicada). Falta
probarlo en un celular real.

2026-12-26, publicado (PR 50): "Completar con IA", sugerencias y acordes en la carga manual,
24 formas y 12 colores de frasco y foto o dibujo por perfume. Migración `20261229000000` y
`read-label` publicadas. Falta probar la IA real en un celular.

Hecho el 2026-12-25, a pedido del autor: aprobación del catálogo, edición del catálogo,
"Body Splash", "No original", "Reportar un error", avisos al administrador y arreglo de la
grilla que corría la pantalla (`docs/decisions/0014-catalog-approval-and-reports.md`).

Publicado en `main` (PR 47): migración `20261228000000` aplicada y `read-label` y `notify`
publicadas. Falta probarlo en un celular real.

Hecho el 2026-12-25: "Mi frasco" (original o dupe, duración y proyección) y Día o Noche en
Hoy (`docs/decisions/0013-bottle-details-and-moment.md`). `notify` publicada.

Cierre del 2026-12-24/25: la app está publicada (web y APK v1.0.0) y lista para que la prueben
los amigos del autor.

- **Próximo:** enviar la encuesta (`docs-personales/encuesta/crear-encuesta.gs`, se pega en
  script.google.com) y decidir cambios con las respuestas. Mirar en Administrador las
  opiniones, correcciones y errores.
- **En pausa hasta tener comentarios:** pasar a Capacitor (sin barra de direcciones y con
  sonido propio "cristal", en `docs-personales/sonidos/`).
- **Sin resolver:** en la APK asoma la barra con la dirección al abrir; la firma y
  `assetlinks.json` están bien.
- **Sin probar:** en un iPhone real.
- **Más adelante:** dominio propio, confirmar el email al registrarse y clima comercial (se
  pagan; solo si se vende).

## En main

Rediseño "brillo" (2026-12-25): campana y clima nuevos, filtros por estación, intensidad y
orden (`src/lib/seasons.ts`), tarjeta de Hoy, calendario con gotas y destello en los frascos.

Pasos 1 a 10 y los agregados: Wishlist, Diario, Combinar, catálogo, fotos en Storage, PWA y
APK, atomizaciones y silueta 3D, Perfil, eliminar cuenta, campanita y notificaciones (con el
perfume del día, "Lo usé" y recordatorio), administrador, demo en `/login?demo`, preguntas
frecuentes, opiniones y correcciones, cartel de límite de IA, videos de uso e instalación.

- Límites de `read-label`: 20 lecturas y 3 búsquedas. Cuota real de Gemini: 500 por día y
  15 por minuto.
- Las migraciones de `supabase/migrations/` están todas aplicadas.
- La clave de firma de la APK la guarda el autor fuera del repositorio.

## Cómo se publica (pedido del autor: PR solo si lo pide)

1. En `dev`, límites de `read-label` a 20 y 3; commit y push.
2. PR `dev` → `main` describiendo cada parte, esperar CI y mergear.
3. Verificar https://fragapp.pages.dev y volver `dev` a 50 y 15.

Pruebas visuales: archivos temporales `tmp-*.html/.tsx` con `fetch` y sesión simulados, a
320 a 430 px, y borrarlos antes del commit. `/dev/phone.html` muestra la app en un iPhone 13.
