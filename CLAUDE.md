# CLAUDE.md — Demo Formón

Instrucciones para Claude Code en este repositorio. Léelas completas al iniciar cada sesión.

## Qué es este proyecto
Sitio estático de **Formón**, un taller de muebles **ficticio** de El Retiro (Antioquia). Es la demo de AndeanCode (agencia de Samuel Giraldo Villada y Juan Camilo Urrea García) para venderles sitios web a mueblerías reales. Catálogo + cotizador que arma el pedido por WhatsApp.

**Fuente de verdad, en este orden:** `docs/ALCANCE.md` → `docs/DECISIONES.md` → `docs/ARQUITECTURA.md` → `docs/CONTENIDO.md` → `docs/DISENO.md` → `docs/PLAN.md`. Si una tarea contradice un documento, **detente y pregunta**. Si se decide algo nuevo, primero se actualizan los documentos.

## Con quién trabajas
Samuel es estudiante de Ingeniería de Sistemas (conoce TypeScript, NestJS, Angular, React, PostgreSQL, Docker, GitHub Actions). **Nunca ha usado Astro ni Preact.** Su regla: *no hace commit de nada que no entienda y no pueda explicar en una entrevista.* Por eso:
- Antes de implementar, presenta un **plan corto** y espera aprobación.
- Explica cada decisión no obvia en 1–3 líneas, comparándola con algo que él conozca cuando ayude.
- Al terminar, resume qué cambió, por qué, y qué debería revisar él.
- **No agregues dependencias** sin mostrar la lista con la razón de cada una y recibir su OK.
- **No hagas commit, push ni merge** sin que él lo pida. Propón el mensaje.
- **Los prompts traen propuestas, no decisiones finales (D-28).** Vienen del chat de decisiones de Samuel con otro Claude: revísalas con criterio propio. Si ves algo mal o una forma mejor (medidas, nombres, modelo de datos, reglas de validación, diseño, cualquier cosa), dilo en tu plan con argumentos **antes** de implementar y espera su aprobación. No cambies nada por tu cuenta sin aprobación.

## Stack (no cambiar sin una decisión en DECISIONES.md)
Node 24.22.3 LTS (`nvm use 24.22.3`) · pnpm 11 · **Astro 7** (D-25) · Preact (islas) · PhotoSwipe 5 (visor ampliable, cargado al abrir; D-79) · TypeScript strict · Tailwind CSS 4 (`@tailwindcss/vite`) · Zod (de Astro, solo en el esquema del catálogo; D-31) · Vitest · Playwright + axe · ESLint + Prettier · Cloudflare Workers (archivos estáticos).

**Astro 7:** colecciones en `src/content.config.ts` con loaders (`glob`); imágenes con `astro:assets` y el helper `image()` del esquema; fuentes con la Fonts API. Si dudas de una API, consulta la documentación oficial (<https://docs.astro.build>) en vez de suponer; no uses patrones de Astro 2–5. Ojo en Astro 7: el compilador (Rust) da error con HTML mal anidado o sin cerrar, y `compressHTML` vale `'jsx'` (los espacios entre etiquetas en líneas distintas se eliminan; usa `{" "}` si hace falta).

## Herramientas de diseño (ver `claude/herramientas-diseno-web.md` en el proyecto de Claude)
- **frontend-design:** úsala en todo trabajo de interfaz. **`docs/DISENO.md` es el punto de partida, no un techo (D-30).** La meta es que el cliente sienta que la demo se hizo con cuidado y le den ganas reales de comprar, y que no se parezca a los sitios genéricos hechos con IA. Si con frontend-design ves una forma de que el diseño se vea claramente mejor, aunque `DISENO.md` no la contemple, propónla con argumentos (y una muestra o captura si se puede) antes de construirla; no te abstengas. Si Samuel la aprueba, primero actualiza `DISENO.md` y luego constrúyela. No se negocian: accesibilidad AA, rendimiento en celular (Lighthouse en verde) y honestidad del contenido.
- **Playwright MCP** (tu navegador para mirar la página): úsalo **una vez al final** de un bloque con interfaz, en 390 px y 1440 px, con capturas. No lo uses tras cada cambio pequeño: consume mucho del plan compartido. No lo confundas con Playwright Test, que son las pruebas e2e del repo.
- **web-design-guidelines:** audita los archivos del bloque antes de proponer el PR (B4, B5, B6) y todo `src/` en B9. Reporta los hallazgos como `archivo:línea` y corrige los importantes.
- **GSAP:** no se usa en esta demo (D-22). Movimiento solo con CSS y SVG, según `DISENO.md` §6.
- **find-skills:** nunca instales una skill. Si crees que falta una, propónla con autor e instalaciones y espera aprobación.

## Comandos
```
pnpm dev          # servidor local
pnpm build        # genera dist/
pnpm preview      # sirve dist/
pnpm check        # astro check (tipos)
pnpm lint         # ESLint + Prettier --check
pnpm format       # Prettier --write
pnpm test         # Vitest
pnpm test:e2e     # Playwright
pnpm verify       # lint → check → test → build → test:e2e (debe pasar antes de cada PR; D-26)
```

## Arquitectura (resumen de docs/ARQUITECTURA.md §3–§4)
- `src/domain/`: tipos y funciones **puras**. Prohibido importar Astro, Preact, `astro:content` o APIs del navegador. Toda función nueva lleva pruebas (cobertura ≥ 90 %).
- `src/data/`: la **única** capa que importa `astro:content`.
- `src/agency/`: configuración, franja, panel y rastreo de AndeanCode (contrato en §8).
- `src/components/`: presentación. Las islas Preact están en `components/islands/`, reciben props serializables y usan `domain/`. Nada de `fetch`.
- `src/pages/`: solo componen. Sin lógica de negocio.
- Prefiere HTML y CSS sin JavaScript. Usa una isla solo si hace falta interactividad real.
- La geometría del plano de medidas se calcula en `domain/measure-plan.ts` (pura, con pruebas) y la dibuja `components/plan/MeasurePlan.tsx`, estático o dentro de una isla (D-41).

## Convenciones
- **Idioma:** identificadores, archivos y comentarios de código en **inglés**. Textos visibles, rutas (`/catalogo`, `/cotizar`), commits, PR y documentación en **español**.
- TypeScript estricto: sin `any`, sin `!` innecesario; exportaciones con nombre; funciones pequeñas.
- Componentes `.astro` y `.tsx` en PascalCase; el resto en kebab-case.
- **Accesibilidad obligatoria:** HTML semántico, `alt` en todas las imágenes, etiquetas en los campos, foco visible, teclado, contraste AA, `aria-live` para errores. Botones de mínimo 44 × 44 px.
- **Contenido:** no inventes datos (precios, maderas, textos del taller) fuera de `docs/CONTENIDO.md`. Testimonios y trabajos siempre con la etiqueta "De ejemplo".
- **Imágenes:** con licencia libre o generadas con IA según D-33 (declaradas, con uso comercial permitido, nunca de lo real como El Retiro o el mapa), todas registradas en `CREDITOS.md`. Nunca de negocios reales, de personas reconocibles ni con marcas visibles.
- **Privacidad:** sin cookies, sin scripts de terceros (salvo Cloudflare Web Analytics), sin Google Maps ni Google Fonts en tiempo de ejecución.
- **Secretos:** nunca en el código. El repositorio es **público**.

## Git
- GitHub Flow: nunca trabajes en `main`. Rama `tipo/descripcion` en inglés (`feat/quote-form`).
- **Commits de la rama (D-27):** Conventional Commits en español, asunto de **máximo 72 caracteres**, **varios commits pequeños por bloque** (uno por paso lógico). Cuerpo de 1–2 líneas **solo si el porqué no es obvio**.
  ```
  feat(cotizador): codifica el mensaje de WhatsApp con encodeURIComponent
  ```
  Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`, `perf`.
- **La explicación completa va en la descripción del PR**, con la plantilla (`.github/pull_request_template.md`).
- Un PR por bloque de `docs/PLAN.md`. Se fusiona con *squash*: el commit que queda en `main` es el **título del PR (#número) + la lista de commits de la rama** (configurado en GitHub).

## Al terminar una tarea
1. `pnpm verify` en verde (ojo: `pnpm ci` es otro comando de pnpm, ver D-26).
2. Resumen: archivos tocados, decisiones y cómo probarlo a mano.
3. Al cerrar un bloque: la **lista de commits** propuesta (en orden, con los archivos de cada uno) y el **título y la descripción del PR** ya llenos con la plantilla.
4. Si algo cambió respecto a los documentos, indica qué documento actualizar.
