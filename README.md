<div align="center">

<picture><img src="src/assets/logo.webp" width="300" alt="FragApp"></picture>

### ¿Qué perfume me pongo hoy?

Sacale una foto a tus frascos y FragApp arma tu colección, elige cuál usar según el clima y
la ocasión, y te enseña a combinarlos.

[![CI](https://github.com/SantinoGaldin1/AppPerfumeria/actions/workflows/ci.yml/badge.svg)](https://github.com/SantinoGaldin1/AppPerfumeria/actions/workflows/ci.yml)
<picture><img src="https://img.shields.io/badge/React_19-20232a?logo=react" alt="React"></picture>
<picture><img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="TypeScript"></picture>
<picture><img src="https://img.shields.io/badge/Supabase-1c1c1c?logo=supabase" alt="Supabase"></picture>
<picture><img src="https://img.shields.io/badge/PWA-instalable-6d3fc0" alt="PWA"></picture>

## [▶ Probar la demo](https://fragapp.pages.dev/login?demo) · [📱 Descargar para Android](https://github.com/SantinoGaldin1/AppPerfumeria/releases/latest/download/FragApp.apk)

En ese enlace, tocá **"Probar sin cuenta"**: no hace falta registrarse y los datos no salen de tu
equipo. La app instalada no ofrece la demo.

</div>

<div align="center">

|                                          Bienvenida                                           |                                                Tu colección                                                |                                               Recomendación del día                                                |                                            Combinar                                            |
| :-------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------: |
|     <img src="docs/screenshots/bienvenida.jpg" width="200" alt="Pantalla de bienvenida">      | <img src="docs/screenshots/coleccion.jpg" width="200" alt="Colección de perfumes con filtros por familia"> |             <img src="docs/screenshots/hoy.jpg" width="200" alt="Perfume recomendado según el clima">              | <img src="docs/screenshots/combinar.jpg" width="200" alt="Resultado de combinar dos perfumes"> |
|                                      **Dónde atomizar**                                       |                                                 **Diario**                                                 |                                                   **Mi frasco**                                                    |                                           **Perfil**                                           |
| <img src="docs/screenshots/atomizar.jpg" width="200" alt="Silueta 3D con las zonas marcadas"> |        <img src="docs/screenshots/diario.jpg" width="200" alt="Calendario con los perfumes usados">        | <img src="docs/screenshots/mi-frasco.jpg" width="200" alt="Original o dupe, duración y proyección de cada frasco"> |       <img src="docs/screenshots/perfil.jpg" width="200" alt="Perfil con estadísticas">        |

</div>

## Videos

<div align="center">

|                                                                                       Cómo usar la app                                                                                        |                                                                                                  Instalarla en iPhone                                                                                                   |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <a href="https://github.com/SantinoGaldin1/AppPerfumeria/releases/latest/download/FragApp-como-usar.mp4"><img src="docs/videos/como-usar.jpg" width="220" alt="Video: cómo usar FragApp"></a> | <a href="https://github.com/SantinoGaldin1/AppPerfumeria/releases/latest/download/FragApp-instalar-iphone.mp4"><img src="docs/videos/instalar-iphone.jpg" width="220" alt="Video: cómo instalar FragApp en iPhone"></a> |
|                                                                                      Menos de un minuto                                                                                       |                                                                                                       33 segundos                                                                                                       |

</div>

## El problema

Con varios perfumes en el estante se termina usando siempre el mismo, o uno pesado un día de
calor. Además, muchas apps de fragancias dejan afuera las marcas nacionales o poco conocidas.
FragApp ordena tu colección, incluidos esos perfumes, y elige por vos con un criterio que se
puede explicar.

## Qué hace

|                             |                                                                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 📷 **Carga con foto**       | La IA lee la etiqueta, de un frasco o de varios. Si no está en el catálogo, propone candidatos; y siempre se puede cargar a mano. |
| ☀️ **Recomendación diaria** | Para el día o la noche y según la ocasión, el clima y la lluvia, con cuántas veces atomizar.                                      |
| ✍️ **Carga manual**          | Completar con IA, sugerencias del catálogo, acordes para tocar y 24 formas de frasco para elegir.                                 |
| 🧴 **Mi frasco**            | Original, dupe o no original, duración y proyección de tu frasco; ajusta la dosis y avisa si hay que retocar.                                  |
| 🔎 **Buscar y filtrar**     | Por marca, nombre, familia, estación e intensidad.                                                                                |
| 👍 **Aprende de vos**       | "Me gustó" o "No era para hoy", y podés corregir cómo es cada perfume para vos.                                                   |
| 🧪 **Combinar**             | Elegís dos perfumes y ves si van bien, por qué, cuál va abajo y cuánto esperar.                                                   |
| 🧍 **Dónde atomizar**       | Silueta 3D que se gira con el dedo, dibujada en canvas sin librerías.                                                             |
| 🗓️ **Diario y Wishlist**    | Calendario de uso y lista de los que querés comprar.                                                                              |
| ✂️ **Quitar fondo**         | Recorta la foto del frasco en el propio teléfono, sin subirla a ningún servicio de recorte.                                       |
| 🔔 **Avisos**               | Campanita y notificación diaria que dice qué perfume usar, con un botón "Lo usé".                                                 |
| ❓ **Preguntas frecuentes** | Con buscador, explica límites, privacidad y cómo usar cada parte.                                                                 |
| 🛠️ **Administración**       | Catálogo por aprobar y editar, usuarios, suspensiones, apelaciones, reportes y errores.                                                              |

## Cómo decide

La IA **solo lee etiquetas**. Las recomendaciones salen de reglas propias: son predecibles,
tienen pruebas automáticas y no gastan cuota.

| Situación                   | Qué prioriza                                                                  |
| --------------------------- | ----------------------------------------------------------------------------- |
| Calor (24 °C o más)         | Intensidad liviana; cítricos, acuáticos y frescos                             |
| Frío (15 °C o menos)        | Intensidad media o pesada; ámbar, amaderados y gourmand                       |
| Proyección de tu frasco     | Si proyecta poco suma una atomización; si proyecta mucho resta una            |
| Noche o cita                | Sube la intensidad                                                            |
| Usado en los últimos 3 días | Baja en el orden, para variar                                                 |
| Tus opiniones               | En una situación parecida, lo que gustó sube y lo que no, baja                |
| Al combinar                 | El más pesado de base; mejor si comparten acordes; nunca dos pesados y dulces |

El código está en [`src/lib/`](src/lib/), sin React.

## Arquitectura

```mermaid
flowchart LR
    U([Celular o PC]) --> F["React + Vite<br/>Cloudflare Pages"]
    F -->|sesión del usuario| A[Supabase Auth]
    F -->|Row Level Security| DB[(PostgreSQL)]
    F --> S[(Storage: fotos)]
    F --> E[Edge Functions]
    E -->|clave secreta| G[Gemini API]
    C["pg_cron"] --> E
    F --> W[Open-Meteo]
```

| Capa     | Herramientas                                                                  |
| -------- | ----------------------------------------------------------------------------- |
| Frontend | React 19, TypeScript estricto, Vite, React Router, Zod, CSS propio con tokens |
| Backend  | Supabase: PostgreSQL, Auth (email y Google), Storage y Edge Functions         |
| IA       | Gemini API (lectura de etiquetas) y MediaPipe (recorte en el dispositivo)     |
| Clima    | Open-Meteo                                                                    |
| Calidad  | Vitest, Playwright, ESLint, Prettier, GitHub Actions y Dependabot             |
| Hosting  | Cloudflare Pages, con despliegue automático desde `main`                      |

## Desafíos resueltos

- **Una clave de IA que no se puede exponer.** El navegador nunca la ve: llama a una Edge
  Function que valida la sesión, el tamaño de la imagen y el cupo diario de cada usuario, y
  revisa la respuesta del modelo antes de usarla.
- **Un catálogo compartido que escriben los usuarios.** Se normalizan marca y nombre para no
  duplicar, lo estimado por la IA queda marcado "sin verificar" y un administrador lo revisa.
- **Demo sin cuenta y sin ensuciar la base.** La misma app corre contra un servidor simulado
  en el dispositivo, que además sirve para las pruebas de punta a punta.
- **Que ande en celulares chicos.** Pantallas revisadas desde 320 px de ancho.
- **Todo con planes gratuitos.** Cada decisión, con su motivo, está en
  [`docs/decisions/`](docs/decisions/).

## Seguridad y calidad

- **Row Level Security** en las tablas: cada usuario accede solo a lo suyo. El frontend
  conoce únicamente la clave publicable.
- Content Security Policy y cabeceras de seguridad, CAPTCHA en las cuentas y límites de uso
  validados en el backend.
- Privacidad, términos y **eliminar la cuenta** con todos sus datos.
- Pruebas de la lógica (Vitest) y de punta a punta (Playwright) en cada pull request, junto
  con lint, formato, tipos, build y `npm audit`.

## Instalar en el celular

**Android:** [descargá la APK](https://github.com/SantinoGaldin1/AppPerfumeria/releases/latest/download/FragApp.apk),
abrila y permití "instalar apps desconocidas" cuando el teléfono lo pida.

Los cambios llegan solos a la app instalada: no hace falta bajar la APK otra vez.

**iPhone (o sin instalar la APK):** abrí [la app](https://fragapp.pages.dev) y elegí
**"Agregar a pantalla de inicio"**. Queda a pantalla completa, como una app.

## Ejecutarlo localmente

Requiere Node 24 y un proyecto de Supabase.

```bash
npm install
cp .env.example .env.local      # completar la URL y la clave publicable
npx supabase login
npx supabase link --project-ref <id-del-proyecto>
npx supabase db push --remote
npm run dev
```

En Supabase, **Authentication → URL Configuration**, agregar `http://localhost:5173/**`.

<details>
<summary>Funciones de backend (IA, eliminar cuenta y notificaciones)</summary>

```bash
npx supabase secrets set GEMINI_API_KEY=<tu-clave>   # de Google AI Studio
npx supabase functions deploy read-label --use-api
npx supabase functions deploy delete-account --use-api
npx supabase functions deploy notify --use-api --no-verify-jwt
```

Las notificaciones además necesitan claves VAPID y una tarea programada: ver
[`docs/decisions/0010-notifications.md`](docs/decisions/0010-notifications.md).

</details>

| Comando                              | Qué hace                                                                   |
| ------------------------------------ | -------------------------------------------------------------------------- |
| `npm run dev`                        | Servidor de desarrollo (`/dev/phone.html` la muestra dentro de un celular) |
| `npm test` / `npm run test:e2e`      | Pruebas unitarias / de punta a punta                                       |
| `npm run lint` / `npm run typecheck` | Calidad del código                                                         |
| `npm run build`                      | Build de producción                                                        |
| `npm run backup`                     | Copia de la base en `backups/`                                             |

```
src/        pantallas, componentes, reglas (lib/), servicios, estilos y textos
supabase/   migraciones SQL, Edge Functions y plantillas de correo
e2e/        pruebas de punta a punta
docs/       decisiones técnicas, capturas y wireframes
```

## Hoja de ruta

- [x] Cuentas, colección e identificación por foto
- [x] Clima, recomendación diaria y combinaciones
- [x] Notificaciones, administrador y modo demo
- [x] App para Android (APK)
- [x] Videos de uso e instalación

## Créditos

El catálogo inicial usa en parte la
[Scento Perfume Database](https://www.scento.com/perfume-database), con licencia
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), traducida y adaptada. Datos del
clima de [Open-Meteo](https://open-meteo.com/).

---

<div align="center">

Proyecto de portfolio de [SantinoGaldin1](https://github.com/SantinoGaldin1). Código público
para consulta; todos los derechos reservados.

</div>
