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

## Stack (no cambiar sin una decisión en DECISIONES.md)
Node 24.22.3 LTS (`nvm use 24.22.3`) · pnpm 11 · **Astro 6** · Preact (islas) · TypeScript strict · Tailwind CSS 4 (`@tailwindcss/vite`) · Zod (de Astro) · Vitest · Playwright + axe · ESLint + Prettier · Cloudflare Workers (archivos estáticos).

**Astro 6:** colecciones en `src/content.config.ts` con loaders (`glob`); imágenes con `astro:assets` y el helper `image()` del esquema; fuentes con la Fonts API. Si dudas de una API, consulta la documentación oficial (<https://docs.astro.build>) en vez de suponer; no uses patrones de Astro 2–4.

## Herramientas de diseño (ver `claude/herramientas-diseno-web.md` en el proyecto de Claude)
- **frontend-design:** úsala en todo trabajo de interfaz, **siguiendo `docs/DISENO.md`**. Si el documento y la skill chocan, gana el documento; si crees que el documento está mal, dilo antes de desviarte.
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
pnpm ci           # todo lo anterior en orden (debe pasar antes de cada PR)
```

## Arquitectura (resumen de docs/ARQUITECTURA.md §3–§4)
- `src/domain/`: tipos y funciones **puras**. Prohibido importar Astro, Preact, `astro:content` o APIs del navegador. Toda función nueva lleva pruebas (cobertura ≥ 90 %).
- `src/data/`: la **única** capa que importa `astro:content`.
- `src/agency/`: configuración, franja, panel y rastreo de AndeanCode (contrato en §8).
- `src/components/`: presentación. Las islas Preact están en `components/islands/`, reciben props serializables y usan `domain/`. Nada de `fetch`.
- `src/pages/`: solo componen. Sin lógica de negocio.
- Prefiere HTML y CSS sin JavaScript. Usa una isla solo si hace falta interactividad real.
- La geometría del plano de medidas se calcula en `domain/measure-plan.ts` (pura, con pruebas) y la dibujan `MeasurePlan.astro` y las islas.

## Convenciones
- **Idioma:** identificadores, archivos y comentarios de código en **inglés**. Textos visibles, rutas (`/catalogo`, `/cotizar`), commits, PR y documentación en **español**.
- TypeScript estricto: sin `any`, sin `!` innecesario; exportaciones con nombre; funciones pequeñas.
- Componentes `.astro` y `.tsx` en PascalCase; el resto en kebab-case.
- **Accesibilidad obligatoria:** HTML semántico, `alt` en todas las imágenes, etiquetas en los campos, foco visible, teclado, contraste AA, `aria-live` para errores. Botones de mínimo 44 × 44 px.
- **Contenido:** no inventes datos (precios, maderas, textos del taller) fuera de `docs/CONTENIDO.md`. Testimonios y trabajos siempre con la etiqueta "De ejemplo".
- **Imágenes:** solo con licencia libre, registradas en `CREDITOS.md`. Nunca de negocios reales, de personas reconocibles ni con marcas visibles.
- **Privacidad:** sin cookies, sin scripts de terceros (salvo Cloudflare Web Analytics), sin Google Maps ni Google Fonts en tiempo de ejecución.
- **Secretos:** nunca en el código. El repositorio es **público**.

## Git
- GitHub Flow: nunca trabajes en `main`. Rama `tipo/descripcion` en inglés (`feat/quote-form`).
- **Conventional Commits en español, bien explicados:**
  ```
  feat(cotizador): arma el mensaje con madera, acabado y medidas

  El mensaje se construye en domain/whatsapp.ts para poder probarlo sin
  navegador. Se codifica con encodeURIComponent para conservar tildes y ñ.
  ```
  Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`, `perf`.
- Un PR por bloque de `docs/PLAN.md`, con la plantilla completa. Se fusiona con *squash*.

## Al terminar una tarea
1. `pnpm ci` en verde.
2. Resumen: archivos tocados, decisiones y cómo probarlo a mano.
3. Mensaje de commit y título del PR propuestos.
4. Si algo cambió respecto a los documentos, indica qué documento actualizar.
