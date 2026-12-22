# saas-mobile-starter

Plantilla base para apps web mobile-first: React, TypeScript estricto y Vite, con
ESLint, Prettier, Vitest, CI en GitHub Actions y Dependabot.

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
