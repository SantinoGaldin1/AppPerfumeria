# FragApp

App web mobile-first para tu colección de perfumes: identifica cada frasco a partir de una
foto y recomienda cuál usar según el clima y la ocasión. En desarrollo.

**Demo:** https://fragapp.pages.dev

## Uso

Requiere Node 24.

```bash
npm install
npm run dev
```

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Chequeo de tipos y build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sin generar archivos |
| `npm test` | Tests con Vitest |
| `npm run format` | Formatea con Prettier |

## Estructura

- `src/styles/tokens.css`: colores, tipografías y espaciados. Único lugar con valores sueltos.
- `src/i18n/es.ts`: textos de la interfaz.
- `docs/decisions/`: una nota corta por decisión importante.

## Ramas

- `dev`: acá llegan primero los cambios. Se prueban localmente con `npm run dev`.
- `main`: versión publicada.

## Deploy (Cloudflare Pages)

Configuración del proyecto conectado a este repositorio:

| Campo | Valor |
| --- | --- |
| Rama de producción | `main` |
| Comando de build | `npm run build` |
| Carpeta de salida | `dist` |

## Supabase

1. Copiá `.env.example` como `.env.local` y completá la URL y la clave publishable.
2. Aplicá las migraciones de `supabase/migrations/`:

```bash
npx supabase login
npx supabase link --project-ref <id-del-proyecto>
npx supabase db push --remote
```

3. En el panel, **Authentication → URL Configuration**: Site URL con la dirección publicada
   y `http://localhost:5173/**` en las URLs de redirección.
4. En Cloudflare Pages, cargá las mismas dos variables `VITE_*`.
