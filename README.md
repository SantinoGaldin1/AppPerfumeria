# FragApp

**Tu colección de perfumes, con una recomendación para cada día.**

FragApp es una aplicación web pensada primero para el celular. La idea: sacás una foto de
tus perfumes, la inteligencia artificial los identifica y la app te sugiere cuál usar según
el clima y la ocasión.

**Demo:** https://fragapp.pages.dev

> Proyecto en desarrollo. Abajo está el detalle de qué funciona hoy y qué falta.

## A qué apunta

- **A quién:** personas con varios perfumes que no saben cuál elegir cada día, incluidas
  las que usan marcas nacionales o poco conocidas.
- **Qué resuelve:** ordena la colección y recomienda con criterio (temperatura, lluvia,
  momento del día y ocasión).
- **Decisión de diseño:** la IA solo lee etiquetas y redacta explicaciones. La
  recomendación sale de **reglas propias**: es predecible, se puede testear y no gasta cuota.
- **Restricción:** funciona entera con planes gratuitos.

## Estado

| Funcionalidad | Estado |
| --- | --- |
| Proyecto base, CI y deploy | ✅ Listo |
| Base de datos con Row Level Security | ✅ Listo |
| Registro, inicio de sesión y cambio de contraseña con email | ✅ Listo |
| Continuar con Google, privacidad, términos y eliminar cuenta | ⏳ En curso |
| Carga manual de perfumes a la colección | 🔜 Planeado |
| Identificación por foto con IA | 🔜 Planeado |
| Búsqueda con IA para perfumes poco conocidos | 🔜 Planeado |
| Clima y recomendación diaria | 🔜 Planeado |
| Combinación de perfumes (layering) | 🔜 Planeado |
| Versión móvil | 🔜 Planeado |

## Diseño previsto

Wireframes generados con IA, usados como guía visual. Todavía no son capturas de la app.

| Colección | ¿Es este tu perfume? | Hoy | Agregar |
| --- | --- | --- | --- |
| <img src="docs/wireframes/01-coleccion.jpeg" width="180" alt="Wireframe de la colección de perfumes"> | <img src="docs/wireframes/02-es-este.jpeg" width="180" alt="Wireframe de confirmación de un perfume"> | <img src="docs/wireframes/03-hoy.jpeg" width="180" alt="Wireframe de la recomendación del día"> | <img src="docs/wireframes/04-agregar.jpeg" width="180" alt="Wireframe para agregar un perfume"> |

## Tecnologías

| Área | Herramienta |
| --- | --- |
| Interfaz | React 19, TypeScript estricto, React Router, CSS con variables |
| Build | Vite |
| Validación | Zod |
| Base de datos y autenticación | Supabase (PostgreSQL, Auth, Row Level Security) |
| Calidad | ESLint, Prettier, Vitest, GitHub Actions, Dependabot |
| Hosting | Cloudflare Pages |
| IA (planeado) | Gemini API, llamada solo desde el backend (Supabase Edge Functions) |
| Clima (planeado) | [Open-Meteo](https://open-meteo.com/) |

## Arquitectura y seguridad

- La interfaz está separada de las reglas (`src/lib/`) y de los servicios externos
  (`src/services/`), para reutilizarlos en la versión móvil.
- El frontend solo conoce la URL y la clave publicable de Supabase. Lo que protege los
  datos son las políticas **RLS**: cada usuario accede únicamente a lo suyo.
- Las claves secretas viven solo en el backend, nunca en el repositorio.
- Cambios en la base únicamente con migraciones SQL versionadas.

## Estructura

```
├─ src/
│  ├─ pages/         Pantallas
│  ├─ components/    Piezas reutilizables
│  ├─ lib/           Reglas puras, con sus tests
│  ├─ services/      Conexión con Supabase
│  ├─ styles/        Sistema de diseño (tokens.css)
│  └─ i18n/          Textos de la interfaz
├─ supabase/         Migraciones SQL
└─ docs/             Decisiones técnicas y wireframes
```

## Cómo ejecutarlo

Requiere Node 24 y un proyecto de Supabase.

1. Instalá las dependencias con `npm install`.
2. Copiá `.env.example` como `.env.local` y completá la URL y la clave publicable.
3. Aplicá la base de datos:

   ```bash
   npx supabase login
   npx supabase link --project-ref <id-del-proyecto>
   npx supabase db push --remote
   ```

4. En Supabase, **Authentication → URL Configuration**: agregá `http://localhost:5173/**`
   y tu dirección publicada a las URLs de redirección.
5. Levantá la app con `npm run dev`.

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Chequeo de tipos y build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Chequeo de tipos |
| `npm test` | Tests con Vitest |
| `npm run format` | Formatea con Prettier |

## Flujo de trabajo y deploy

- `dev`: reciben primero los cambios, que se prueban localmente.
- `main`: versión publicada. Cloudflare Pages la compila sola (`npm run build`, carpeta
  `dist`) con las variables `VITE_*` cargadas en el panel.

Las decisiones técnicas, con su motivo, están en [`docs/decisions/`](docs/decisions/).

## Autor y derechos

Proyecto de portfolio de [SantinoGaldin1](https://github.com/SantinoGaldin1).
El código es público para consulta; todos los derechos reservados.
