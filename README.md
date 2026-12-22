# Perfumería IA

App web mobile-first para tu colección de perfumes: identifica cada frasco a partir de una
foto y recomienda cuál usar según el clima y la ocasión. En desarrollo.

**Demo:** https://appperfumeria.santinonahuel-galdin.workers.dev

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

## Deploy (Cloudflare Workers)

La configuración está en `wrangler.jsonc`. En el panel de Cloudflare, con este repositorio
conectado:

| Campo | Valor |
| --- | --- |
| Rama de producción | `main` |
| Comando de build | `npm run build` |
| Comando de deploy | `npx wrangler deploy` |
