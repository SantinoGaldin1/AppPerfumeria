# Estado del proyecto

Última actualización: 2026-12-24

## Sigue

### Pendiente (pedido del autor): cambios 1 y 3, a definir antes de programar

1. **Original o dupe.** Al agregar un perfume (y al editarlo), marcar si es original o copia,
   con campos de duración y proyección. Se guarda solo en la colección de cada persona
   (`coleccion`, migración nueva), nunca en el catálogo compartido. Ajusta recomendación y
   atomizaciones (`_shared/recommend.ts`, `lib/sprays.ts`), y debe andar en la demo y en
   `notify`.
2. ~~Tarjetas de la colección más chicas.~~ Hecho el 2026-12-25, junto con arreglos de uso:
   aviso de apelación ya leído sin botón, panel de administrador sin carteles vacíos, trazo
   amarillo en el detalle, confirmaciones propias al centro, título bajo la isla dinámica y
   "Agregar foto" en la carga manual.
3. **Hoy: momento del día.** Cambiar la etiqueta "Diario" por "Día" y sumar "Noche" o
   "Ahora", para que a las 3 de la mañana con frío no recomiende lo que no va a las 10 con
   calor. Idea: "Ahora" usa el clima actual y "Día" el pronóstico del día. El valor guardado
   `diario` no cambia (lo usa la tabla `opiniones`).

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
