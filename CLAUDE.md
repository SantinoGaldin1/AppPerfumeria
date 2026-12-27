# FragApp: contexto del proyecto

## Qué es

App de perfumes para portfolio. El usuario fotografía los perfumes de su colección, la IA los identifica y la app recomienda cada día cuál usar según clima y ocasión. Más adelante sugiere combinaciones (layering).

Se construye primero como **web responsive mobile-first** para probar rápido y después se migrará a **app móvil**. El diseño debe respetarse en ambas versiones.

## Objetivos y restricciones

- Portfolio para conseguir trabajo como programador: código prolijo, README claro, demo desplegada y commits ordenados. Estructura y prácticas profesionales, por si el autor decide vender esta app u otras futuras.
- **Todo gratuito.** Solo herramientas, APIs y modelos con plan gratuito. No agregar servicios de pago ni dependencias que los requieran.
- El autor es estudiante. Explicá en español y de forma breve las decisiones importantes, para que pueda entenderlas y defenderlas en entrevistas.

## Stack

**Decidido:**

- Web responsive, mobile-first, con React + TypeScript + Vite.
- IA para leer la foto: Gemini API (plan gratuito), llamada siempre desde el backend.
- Clima: Open-Meteo (gratis, sin API key, requiere atribución, uso no comercial).
- Base de datos, login y almacenamiento: Supabase (Postgres y Supabase Auth). Verificar los límites actuales del plan gratuito.

**Propuesto (confirmar con el autor antes de implementar):**

- Funciones de backend para llamar a la IA: Supabase Edge Functions (elegido, ver `docs/decisions/0004-ai-label-reading.md`). Claves como secretos de Supabase.
- Hosting del frontend: Cloudflare Pages (elegido, ver `docs/decisions/0002-hosting-cloudflare-pages.md`).

## Estructura del repositorio

El proyecto vive en el Escritorio del autor: `Escritorio/Programacion/AppPerfumeria/`, que es la raíz del repositorio (donde se ejecuta Claude Code). No agregar archivos sueltos en la raíz si pueden ir en una carpeta o en `package.json`. Crear el proyecto de Vite dentro de ella, sin crear una carpeta nueva. El nombre del paquete en `package.json` va en minúsculas (`fragapp`), aunque la carpeta se llame `AppPerfumeria`.

```
AppPerfumeria/
├─ CLAUDE.md
├─ README.md
├─ LICENSE                 (decidir con el autor antes del primer push público)
├─ .gitignore  .env.example  .editorconfig  .nvmrc
├─ .github/workflows/ci.yml
├─ docs/wireframes/         (wireframes)
├─ docs/decisions/         (una nota corta por decisión importante)
├─ supabase/migrations/    (migraciones SQL de Supabase)
└─ src/
   ├─ components/  pages/  styles/tokens.css
   ├─ lib/                 (lógica pura, sin React: recomendación, layering, normalización)
   ├─ services/            (ai/, weather/, acceso a la base de datos)
   └─ i18n/es.ts           (textos de la interfaz)
```

- Paso 1: lint, formato, CI, README, `.env.example` y tokens. Paso 2: migraciones y RLS. Las pruebas E2E quedan para más adelante.

## Arquitectura

- **Separar la lógica de la interfaz.** Reglas de negocio y llamadas a servicios van en `src/lib/` y `src/services/`, nunca dentro de los componentes. Así se reutilizan al pasar a app móvil.
- **Proveedores intercambiables:** IA y clima encapsulados detrás de interfaces en `src/services/ai/` y `src/services/weather/`.
- **Mobile-first:** ancho máximo ~430 px centrado en escritorio, botones táctiles de al menos 44 px.
- **Pensar siempre como app de celular:** la web es solo para probar. Las dimensiones importan: cada pantalla se revisa a 320, 375 y 430 px de ancho, sin desbordes y respetando zonas seguras (muesca y barra de gestos).
- **Al empezar una sesión,** leé `docs/status.md` (estado actual y pendientes) y actualizalo al cerrar cada paso.
- **Cámara en web:** `<input type="file" accept="image/*" capture="environment">`.
- **Claves:** `.env` en `.gitignore` y un `.env.example` con solo los nombres de las variables. Solo la URL y la clave pública (publishable) de Supabase pueden ir en el frontend (variables `VITE_*`), protegidas por RLS. La `service_role` de Supabase, la clave de Gemini y cualquier otro secreto viven solo en el backend, nunca en el frontend ni en el repositorio.

## Buenas prácticas

- **Nombres:** archivos y carpetas en inglés, sin espacios, tildes ni ñ. Componentes en `PascalCase`, funciones en `camelCase`, carpetas en `kebab-case`.
- **TypeScript estricto**, sin `any` salvo justificación. Todo dato externo (respuestas de la IA, formularios, APIs) se valida con zod.
- **Textos de la interfaz** en `src/i18n/es.ts`, no escritos dentro de los componentes.
- **Git:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`). Todo cambio se sube primero a `dev`, se prueba localmente y recién después pasa a `main` (lo que ven todos). `main` siempre desplegable.
- **Nunca abrir un PR ni mergear a ninguna rama sin consentimiento explícito del autor.**
- **Cada PR describe qué se hizo en cada parte del código** (por archivo o módulo), en español y sin jerga innecesaria.
- **Comentarios:** el código importante lleva comentarios en español que expliquen qué hace y por qué, para que lo entienda quien lo abra. Sin claves, contraseñas ni datos sensibles.
- **Calidad:** ESLint y Prettier. Scripts `lint`, `typecheck`, `test` y `build`, que corre también un workflow de GitHub Actions en cada pull request.
- **Base de datos:** cambios solo con migraciones SQL versionadas en el repo, nunca a mano desde el panel. Row Level Security activado en todas las tablas, con políticas por usuario.
- **Seguridad:** validar siempre en el backend, limitar tipo y tamaño de las imágenes, comprimir las fotos en el cliente antes de subirlas y activar `npm audit` o Dependabot.
- **Accesibilidad:** HTML semántico, contraste suficiente, foco visible y `alt` en las imágenes.
- **Licencias:** preferir dependencias MIT, Apache-2.0 o BSD. Preguntar antes de agregar una GPL o AGPL.
- **Decisiones:** una nota corta con fecha y motivo en `docs/decisions/` por cada decisión importante. README siempre al día.
- **Tarea terminada** = build, lint y tests en verde, README y este archivo actualizados, y commit hecho.

## Autenticación

- **Supabase Auth** con dos métodos: email y contraseña, y "Continuar con Google". No usar Clerk ni guardar contraseñas propias.
- Pantallas con el diseño propio de la app: inicio de sesión, registro, recuperar y cambiar contraseña.
- Sesión con `supabase-js` (persistente, con renovación automática). Rutas protegidas: sin sesión se redirige al inicio de sesión.
- Google con `signInWithOAuth` y `redirectTo`. Las URLs de redirección (localhost y producción) deben estar en la lista permitida de Supabase.
- `perfiles` se crea con un trigger al registrarse un usuario: `perfiles.id` referencia a `auth.users(id)` con `on delete cascade`.
- Eliminar cuenta: función de backend con la clave de servicio, porque el cliente no puede borrar usuarios. Debe borrar también sus datos.
- El frontend usa solo la clave pública de Supabase. La clave `service_role` nunca va en el frontend ni en el repositorio.
- Los correos del servicio integrado de Supabase están limitados a 2 por hora y son solo para pruebas. En desarrollo, "Confirm email" puede ir desactivado. Antes de mostrar la app públicamente, configurar un SMTP propio con un proveedor gratuito y activarlo.
- Crear páginas de política de privacidad y términos, que pide la pantalla de consentimiento de Google.
- Para la futura app móvil con Google se necesitarán credenciales OAuth propias de Android e iOS.

## Flujo principal

**Modo normal:**

1. Foto → la IA lee marca, nombre y concentración de la etiqueta.
2. Se busca en la tabla `perfumes` (marca y nombre normalizados).
3. Si existe, el usuario confirma y se agrega a su colección.

**Modo "Buscar con IA"** (botón explícito, para perfumes poco conocidos o nacionales):

1. La IA analiza la foto (texto de la etiqueta, idioma, forma del frasco) y propone hasta 3 candidatos con marca, nombre y acordes.
2. Cada candidato tiene un botón **"Ver fotos de este perfume"** que abre Google Imágenes: `https://www.google.com/search?tbm=isch&q=` + `encodeURIComponent(marca + " " + nombre + " perfume")`
3. El usuario responde **"Sí, es este"** (se guarda) o **"No"** (se muestra el siguiente candidato).
4. Si ninguno sirve, **carga manual** con los datos ya leídos de la foto prellenados.

**Buscar por nombre** (sin foto): mientras se escribe se busca en el catálogo (gratis). Si no está, un botón pide candidatos a la IA solo con el texto; comparte el límite diario de búsquedas.

No mostrar ni guardar imágenes de terceros dentro de la app en el MVP (queda para la versión 2).

## Base de datos

Tablas y columnas en español, minúsculas, sin tildes. El código (variables y funciones) va en inglés.

- **`perfumes`** (catálogo compartido, crece con lo que cargan los usuarios): `id`, `marca`, `nombre`, `marca_normalizada`, `nombre_normalizado`, `concentracion` (incluye Body Splash), `publico`, `rechazado`, `familias` (lista), `acordes` (lista), `intensidad` (liviano, medio, pesado), `notas` (lista, opcional), `fuente`, `estado`, `creado_por`, `creado_en`, `actualizado_en`. Único por (`marca_normalizada`, `nombre_normalizado`, `concentracion`).
  - `fuente`: `verificado`, `estimado_ia`, `editado_por_usuario`.
  - `estado`: `sin_verificar`, `confirmado_por_usuario`, `verificado`.
- **`perfiles`**: `id` (igual al id del usuario del login), `nombre`, `foto` (miniatura), `ciudad`, `latitud`, `longitud`.
- **`coleccion`**: `id`, `usuario_id`, `perfume_id`, `foto` (miniatura de 320 px en Storage, bucket `fotos`; se guarda la ruta), `nota_personal`, `es_dupe`, `no_original`, `dupe_de`, `duracion`, `proyeccion`, `agregado_en`. Único por (`usuario_id`, `perfume_id`).
- **`deseados`** (Wishlist): como `coleccion`, sin `foto`.
- **`usos`** (Diario): `usuario_id`, `perfume_id`, `encima_id` (solo en combinaciones), `fecha` local. Único por los cuatro.
- **`busquedas_ia`**: `usuario_id`, `fecha`, `cantidad`. Límite inicial: 3 búsquedas con IA por usuario por día.

Normalizar siempre (minúsculas, sin tildes, espacios recortados) antes de buscar o guardar. Más adelante se podrá agregar una tabla `recomendaciones`.

## Reglas de negocio

**Uso de la IA (cuota gratuita limitada):**

- La IA lee etiquetas y redacta explicaciones. **La recomendación y el layering salen de reglas propias**, no de la IA.
- Pedirle salida en JSON con estructura fija y validarla antes de usarla.
- Cachear: un perfume ya identificado no se vuelve a consultar. Cachear el clima por ciudad y hora.
- Si la IA falla o se agota la cuota, la app sigue funcionando con carga manual.
- Los datos estimados por la IA se guardan con `fuente = estimado_ia` y `estado = sin_verificar`.

**Recomendación diaria (valores iniciales, ajustables):**

- Entradas: temperatura, lluvia, momento del día y ocasión (diario, trabajo, salida, cita, deporte). Reglas y pruebas en `src/lib/recommendation.ts`.
- Calor: intensidad liviana, familias cítricas, acuáticas y frescas.
- Frío: intensidad media o pesada, familias ámbar, amaderadas y gourmand.
- Noche o cita: subir la intensidad.
- Lo usado en los 3 días anteriores baja en el orden, para variar.

- Las opiniones y correcciones de cada persona ajustan el orden (ver `docs/decisions/0012-feedback-and-notifications.md`). Las reglas viven en `supabase/functions/_shared/recommend.ts`: las usan la app y `notify`.

**Layering:**

- Trabajar con familias, acordes e intensidad, no con la pirámide completa de notas.
- Base más pesada abajo y perfume liviano arriba, nunca al revés. Mejor si comparten al menos un acorde.
- Evitar combinar dos perfumes pesados y dulces. Máximo 2 perfumes por combinación.
- Atomizaciones según intensidad, familia, concentración, clima, ocasión y presencia elegida: `src/lib/sprays.ts` (siempre impar para que una vaya a la nuca; de 5 a 9, y 11 con "Intenso"; pedido del autor). En layering van el promedio más 3 (tope 12, la base siempre impar), la base alrededor del 60 %, y los dos pasan por el pecho. Las zonas van de a pares; si el total es impar, la que sobra va a la nuca (`sprayZones`).
- Pantalla "Dónde atomizar": silueta 3D propia en canvas, sin librerías (`src/lib/body3d.ts`).

## Diseño

Wireframes en `docs/wireframes/`, generados con IA (guía visual, no pixel-perfect): `01-coleccion.jpeg` (Mi colección), `02-es-este.jpeg` (¿Es este tu perfume?), `03-hoy.jpeg` (Hoy) y `04-agregar.jpeg` (Agregar perfume).

**Sistema de diseño (valores iniciales; ajustar mirando los wireframes):**

- Solo modo oscuro. Colores: fondo `#0E0A14`, tarjetas `#1A1325`, superficie elevada y bordes suaves `#2A1F3D`, violeta `#6D3FC0` y `#8B5CF6` (suave), dorado `#C9A24B` (acentos, botón principal, ítem activo) y `#E6C77A` (claro), texto `#F5F0E8` y secundario `#A89FB5`.
- **Tokens** solo en `src/styles/tokens.css`, definidos antes de crear la primera pantalla. Nunca hardcodear hex ni tamaños sueltos en los componentes.
  - Colores: `--bg-primary`, `--bg-card`, `--bg-elevated`, `--border-soft`, `--accent-purple`, `--accent-purple-soft`, `--accent-gold`, `--accent-gold-light`, `--text-primary`, `--text-secondary`.
  - Tipografías `--font-title` y `--font-body`, tamaños de texto `--fs-*`, espaciados `--space-*` y radios `--radius-*`.
- Tipografías (Google Fonts, sin cursivas): **Plus Jakarta Sans** para títulos e **Inter** para textos y botones. No usar serif (pedido del autor). El rediseño "brillo" sigue mockups suyos de diciembre de 2026.
- Títulos de pantalla centrados. Favicon (`public/favicon.png`) y logo (`src/assets/logo.webp`) salen de las referencias del autor.
- Tarjetas con radio de 16 a 20 px, botones totalmente redondeados, líneas doradas de 1 px, iconos de línea de un solo set (por ejemplo Lucide).
- Un único margen lateral y una única barra de navegación inferior (píldora flotante de vidrio, con la sección activa marcada) en todas las pantallas: Colección, Hoy, botón central dorado "+", Diario y Perfil. El "+" abre en abanico: Agregar, Wishlist y Combinar (`/combinar`). Entre las cuatro pantallas principales se cambia deslizando el dedo. Los wireframes son inconsistentes entre sí en márgenes e iconos: unificarlos.
- Si un mockup nuevo adjuntado en el chat difiere de `docs/wireframes/`, priorizar el nuevo, manteniendo la barra unificada y el ancho mobile-first.

**Decisiones sobre los wireframes:**

- No hay imágenes de catálogo de los perfumes (son de terceros). Mostrar la foto del usuario o un frasco ilustrado propio (`BottleArt.tsx`), con color según la familia; en Perfil se puede elegir ver siempre el dibujo.
- "Sacar foto" abre una cámara propia con guía del frasco (`CameraButton.tsx`). En "Editar foto" se puede quitar el fondo en el teléfono (`services/cutout.ts`, ver `docs/decisions/0007-background-removal.md`).
- Bienvenida animada al abrir (`Welcome.tsx`): la primera vez presenta la app y espera "Comenzar"; después dura 2 segundos y se puede saltar. "Quitar fondo" también se ofrece al agregar un perfume.
- La barra de intensidad tiene 3 segmentos (liviano, medio, pesado), igual que los datos.
- La tarjeta "Combinación sugerida" de Hoy aparece solo si hay otro perfume de intensidad distinta.
- En Hoy: la etiqueta "Recomendación de hoy" va arriba de la tarjeta, hay un botón "Otra sugerencia" y el acceso al perfil es solo el de la barra inferior. Todo lo del perfume va en una tarjeta (intensidad Suave/Normal/Intenso y zonas); la combinación viene plegada.
- Textos en español con voseo ("Sacá una foto", "¿No lo encontrás?"), nunca de usted.
- El diseño de "¿Es este tu perfume?" se reutiliza en el modo normal cuando hay un único candidato en la base.

**Pantallas y estados sin wireframe** (mismo sistema de diseño): inicio de sesión y registro, carga manual, perfil (ciudad para el clima), detalle de un perfume (ver, editar, eliminar), analizando foto, error, sin candidatos, límite diario de IA alcanzado y colección vacía.

**Administrador y demo** (ver `docs/decisions/0009-admin-and-demo.md`): `/admin` solo para quien figure en `administradores`; "Probar sin cuenta" usa datos de ejemplo en el dispositivo y solo aparece en `/login?demo` (enlace del portfolio). Una función nueva que lea o guarde datos debe andar también en la demo (`src/lib/demo.ts`).

**Catálogo y reportes** (ver `docs/decisions/0014-catalog-approval-and-reports.md`): un perfume cargado por una persona no es público hasta que el administrador lo aprueba; "Reportar un error" está en Perfil.

**Carga manual y dibujos** (ver `docs/decisions/0015-manual-entry-and-bottles.md`): "Completar con IA" tiene su límite (15 por día); las formas y colores de frasco están en `_shared/lists.ts`.

**Avisos** (ver `docs/decisions/0010-notifications.md`): campanita (`/avisos`) con suspensiones, apelaciones, perfumes aprobados y versión nueva; notificación diaria opcional al celular (función `notify`, se publica con `npx supabase functions deploy notify --use-api --no-verify-jwt`).

## Alcance del MVP

**Entra:** registro e inicio de sesión, colección (carga manual y por foto), modo "Buscar con IA" con botón a Google Imágenes, ubicación y clima, recomendación diaria por reglas, combinaciones, Wishlist y Diario.

**Queda para después:** foto del candidato dentro de la app, verificación entre varios usuarios, historial y favoritos, versión móvil.

## Orden de desarrollo

- [x] 1. Proyecto base desplegado, con README inicial.
- [x] 2. Base de datos y autenticación (Google, email y contraseña, rutas protegidas y RLS). "Eliminar cuenta" en `supabase/functions/delete-account`.
- [x] 3. Carga manual de perfumes a la colección.
- [x] 4. Foto → lectura de etiqueta con IA.
- [x] 5. Búsqueda en la base y confirmación del usuario.
- [x] 6. Modo "Buscar con IA" con candidatos y botón a Google Imágenes.
- [x] 7. Clima con Open-Meteo.
- [x] 8. Recomendación diaria por reglas.
- [x] 9. Layering (reglas en `src/lib/layering.ts`).
- [x] 10. Pulido, README con capturas y demo en video corto.

## Cómo trabajar en este repositorio

- Antes de una tarea grande, **proponé un plan** y esperá confirmación. Tareas chicas, un commit por tarea.
- Preguntá antes de agregar dependencias nuevas o cambiar el stack.
- No leas, modifiques ni muestres el contenido de `.env`.
- Escribí o actualizá pruebas para la lógica de `src/lib/`.
- Marcá en este archivo los pasos completados y registrá las decisiones nuevas.
- **Ahorro de contexto:** explorá el repositorio directamente mientras sea chico. Delegá la lectura a subagentes con modelo `haiku` (trayendo solo un resumen) únicamente en exploraciones grandes o cuando el contexto se esté llenando. No leas carpetas completas ni archivos generados (`node_modules`, `dist`, lockfiles) salvo que sea necesario.
- **Verificación:** antes de dar por terminada una edición, ejecutá `npm run build` (o `tsc --noEmit`) y, cuando existan, los tests y el lint. Corregí los errores sin esperar a que el usuario lo pida e informá el resultado.
- **Mantener este archivo bajo ~200 líneas.** Si crece, mové detalles (base de datos, diseño) a `docs/` y mencionalos entre comillas invertidas, sin `@` (que los importa y los carga igual en el contexto).
- Si cometés un error que el usuario te corrige, proponé agregar a este archivo una línea corta para no repetirlo.

## Comandos

Requiere Node 24.

- `npm install`: instalar dependencias.
- `npm run dev`: servidor de desarrollo. En `/dev/phone.html`, la app dentro de un iPhone 13.
- `npm run build`: chequeo de tipos y build.
- `npm test`: tests (Vitest).
- `npm run test:e2e`: pruebas de punta a punta en modo demo (Playwright, usa Edge o Chrome).
- `npm run backup`: copia de la base en `backups/` (ignorada por Git).
- `npm run lint`: ESLint.
- `npm run typecheck`: TypeScript sin generar archivos.
- `npm run format` / `npm run format:check`: Prettier.
- `npm run preview`: ver el build.
- `npx supabase db push --remote`: aplicar migraciones nuevas al proyecto de Supabase.
- `npx supabase functions deploy read-label --use-api`: publicar la función de IA.
- `npx supabase functions deploy delete-account --use-api`: publicar la de eliminar cuenta.
