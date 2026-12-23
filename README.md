# FragApp — Qué perfume usar hoy

Aplicación web para que quien tiene varios perfumes sepa **cuál usar cada día**. Sacás una
foto de tus frascos, la app arma tu colección y te recomienda uno según el clima y la
ocasión.

**Demo:** https://fragapp.pages.dev · **Estado:** en desarrollo

## El problema que resuelve

Con varios perfumes en el estante, se termina usando siempre el mismo, o uno pesado un día
de calor. Y las apps de fragancias suelen ignorar las marcas nacionales o poco conocidas.
FragApp ordena tu colección, incluidos esos perfumes, y elige por vos con un criterio claro.

## Cómo va a funcionar

1. Creás tu cuenta y sacás una foto del perfume.
2. La IA lee la etiqueta (marca, nombre y concentración) y lo busca en el catálogo.
3. Confirmás que es ese y queda en **tu colección**.
4. Si no está, **Buscar con IA** propone hasta 3 candidatos, o lo cargás a mano.
5. Cada día la app cruza clima, momento del día y ocasión, y te **recomienda cuál usar**.
6. Sugiere **combinar dos perfumes** y guarda en tu **Wishlist** los que querés comprar.
7. Con "Lo uso hoy" queda en tu **Diario**, y la app evita repetirte el mismo.

La recomendación sale de **reglas propias**, no de la IA: es predecible, se puede testear y
no gasta cuota.

> Hoy funcionan la cuenta y la carga manual de perfumes. El resto está
> en la [hoja de ruta](#estado-y-hoja-de-ruta).

## Instalar en el celular

Abrí la web publicada y elegí **"Agregar a pantalla de inicio"** (en iPhone, desde
"Compartir"). Queda como una app, a pantalla completa.

## Datos

El catálogo inicial usa en parte la [Scento Perfume Database](https://www.scento.com/perfume-database),
con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), traducida y adaptada.
El resto de los perfumes se cargó a mano y crece con lo que suman los usuarios.

## Así se va a ver

| Colección | ¿Es este tu perfume? | Hoy | Agregar |
| :---: | :---: | :---: | :---: |
| <img src="docs/wireframes/01-coleccion.jpeg" width="180" alt="Wireframe de la colección de perfumes"> | <img src="docs/wireframes/02-es-este.jpeg" width="180" alt="Wireframe de confirmación de un perfume"> | <img src="docs/wireframes/03-hoy.jpeg" width="180" alt="Wireframe de la recomendación del día"> | <img src="docs/wireframes/04-agregar.jpeg" width="180" alt="Wireframe para agregar un perfume"> |

_Wireframes generados con IA como guía visual; todavía no son capturas de la app._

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
      └─► Edge Function ─► Gemini API  (lectura de la foto)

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
| Calidad | [Vitest](https://vitest.dev/), [ESLint](https://eslint.org/) y [Prettier](https://prettier.io/) |
| CI/CD | [GitHub Actions](https://github.com/features/actions), Dependabot y deploy automático |

## Estructura del repositorio

```
src/        Aplicación: pantallas, componentes, reglas, servicios, estilos y textos.
supabase/   Migraciones SQL: tablas, permisos y políticas.
docs/       Decisiones técnicas y wireframes.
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

Antes de subir cambios: `npm run lint`, `npm run format:check`, `npm test` y `npm run build`.

Los cambios llegan primero a `dev`; `main` es lo publicado, con las variables `VITE_*`
cargadas en Cloudflare Pages. El motivo de cada decisión está en
[`docs/decisions/`](docs/decisions/).

## Estado y hoja de ruta

- [x] Proyecto base, CI y deploy
- [x] Base de datos con Row Level Security
- [x] Registro, inicio de sesión y contraseña con email
- [x] Continuar con Google, privacidad y términos
- [ ] Eliminar cuenta
- [x] Carga manual de perfumes: agregar, ver, editar y quitar
- [ ] Identificación por foto y búsqueda con IA
- [ ] Clima y recomendación diaria
- [ ] Combinación de perfumes (layering)
- [ ] Versión móvil

---

Proyecto de portfolio de [SantinoGaldin1](https://github.com/SantinoGaldin1). Código público
para consulta; todos los derechos reservados.
