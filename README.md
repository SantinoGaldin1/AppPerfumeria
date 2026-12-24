# FragApp — Qué perfume usar hoy

Aplicación web para que quien tiene varios perfumes sepa **cuál usar cada día**. Sacás una
foto de tus frascos, la app arma tu colección y te recomienda uno según el clima y la
ocasión.

**Demo:** https://fragapp.pages.dev (botón **"Probar sin cuenta"**, no hace falta registrarse)

| Bienvenida | Colección | Hoy | Agregar varios | Diario |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/bienvenida.jpg" width="150" alt="Pantalla de bienvenida"> | <img src="docs/screenshots/coleccion.jpg" width="150" alt="Colección de perfumes"> | <img src="docs/screenshots/hoy.jpg" width="150" alt="Recomendación del día"> | <img src="docs/screenshots/agregar-varios.jpg" width="150" alt="Carga de varios perfumes"> | <img src="docs/screenshots/diario.jpg" width="150" alt="Diario de uso con calendario"> |

## El problema que resuelve

Con varios perfumes en el estante, se termina usando siempre el mismo, o uno pesado un día
de calor. Y las apps de fragancias suelen ignorar las marcas nacionales o poco conocidas.
FragApp ordena tu colección, incluidos esos perfumes, y elige por vos con un criterio claro.

## Qué hace

- **Cargar la colección** eligiendo del catálogo, con una foto de varios frascos o de a uno
  (la IA lee la etiqueta; si no está en el catálogo, propone candidatos).
- **Recomendar cada día** según clima, hora y ocasión, con cuántas veces atomizar y dónde
  (silueta 3D propia), y **combinar dos perfumes**.
- **Wishlist** y **Diario** con calendario; lo usado hace poco baja en el orden.
- **Quitar el fondo** de las fotos en el propio teléfono.
- **Avisos** y notificación diaria al celular.
- **Panel de administrador:** catálogo por revisar, usuarios, apelaciones y errores.
- **Modo demo** sin cuenta, con datos de ejemplo que no salen del dispositivo.

La recomendación sale de **reglas propias**, no de la IA: es predecible, se puede testear y
no gasta cuota.

## Instalar en el celular

Abrí la web publicada y elegí **"Agregar a pantalla de inicio"** (en iPhone, desde
"Compartir"). Queda como una app, a pantalla completa.

## Datos

El catálogo inicial usa en parte la [Scento Perfume Database](https://www.scento.com/perfume-database),
con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), traducida y adaptada.
El resto de los perfumes se cargó a mano y crece con lo que suman los usuarios.

## Arquitectura

```
Usuario (celular o PC)
      │
      ▼
Frontend  ── React en Cloudflare Pages
      │  HTTPS (sesión del usuario)
      ▼
Supabase
      ├─► Auth        (cuentas y sesiones)
      ├─► PostgreSQL  (perfiles, catálogo y colecciones, con RLS)
      ├─► Storage     (fotos de la colección)
      └─► Edge Functions ─► Gemini API  (lectura de fotos) y notificaciones

Clima: Open-Meteo
```

- **Seguridad:** el frontend solo conoce la clave publicable. Las políticas **Row Level
  Security** hacen que cada usuario acceda únicamente a lo suyo; las claves secretas viven
  solo en el backend.
- **Interfaz separada de la lógica:** reglas en `src/lib/` y servicios en `src/services/`,
  para reutilizarlos en la futura app móvil.
- **Todo gratuito:** solo herramientas con plan gratuito.

## Tecnologías

| Capa | Herramienta |
| --- | --- |
| Frontend | [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vite.dev/), [React Router](https://reactrouter.com/) y [Zod](https://zod.dev/) |
| Base de datos y login | [PostgreSQL](https://www.postgresql.org/) y Auth en [Supabase](https://supabase.com/) |
| Hosting | [Cloudflare Pages](https://pages.cloudflare.com/) |
| IA | [Gemini API](https://ai.google.dev/), desde Supabase Edge Functions |
| Clima | [Open-Meteo](https://open-meteo.com/) |
| Calidad | [Vitest](https://vitest.dev/), [Playwright](https://playwright.dev/), [ESLint](https://eslint.org/) y [Prettier](https://prettier.io/) |
| CI/CD | [GitHub Actions](https://github.com/features/actions), Dependabot y deploy automático |

## Estructura del repositorio

```
src/        Aplicación: pantallas, componentes, reglas, servicios, estilos y textos.
supabase/   Migraciones SQL: tablas, permisos y políticas.
docs/       Decisiones técnicas, capturas y wireframes.
e2e/        Pruebas de punta a punta.
scripts/    Copia de seguridad y claves de notificaciones.
public/     Archivos estáticos (ícono).
.github/    Workflow de CI y configuración de Dependabot.
```

## Cómo ejecutarlo

Requiere Node 24 y un proyecto de Supabase.

1. `npm install`
2. Copiá `.env.example` como `.env.local` y completá la URL y la clave publicable.
3. Aplicá la base de datos:

   ```bash
   npx supabase login
   npx supabase link --project-ref <id-del-proyecto>
   npx supabase db push --remote
   ```

4. En Supabase, **Authentication → URL Configuration**, agregá `http://localhost:5173/**`
   a las URLs de redirección.
5. Para la lectura de fotos, cargá una clave de
   [Google AI Studio](https://aistudio.google.com/apikey) como secreto y publicá la función:

   ```bash
   npx supabase secrets set GEMINI_API_KEY=<tu-clave>
   npx supabase functions deploy read-label --use-api
   ```

6. `npm run dev`

Antes de subir cambios: `npm run lint`, `npm run format:check`, `npm test`, `npm run build` y
`npm run test:e2e` (usa el Edge o Chrome instalado). `npm run backup` guarda una copia de la
base en `backups/`.

Los cambios llegan primero a `dev`; `main` es lo publicado, con las variables `VITE_*`
cargadas en Cloudflare Pages. El motivo de cada decisión está en
[`docs/decisions/`](docs/decisions/).

## Estado y hoja de ruta

- [x] Cuentas (email y Google), privacidad y eliminar cuenta
- [x] Colección, identificación por foto y búsqueda con IA
- [x] Clima, recomendación diaria y combinaciones
- [x] Notificaciones, administrador y modo demo
- [ ] App para Android (APK)
- [ ] Video de la demo

---

Proyecto de portfolio de [SantinoGaldin1](https://github.com/SantinoGaldin1). Código público
para consulta; todos los derechos reservados.
