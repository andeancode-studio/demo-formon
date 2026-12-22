# Arquitectura — Demo Formón

> Cómo está construido el sitio y por qué. Si cambias algo de aquí, registra la decisión en `DECISIONES.md`.
> Versión 1.7 · 19-dic-2026 (B7: `src/agency/` y la integración con AndeanCode, D-76 y D-77)

## 1. Vista general

Formón es un **sitio estático**: no tiene servidor, ni API, ni base de datos. Todo el HTML se genera **al construir** el proyecto y Cloudflare lo entrega desde su red.

```
  REPOSITORIO                          CONSTRUCCIÓN (pnpm build)              PUBLICACIÓN
  ─────────────                        ───────────────────────────           ─────────────
  src/content/muebles/*.json  ──┐      Astro lee y valida el catálogo (Zod)   Cloudflare Workers
  src/pages/*.astro           ──┼────► arma el HTML de cada página      ───►  (archivos estáticos)
  src/assets/ (fotos)         ──┘      optimiza fotos (AVIF/WebP)                    │
                                        empaqueta las islas (Preact)                 ▼
                                        → carpeta dist/                       Celular del visitante
                                                                              (HTML + muy poco JS)
```

**Islas:** casi todo es HTML sin JavaScript. Solo cargan Preact las partes que **calculan en vivo** (D-41): el **plano de la ficha** (tamaños, puerta y "¿Me cabe?") y el **cotizador**. El filtro por madera, el precio por madera y la galería son HTML y CSS (`:has()`) con scripts pequeños sin Preact; el panel de la agencia es un **popover nativo** y la franja usa dos scripts mínimos (D-77).

## 2. Stack

| Capa | Tecnología | Versión | Para qué |
|---|---|---|---|
| Entorno | Node.js | 24.22.3 LTS | Ejecutar todo |
| Paquetes | pnpm | 11.29.0 (fijada en `packageManager`) | Dependencias reproducibles |
| Framework | Astro | 7.5.0 (D-25) | Páginas, colecciones de contenido, imágenes, fuentes |
| Islas | Preact (`@astrojs/preact`) | Preact 10.29.8 / integración 6.1.7 (la línea de la integración para Astro 7) | Plano de la ficha y cotizador (D-41) |
| Lenguaje | TypeScript | 6.0.3 (la línea que aceptan `@astrojs/check` y `typescript-eslint`), modo `strict` | Tipos |
| Estilos | Tailwind CSS (`@tailwindcss/vite`) | 4.3.5 | Diseño |
| Validación | Zod (incluido en Astro, `astro/zod`) | — | Esquema del catálogo. El pedido se valida con TypeScript a mano en `domain/quote.ts` (D-31) |
| Visor ampliable | PhotoSwipe | 5.4.4 (MIT; solo el núcleo, cargado al abrir el visor) | Zoom de las fotos de la ficha, los trabajos y la veta (D-79) |
| Imágenes provisionales | sharp (`devDependency`) | 0.35.6 (la misma que instala Astro) | El color promedio y la versión borrosa de cada imagen, calculados en el build (D-100) |
| Pruebas unitarias | Vitest | 5.1.2 | Dominio |
| Pruebas e2e | Playwright + `@axe-core/playwright` | 1.66.0 + 4.14.1 | Flujos y accesibilidad |
| Calidad | ESLint (+ `eslint-plugin-astro`, `jsx-a11y`, `typescript-eslint`), Prettier (+ `prettier-plugin-astro`, `prettier-plugin-tailwindcss`) | ESLint 10.16.0, `typescript-eslint` 8.75.0, Prettier 3.10.2 | Lint y formato |
| Auditoría | Lighthouse CI (`treosh/lighthouse-ci-action` v13, Lighthouse 13), lychee | — | Rendimiento/SEO/a11y y enlaces rotos en CI |
| Hosting | Cloudflare Workers (archivos estáticos) + Wrangler | Wrangler 4.173.1 | Publicación y vistas previas |
| Analítica | Cloudflare Web Analytics | — | Visitas sin cookies |

Versiones de `package.json` al 14-dic-2026 (después de Dependabot #12 y #13); las exactas de todo el árbol quedan en `pnpm-lock.yaml`. **No se agregan dependencias sin aprobación de Samuel** (ver `CLAUDE.md`).

## 3. Estructura de carpetas

```
demo-formon/
├── .github/
│   ├── workflows/ci.yml            # lint, tipos, pruebas, build, e2e, enlaces, Lighthouse
│   ├── pull_request_template.md
│   └── dependabot.yml
├── docs/                           # esta documentación
├── public/                         # favicon, íconos, site.webmanifest y _headers (encabezados de seguridad, D-85)
├── src/
│   ├── domain/                     # ① DOMINIO: tipos y reglas puras (sin Astro ni Preact)
│   │   ├── catalog.ts              #    Furniture, Category, Wood, Finish, Size, entregas (tipos + catálogos fijos)
│   │   ├── quote.ts                #    Quote (pedido) + validación
│   │   ├── quote-url.ts            #    la URL del cotizador: leerla y armar el enlace de la ficha
│   │   ├── custom-size.ts          #    el rango de "Otra medida" de cada mueble y el mueble que la cubre (D-49)
│   │   ├── custom-project.ts       #    el proyecto a medida: tipos, medidas, estilos, diseños y plazos (D-67)
│   │   ├── town-map.ts             #    el mapa del pueblo: proyección, puntos de referencia y escalas (D-65, D-71)
│   │   ├── whatsapp.ts             #    buildQuoteMessage(), buildWhatsAppUrl()
│   │   ├── money.ts                #    formatCop()
│   │   ├── robots.ts               #    el texto de robots.txt: quién entra y quién no (D-86)
│   │   ├── measure-plan.ts         #    geometría del plano de medidas (proyección de gabinete + cotas)
│   │   ├── space-fit.ts            #    "¿Me cabe?": holguras, estados y textos (RF-13)
│   │   ├── fit-plan.ts             #    geometría de la vista en planta de "¿Me cabe?"
│   │   ├── furniture-shape.ts      #    siluetas por tipo de mueble: piezas en cm (D-34)
│   │   └── *.test.ts               #    pruebas unitarias al lado del código
│   ├── content/
│   │   └── muebles/*.json          # ② DATOS: un archivo por mueble
│   ├── content.config.ts           #    esquema Zod de la colección
│   ├── data/
│   │   ├── catalog-repository.ts   # ③ ACCESO A DATOS: única capa que importa astro:content
│   │   └── credits.ts              #    los créditos y licencias de /creditos (D-91)
│   ├── agency/                     # ④ AGENCIA: lo que el cliente ve como AndeanCode (ver §8, D-76)
│   │   ├── config.ts               #    datos de la agencia, velocidad medida y tracking.endpoint (null)
│   │   ├── texts.ts                #    textos en "usted" y agencyCtaHref() (el mailto, en un solo lugar)
│   │   ├── privacy.ts              #    lo que guarda sessionStorage y la frase del aviso (lo leen el aviso y la prueba e2e)
│   │   ├── banner-state.ts         #    la clave de la X y el script del <head> que oculta la franja antes de pintar
│   │   ├── analytics.ts            #    isTrackingBlocked() (GPC y DNT) y la carga tardía del beacon de Cloudflare (D-87)
│   │   ├── Analytics.astro         #    el token (solo en el build de main) y el script que llama a loadBeaconLater()
│   │   ├── AndeanSymbol.astro      #    el símbolo, en línea
│   │   ├── DemoBanner.astro        #    la franja superior, con la X por sesión
│   │   ├── DemoPanel.astro         #    "Qué tiene este sitio" (popover nativo)
│   │   ├── AgencyCredit.astro      #    el crédito del pie
│   │   ├── QuoteDemoNote.astro     #    la nota del modo demo, que entra al cotizador como slot
│   │   └── PrivacyNotice.astro     #    el aviso de privacidad, con la guarda del envío de datos
│   ├── components/                 # ⑤ PRESENTACIÓN
│   │   ├── ui/                     #    Button, WoodSwatch, ExampleNote…
│   │   ├── plan/                   #    MeasurePlan.tsx, FitPlan.tsx: dibujan el plano (estáticos o dentro de una isla)
│   │   ├── layout/                 #    Header (con el menú del celular, D-69), Footer, WhatsAppFab, Seo, csp.ts (hashes de lo en línea, D-85)
│   │   ├── media/                  #    WorkGallery: galería editorial de trabajos (D-70)
│   │   ├── viewer/                 #    ImageViewer: el visor ampliable de la ficha, los trabajos y la veta (PhotoSwipe, D-79)
│   │   ├── quote/                  #    campos y pasos del cotizador (fields.tsx, ProjectSteps.tsx)
│   │   ├── catalog/                #    FurnitureCard, FurnitureGallery, WoodFilter…
│   │   └── islands/                #    PlanSheet.tsx, QuoteForm.tsx (Preact)
│   ├── layouts/BaseLayout.astro
│   ├── pages/                      # ⑥ PÁGINAS: solo componen; sin lógica de negocio
│   │   ├── index.astro
│   │   ├── catalogo/index.astro
│   │   ├── catalogo/[categoria]/index.astro
│   │   ├── catalogo/[categoria]/[mueble].astro
│   │   ├── cotizar.astro · a-medida.astro · taller.astro · privacidad.astro · creditos.astro · 404.astro
│   │   └── robots.txt.ts           #    robots.txt con la dirección del sitio (D-86)
│   ├── assets/                     # fotos que Astro optimiza
│   ├── data/el-retiro-map.json     # calles del centro de El Retiro (OpenStreetMap, ODbL; D-65)
│   └── styles/global.css           # Tailwind + variables de diseño
├── tests/
│   ├── e2e/                        # pruebas Playwright (*.spec.ts) + axe
│   └── unit/
│       ├── architecture.test.ts    # regla de capas: domain/ no importa Astro, Preact ni el navegador
│       └── privacy-guard.test.ts   # ningún envío de datos en src/ mientras el aviso diga que no hay (D-77)
├── astro.config.ts · wrangler.jsonc · tsconfig.json · eslint.config.js · .prettierrc · .prettierignore
├── vitest.config.ts · playwright.config.ts · lighthouserc.json
├── package.json · pnpm-lock.yaml · pnpm-workspace.yaml   # este último solo guarda configuración de pnpm 11
├── .nvmrc · .editorconfig · .gitattributes · .gitignore · .vscode/extensions.json
├── scripts/fetch-town-map.mjs      # se corre una vez: baja el mapa de OpenStreetMap (D-65)
└── README.md · CLAUDE.md · CREDITOS.md
```

## 4. Reglas de dependencia entre capas

```
pages ──► components ──► domain
  │            │
  └──► data ───┴──────► domain
  └──► agency ─────────► domain
```

1. **`domain/` no importa nada** de Astro, Preact, el navegador ni otras carpetas. Son funciones puras con pruebas. *(En una entrevista: "la lógica del negocio no depende del framework").*
2. **`data/` es la única capa que importa `astro:content`.** Las páginas piden datos con funciones como `getFurnitureByCategory()`. *Si mañana el catálogo viene de un CMS, solo cambia `data/`.*
3. **Las páginas solo componen**: llaman a `data/`, pasan props y arman la vista. Nada de cálculos ni de armar mensajes.
4. **Las islas reciben props serializables** (datos simples) y llaman a funciones de `domain/`. No leen archivos ni hacen `fetch`.
5. Los textos visibles van en español; los nombres de código, en inglés. **Las rutas son en español** (`/catalogo`, `/cotizar`).

## 5. Rutas y renderizado

| Ruta | Archivo | Cómo se genera | Isla |
|---|---|---|---|
| `/` | `index.astro` | Estática | — |
| `/catalogo` | `catalogo/index.astro` | Estática | — (filtro con CSS y un script pequeño, D-41) |
| `/catalogo/[categoria]` | `catalogo/[categoria]/index.astro` | `getStaticPaths()`: 4 páginas | — (ídem) |
| `/catalogo/[categoria]/[mueble]` | `…/[mueble].astro` | `getStaticPaths()`: 16 páginas | `PlanSheet` (`client:visible`) |
| `/cotizar` | `cotizar.astro` | Estática; lee `?mueble=`, `madera`, `tamano`, las medidas del espacio (D-45) y `?proyecto=` (D-67) en el navegador | `QuoteForm` (`client:load`) |
| `/a-medida`, `/taller`, `/privacidad`, `/404` | `.astro` | Estáticas | — (la galería, el menú y el mapa usan scripts pequeños, sin Preact; D-41) |

**Mejora progresiva:** sin JavaScript el filtro por madera y el precio por madera siguen funcionando (CSS), la galería se desliza y el plano muestra el primer tamaño con las medidas de todos en texto; "¿Me cabe?" y el cotizador necesitan JavaScript. El cotizador guarda el borrador en `sessionStorage` (solo en el navegador, envuelto en `try/catch`, se borra al enviar) y pone cada paso en el historial (`history.pushState`), para que el botón "atrás" vuelva al paso anterior (D-45). La ficha arma el enlace "Cotizar este mueble" con un script pequeño que lee la madera y el tamaño elegidos.

## 6. Imágenes, fuentes y SEO

- **Fotos:** en `src/assets/` y referenciadas desde el JSON con el helper `image()` del esquema, para que Astro las convierta a AVIF/WebP con tamaños adaptables. `alt` obligatorio en el esquema. Las fotos de portada se cargan con prioridad; las demás, en diferido.
- **Fuentes:** Archivo (variable, con eje de ancho) con la **Fonts API de Astro**, servida desde el mismo sitio (sin Google Fonts en tiempo de ejecución). Ver `DISENO.md` §4.
- **Plano de medidas:** `domain/measure-plan.ts` recibe ancho, fondo y alto y devuelve las aristas visibles de la caja y las tres cotas con sus líneas de referencia y etiquetas (función pura, con pruebas). Usa **proyección de gabinete**: el frente en verdadera forma (ancho y alto exactos) y el fondo a 30° y reducido a la mitad. Con la opción `fitTo` (la caja más grande del mueble) todos los tamaños comparten escala y la esquina frontal inferior izquierda queda fija, así el dibujo crece y se encoge al cambiar de tamaño. Con la opción `shape` (D-34), `furniture-shape.ts` arma la silueta del tipo de mueble con piezas (cajas en cm) y `measure-plan.ts` las proyecta en orden de atrás hacia adelante, para que las de delante tapen a las de atrás; la envolvente queda como referencia de las cotas. La función también calcula la escala gráfica y, si se pide, la puerta de referencia. Un solo componente Preact, `components/plan/MeasurePlan.tsx`, lo dibuja como SVG: Astro lo pinta como HTML estático donde no hay interacción, y la isla `PlanSheet` lo redibuja en vivo (D-41). `describeDimensions()` da el texto accesible. La composición del frente de los gabinetes (`front`) y el entrepaño bajo de las mesas (`lowerShelf`) llegan desde los datos (D-42).
- **"¿Me cabe?" (RF-13):** `domain/space-fit.ts` decide las holguras de cada mueble (`CONTENIDO.md` §10), lee y valida las medidas del espacio, calcula si cabe con holgura, justo o no cabe y arma los textos; `domain/fit-plan.ts` calcula la vista en planta (paredes, mueble, espacio libre y cotas). `FitPlan.tsx` la dibuja dentro de la isla `PlanSheet`.
- **Visor ampliable (D-79):** `components/viewer/ImageViewer.astro` escribe los datos de las imágenes (las URL del `srcset` grande, generadas con `getImage`) y `viewer.ts` importa PhotoSwipe con `import()` solo al abrir. Las cuentas propias (el rectángulo del mini-plano, el zoom máximo según la resolución, los textos del contador) están en `domain/zoom.ts`, con pruebas.
- **Movimiento (D-95 a D-101, `DISENO.md` §6):** los tokens en `global.css` y en `domain/motion.ts`; la interpolación del plano (`lerpDeep`, `cubicBezier`) en `domain/tween.ts`, con pruebas, y su *hook* `useTweened` en `components/plan/`. Las transiciones entre páginas son CSS (la regla `@view-transition` va en línea en el `<head>` de `BaseLayout`, con su hash; el resto, en `global.css`) más un script en línea en el `<head>` (`components/layout/page-transitions.js`, con su hash en la CSP) que nombra la foto tocada y la raya y cancela la transición al tocar. El color de cada imagen mientras carga (D-100) lo lee `components/media/placeholder.ts` con `sharp` en el build, y lo convierte en CSS `domain/placeholder.ts` (puro, con pruebas); el fundido de las imágenes `lazy` es un script de `BaseLayout`.
- **Vista previa al compartir (D-80):** `Seo.astro` recibe la imagen original y la recorta en el build con `getImage` (1200 × 630, JPEG); la descripción de la ficha la arma `domain/share.ts`. `public/site.webmanifest` con los íconos de 192 y 512 px (`scripts/make-icons.mjs`, que se corre una vez).
- **SEO:** componente `Seo.astro` con título, descripción, canonical, Open Graph y Twitter Card; JSON-LD `FurnitureStore` en el layout y `Product` (con `offers` solo si hay precio) en cada ficha; `@astrojs/sitemap`. **Sin indexar (D-86):** `Seo.astro` pone `noindex, nofollow` en todas las páginas, `_headers` el mismo `X-Robots-Tag`, y `src/pages/robots.txt.ts` (con el texto de `domain/robots.ts`) deja pasar solo a los rastreadores de vista previa (`WhatsApp`, `facebookexternalhit`, `Twitterbot`, `LinkedInBot`, `Slackbot`, `TelegramBot`) y a `Googlebot` y `Bingbot`, para que lean el `noindex`.
- **Dirección del sitio (D-86):** `astro.config.ts` lee `SITE_URL` (variable de entorno; en Workers Builds, *Settings → Build → Variables*) y, si no está, usa `https://demo-formon.andeancode.workers.dev`. De `site` salen el canonical, las vistas previas, el sitemap y `robots.txt`.

## 7. Calidad, CI y despliegue

### Pruebas
| Nivel | Qué cubre | Herramienta |
|---|---|---|
| Arquitectura | `domain/` no importa Astro, Preact, `@astrojs/*`, otras carpetas de `src/` ni globales del navegador | Vitest (`tests/unit/architecture.test.ts`) |
| Unitarias | `domain/`: mensaje de WhatsApp (tildes, saltos de línea, codificación, longitud del enlace ≤ 1 200 / 2 048, D-78), URL con y sin número, `formatCop`, validación del pedido; `agency/`: el mailto | Vitest (cobertura ≥ 90 % en `domain/`) |
| Privacidad | Ningún `fetch`, `sendBeacon`, `XMLHttpRequest`, `WebSocket` ni `EventSource` en `src/`; el build falla si `tracking.endpoint` no es `null` (D-77) | Vitest + build |
| Contenido | El build falla si un JSON no cumple el esquema | Zod (Astro) |
| e2e | 1) ficha → cotizar → vista previa → URL de WhatsApp correcta; 2) filtro por madera; 3) la X de la franja se recuerda por sesión; 4) `sessionStorage` guarda solo lo que dice el aviso; 5) el panel con teclado (Escape, foco, `aria-expanded`) | Playwright |
| Accesibilidad | 0 errores de axe en todas las páginas | `@axe-core/playwright` |
| Seguridad | Ninguna violación de la CSP en las páginas principales con el menú, el panel, el visor y el diálogo del cotizador abiertos (D-85) | Playwright (`csp.spec.ts`) |
| Auditoría | Rendimiento ≥ 90, a11y ≥ 95, SEO ≥ 95 sobre el build (sin `is-crawlable`, D-86) | Lighthouse CI |

### Verificación visual y auditoría (no forman parte del CI)
- **Playwright MCP:** Claude abre la página en el servidor local y la mira en 390 y 1440 px al final de cada bloque con interfaz. **No confundir** con Playwright Test (las pruebas e2e del repo, que sí corren en el CI).
- **web-design-guidelines:** auditoría del código de la interfaz contra las Web Interface Guidelines de Vercel antes de los PR de B4–B6 y completa en B9 (D-23).

### Scripts de `package.json`
`dev` · `build` · `preview` · `check` (astro check) · `lint` · `format` · `test` · `test:e2e` · `verify` (lint → check → test → build → test:e2e; no se llama `ci` porque `pnpm ci` es un comando de pnpm, D-26).

### GitHub Actions (`ci.yml`) — en cada PR y en cada push a `main`
1. Instalar con pnpm (con caché) usando la versión de `.nvmrc`.
2. `lint` + `prettier --check` → `check` → `test --coverage` → `build`.
3. `test:e2e` contra `astro preview`.
4. lychee sobre `dist/` y Lighthouse CI con los umbrales de RNF-02 a RNF-04.
5. Validación del **título del PR** con formato de Conventional Commits.

**Mensaje del squash (D-27):** el commit que queda en `main` es el título del PR (#número) + la lista de commits de la rama; en GitHub, *Settings → General → Pull Requests → Allow squash merging → Default commit message: "Pull request title and commit details"*.

### Despliegue
- **Cloudflare Workers Builds** conectado al repo (30-nov): cada push a `main` publica en producción en **https://demo-formon.andeancode.workers.dev**, y cada rama/PR obtiene una **URL de vista previa** (preview builds activados).
- Comandos configurados en Workers Builds: build `pnpm run build` · deploy `npx wrangler deploy` · vista previa `npx wrangler preview`. Workers Builds detecta solo Node 24.22.3 (`.nvmrc`) y pnpm 11.29.0 (`packageManager`).
- `wrangler.jsonc` declara `workers_dev: true` y `preview_urls: true` de forma explícita (sin ellos, Wrangler los activa por defecto y muestra advertencias).
- La vista previa usa **`npx wrangler preview`**, que está en **beta abierta** (Worker Previews, Wrangler ≥ 4.135.0). Ese comando exige un bloque **`"previews": {}`** en `wrangler.jsonc`; vacío basta porque el sitio no tiene *bindings* ni variables, y `assets` se queda en el nivel principal. Sin el bloque, el check de Cloudflare falla en todas las ramas que no son `main` (pasó en el PR #5). Ver <https://developers.cloudflare.com/workers/previews/configuration/>.
  - **Plan B** si la beta da problemas: en la configuración de Workers Builds del Worker en Cloudflare, cambiar el comando de vista previa por `npx wrangler versions upload`, que sube una versión sin publicarla y también da una URL de vista previa.
- Workers Builds usa un **token de API propio de Formón**, guardado en Cloudflare (no en el repositorio).
- Si Workers Builds da problemas, el plan B es un job de GitHub Actions con `wrangler deploy` y un token guardado en los *secrets* del repo.
- **Nunca** hay tokens ni claves en el código.

### Seguridad y privacidad (D-85, D-87)
- **CSP en una `<meta>` generada por Astro** (`security.csp` en `astro.config.ts`). Astro calcula los hashes de los scripts y estilos que procesa; lo que lleva `is:inline` (el script de la franja y los `<style is:inline>` del filtro, el precio y las muestras) agrega su hash con `Astro.csp.insertScriptHash` / `insertStyleHash` y `cspHash()` (`src/components/layout/csp.ts`). Un script o estilo en línea nuevo sin su hash no se ejecuta, y `csp.spec.ts` falla. Astro pone la `<meta>` al final del `<head>`, y una CSP en `<meta>` solo rige lo que viene después: el script de la franja y el `@font-face` de la Fonts API, que van antes, se ejecutan igual (son HTML fijo del build, sin datos del visitante). Por eso `csp.spec.ts` también comprueba en el HTML que cada script y estilo en línea tenga su hash, sin importar el orden.
- **`public/_headers`** (Workers lo aplica a los archivos estáticos): HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'`, `Cross-Origin-Opener-Policy`, `X-Robots-Tag` y caché de un año para `/_astro/*`, cuyos nombres llevan el hash del contenido. `astro preview` no aplica `_headers`: se revisan en el sitio publicado (`curl -I`).
- **Analítica:** `src/agency/Analytics.astro` solo escribe el token en el build de `main`; su script (`loadBeaconLater()` en `src/agency/analytics.ts`) inserta el beacon después del LCP y del `load`, en un momento ocioso, y nunca con Global Privacy Control o «Do Not Track». Es la única petición a otro dominio (`static.cloudflareinsights.com` y `cloudflareinsights.com`).
- **Workers Builds y las imágenes:** el despliegue de `main` tardó 49 s el 21-dic (4 min 25 s en el B8, con todas las imágenes nuevas), lejos del límite, así que no hace falta guardar a mano la caché de imágenes entre ejecuciones (E3.5 de Musgo). Si llega a acercarse, guardar `node_modules/.astro` entre builds.

### Reglas del repositorio (ruleset sobre `main`)
PR obligatorio · checks de CI obligatorios · **sin aprobación obligatoria** (D-09) · historial lineal (solo *squash*) · sin *force push* ni borrado · borrar la rama al fusionar. Dependabot semanal, con actualizaciones agrupadas.

## 8. Integración con AndeanCode

### 8.1 Lo que se acuerda entre las demos (contrato de la agencia)
Esto es lo que el cliente ve como "AndeanCode", así que debe ser igual en todas las demos, **también en su aspecto** (D-76: la estructura, el comportamiento, los textos y el aspecto de Musgo, adaptados a cada demo). Los textos de Formón están en `AGENCIA-TEXTOS.md`:

| Tema | Qué se acuerda |
|---|---|
| **Configuración de la agencia** | Mismos campos y valores: `name`, `tagline`, `logo`, `url`, `whatsapp`, `email`, `ctaText`, `trackingEndpoint`. Colores oficiales: verde `#1F3D2E`, hueso `#E9EDE6`, dorado `#D9A54A` |
| **Franja "Sitio de demostración elaborado por AndeanCode"** | Texto, posición, la X que se recuerda por sesión, colores de la agencia (no los de la demo) y el símbolo. Cuando exista el rastreo, el enlace conservará `?r=` |
| **Panel "Qué tiene este sitio"** | Misma estructura que Musgo: título con el símbolo, entrada, hasta 8 puntos (enlaces donde se puede), botón de contacto y aviso de privacidad. Los puntos cambian en cada demo. "Cómo se administra" y el paquete con su precio siguen pendientes (P-02) |
| **Precios y paquetes** | Los que muestra el panel salen de la hoja de precios de la agencia |
| **Rastreo `?r=`** | Formato del código (prefijo por demo, por ejemplo `MU001` para mueblerías, como en el documento de arranque), nombres de eventos y forma del envío (§8.3) |
| **Legal y honestidad** | Texto base del aviso de privacidad, el aviso "negocio ficticio", el formato de `CREDITOS.md` y las licencias permitidas |
| **Calidad mínima** | Lighthouse en verde, celular primero, accesibilidad AA, $0 de hosting (la página principal de la agencia lo promete) |
| **Infraestructura** | Nombres en Cloudflare y GitHub (`demo-<nombre>`), subdominios cuando exista el dominio |

### 8.2 Lo que cada uno decide solo
Stack, arquitectura, código, pruebas, flujo de Git, alcance, páginas, contenido y **la identidad visual del negocio ficticio** (cada nicho debe verse distinto). Las piezas de la agencia usan la tipografía de cada demo.

### 8.2.1 Cómo está hecho en Formón (B7)
- `src/agency/` importa solo `domain/` y sus propios archivos; las páginas y el layout lo importan. La isla del cotizador **no** importa nada de la agencia: la nota del modo demo le llega como *slot* (HTML estático que Astro pasa como prop `agency`).
- `BaseLayout` pone el script que oculta la franja cerrada en `<head>`, la franja antes del encabezado, el panel al final del `<body>` y el crédito en el pie.
- Los enlaces de contacto llevan `data-agency-cta="banner|panel|footer|dialog"`, para conectar el rastreo sin tocar el HTML cuando exista.

### 8.3 Contrato del rastreo (propuesta, pendiente P-02; **no está en la v1.0**, D-77)
- **Código:** `?r=` con patrón `^[A-Z]{2}\d{3}$`. Se guarda en `sessionStorage` (envuelto en `try/catch`) mientras dure la visita.
- **Eventos:** `page_view` · `quote_started` · `whatsapp_opened` · `info_panel_opened`.
- **Datos enviados:** `{ event, code, demo: "formon", path, ts }`. **Nada personal** del visitante.
- **Envío:** `navigator.sendBeacon(config.trackingEndpoint, json)`. Si no hay `trackingEndpoint` o no hay código, no se envía nada; en desarrollo se muestra en consola.
- El **endpoint** (Worker + almacenamiento + CRM) lo construye la agencia (Juan Camilo). La demo solo usa `src/agency/tracking.ts`.

### 8.4 Revisión cruzada final (cuando ambas demos estén terminadas)
- [ ] La franja, el panel y la configuración cumplen §8.1.
- [ ] `?r=` funciona de punta a punta (cuando exista el endpoint).
- [ ] Textos legales y "negocio ficticio" presentes.
- [ ] Lighthouse móvil en verde en la URL publicada.
- [ ] Sin errores evidentes en celular (Android e iPhone).
