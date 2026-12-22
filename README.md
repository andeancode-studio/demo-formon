# Formón · Taller de muebles — Demo de AndeanCode

Sitio web de **Formón**, un taller de muebles en madera maciza de El Retiro (Antioquia). Formón es **ficticio**: es la demo que hizo [AndeanCode](#créditos-y-derechos) para mostrarles a mueblerías reales cómo se vería su negocio en internet, con un catálogo que se recorre en el celular y un cotizador que le entrega al taller el pedido escrito por WhatsApp.

**Sitio publicado:** <https://demo-formon.andeancode.workers.dev> · **Versión:** v1.0.0 (21-dic-2026)

> **Formón no existe.** El nombre, los muebles, los precios de referencia, los testimonios y la dirección son de ejemplo. Las imágenes de los muebles, los trabajos y las maderas son **generadas con IA**; las del taller son fotos de stock con licencia libre. El sitio lo dice donde se ve cada imagen.

<p>
  <img src="docs/img/inicio-celular.jpg" alt="Inicio de Formón en un celular: el título «Muebles en madera maciza, hechos en El Retiro», la foto de un comedor con su medida de 180 cm y la franja de AndeanCode arriba" width="260">
  <img src="docs/img/cotizar-celular.jpg" alt="Paso 2 del cotizador en un celular: el plano del comedor clásico con sus medidas de 180 × 90 × 76 cm y el botón fijo «Siguiente»" width="260">
</p>

![Ficha del comedor clásico en un PC: la galería de fotos a la izquierda; el nombre, el precio de referencia con IVA incluido, el botón «Cotizar este mueble» y la tablilla de madera a la derecha](docs/img/ficha-pc.jpg)

<sub>Capturas del sitio publicado, a 390 px (celular) y 1440 px (PC).</sub>

## Lo que hace

- **Catálogo** de 16 muebles en 4 categorías, con filtro por madera que funciona sin JavaScript y **precios de referencia** por madera, con IVA incluido.
- **Ficha de cada mueble** con galería, tablilla con la veta real de cada madera, tonos de acabado, tiempo de fabricación y preguntas frecuentes generadas desde sus datos.
- **Plano de medidas**: una lámina técnica con la silueta del mueble en proporción real, que se redibuja al cambiar el tamaño o escribir medidas propias (en centímetros o metros), y la planta con el espacio libre que necesita alrededor.
- **Cotizador por pasos** que llega desde la ficha con el mueble, la madera y el tamaño elegidos, valida con mensajes claros, no pierde el borrador y **arma el pedido para WhatsApp**: por secciones, en primera persona y con el enlace a la ficha.
- **Asistente de proyectos a medida** para cocinas, clósets y puertas.
- **Zoom de fotos** y de la madera: la versión grande se descarga solo al ampliar.
- Pensado para el celular y para personas mayores: botones grandes, sin scroll horizontal con la letra al 200 % y un botón fijo para avanzar en el cotizador.
- **Piezas de la agencia**: la franja de sitio de demostración, el panel "Qué tiene este sitio" y el aviso de privacidad, iguales en todas las demos de AndeanCode.

## Stack y arquitectura

**Astro 7** (HTML estático e islas) · **Preact** (solo donde hay interactividad real) · **TypeScript** estricto · **Tailwind CSS 4** · Zod (esquema del catálogo) · PhotoSwipe 5 (visor) · Vitest · Playwright + axe · Lighthouse CI · **Cloudflare Workers** (archivos estáticos). Sin backend ni base de datos: el pedido sale desde el WhatsApp del visitante.

```
src/domain/      Tipos y funciones puras: precios, validación del pedido, mensaje de WhatsApp,
                 geometría del plano. Sin Astro, sin Preact, sin APIs del navegador.
   ↓
src/data/        La única capa que lee las colecciones de Astro (el catálogo en JSON).
   ↓
src/components/  Presentación en .astro; las islas Preact (cotizador y lámina del plano)
                 reciben props serializables y usan domain/.
   ↓
src/pages/       Solo componen: rutas en español, sin lógica de negocio.
```

Una prueba automática hace cumplir estas dependencias entre capas. El porqué de cada elección está en [ARQUITECTURA](docs/ARQUITECTURA.md) y en las [DECISIONES](docs/DECISIONES.md).

## Calidad

| Qué | Cifra |
|---|---|
| Pruebas unitarias (Vitest) | 748 pruebas en 33 archivos |
| Cobertura de `domain/` | 100 % de líneas y funciones, 97,9 % de ramas (mínimo exigido: 90 %) |
| Pruebas e2e (Playwright) | 291 pruebas en verde en 14 archivos, en un PC y en un celular emulado (Pixel 7); otras 43 se omiten a propósito en el perfil que no les corresponde |
| Accesibilidad (axe) | 0 errores en todas las páginas, con todas las reglas activas; también con el panel de la agencia, el visor de fotos y el aviso del cotizador abiertos |
| Lighthouse en el sitio publicado | PageSpeed Insights, móvil, 21-dic-2026, 3 corridas en Inicio, la ficha del comedor clásico, el cotizador y el catálogo: **100 en rendimiento en las 12 corridas** y **100 en accesibilidad y prácticas recomendadas** en las cuatro páginas. Lo principal aparece en **1,4 s** (mediana del LCP en Inicio, la ficha y el cotizador, la cifra del panel; [D-92](docs/DECISIONES.md)) |
| Seguridad | CSP generada por Astro con hashes y sin `'unsafe-inline'` en scripts; HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'` y COOP; una prueba e2e falla ante cualquier violación de la CSP |
| Privacidad | Sin cookies. La única petición a otro dominio es Cloudflare Web Analytics, que se carga después del LCP y no se carga con Global Privacy Control o «Do Not Track» |

El CI de GitHub Actions corre en cada PR: lint y formato, tipos, pruebas unitarias con cobertura, build, e2e con axe, enlaces internos (lychee), Lighthouse CI y el formato del título del PR.

## Cómo correrlo en local

Requisitos: Node 24.22.3 LTS y pnpm 11 ([guía de instalación](docs/INSTALACION.md)).

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm verify     # lint → tipos → pruebas → build → e2e
```

## Documentación

| Documento | Contenido |
|---|---|
| [ALCANCE](docs/ALCANCE.md) | Qué hace la demo, requisitos y criterio de terminado |
| [DECISIONES](docs/DECISIONES.md) | Decisiones tomadas, alternativas y pendientes |
| [ARQUITECTURA](docs/ARQUITECTURA.md) | Stack, capas, CI/CD, seguridad e integración con AndeanCode |
| [CONTENIDO](docs/CONTENIDO.md) | Modelo de datos y contenido del catálogo |
| [DISENO](docs/DISENO.md) | Identidad, paleta, tipografía y movimiento |
| [PLAN](docs/PLAN.md) | Bloques de trabajo, estado y lo siguiente |
| [VERSIONES](docs/VERSIONES.md) | Notas de cada versión |
| [INSTALACION](docs/INSTALACION.md) | Entorno de desarrollo |

Flujo de trabajo: GitHub Flow, un PR por bloque con el CI obligatorio y *squash merge*, y Conventional Commits en español.

## Créditos y derechos

Hecho por **AndeanCode**, *Estudio digital del Oriente* (Rionegro, Antioquia): Juan Camilo Urrea García y Samuel Giraldo Villada.

Las fotos, las imágenes generadas con IA, los datos de OpenStreetMap, la fuente y el código de terceros, con su autor y licencia, están en la [página de créditos del sitio](https://demo-formon.andeancode.workers.dev/creditos/) y, archivo por archivo, en [`CREDITOS.md`](CREDITOS.md).

© 2026 AndeanCode (Juan Camilo Urrea García y Samuel Giraldo Villada). **Todos los derechos reservados.** El código se publica para consulta como portafolio; no se concede licencia para copiarlo, modificarlo ni redistribuirlo. Las fotos y los recursos de terceros pertenecen a sus autores, según las licencias de [`CREDITOS.md`](CREDITOS.md).
