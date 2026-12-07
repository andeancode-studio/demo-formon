# Formón · Taller de muebles — Demo de AndeanCode

Sitio de un taller de muebles **ficticio** de El Retiro (Antioquia): catálogo en madera maciza y un **cotizador que arma el pedido por WhatsApp**. Es una demo de [AndeanCode](#) — *Estudio digital del Oriente* — para mostrarles a mueblerías reales cómo se vería su negocio en internet.

> ⚠️ **Formón no existe.** El nombre, los productos, los testimonios y la dirección son de ejemplo. Las fotos tienen licencia libre y algunas imágenes de los muebles son generadas con IA (ver [`CREDITOS.md`](CREDITOS.md)).

**Demo:** _pendiente_ · **Estado:** en construcción (meta: `v1.0.0`, 13-dic-2026)

<!-- Capturas (móvil y escritorio): se agregan en el bloque B9 -->

## Qué incluye
- Catálogo por categorías con filtro por madera.
- Ficha de cada mueble: maderas, acabados, medidas, tiempo de fabricación y precio "desde".
- Cotizador por pasos que genera el mensaje y abre WhatsApp.
- Páginas "Hecho a medida" y "El taller".
- Pensado para celular, rápido, accesible (AA) y con SEO local. Sin cookies.

## Stack
Astro 7 · Preact · TypeScript · Tailwind CSS 4 · Zod · Vitest · Playwright + axe · Lighthouse CI · Cloudflare Workers. Sitio 100 % estático: sin backend ni base de datos ([por qué](docs/DECISIONES.md)).

## Cómo correrlo
Requisitos: Node 24 LTS y pnpm 11 ([guía de instalación](docs/INSTALACION.md)).
```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm verify     # lint, tipos, pruebas, build y e2e
```

## Documentación
| Documento | Contenido |
|---|---|
| [ALCANCE](docs/ALCANCE.md) | Qué hace la demo, requisitos y criterio de terminado |
| [DECISIONES](docs/DECISIONES.md) | Decisiones tomadas, alternativas y pendientes |
| [ARQUITECTURA](docs/ARQUITECTURA.md) | Stack, capas, CI/CD e integración con AndeanCode |
| [CONTENIDO](docs/CONTENIDO.md) | Modelo de datos y contenido del catálogo |
| [DISENO](docs/DISENO.md) | Identidad, paleta, tipografía y bocetos |
| [PLAN](docs/PLAN.md) | Bloques de trabajo y estado |
| [INSTALACION](docs/INSTALACION.md) | Entorno de desarrollo |
| [CLAUDE.md](CLAUDE.md) | Instrucciones para Claude Code |

## Flujo de trabajo
GitHub Flow: `main` siempre publicable, ramas cortas `tipo/descripcion`, PR con CI obligatorio y *squash merge*. Commits con Conventional Commits en español. Detalle en [ARQUITECTURA §7](docs/ARQUITECTURA.md).

## Autor
Samuel Giraldo Villada — AndeanCode.

## Licencia
© 2026 AndeanCode. **Todos los derechos reservados.** El código se publica para consulta (portafolio); no se concede permiso para copiarlo, modificarlo ni redistribuirlo. Las fotos pertenecen a sus autores según las licencias de [`CREDITOS.md`](CREDITOS.md).
