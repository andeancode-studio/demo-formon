# Plan — Demo Formón

> Bloques en orden, cada uno con su objetivo, las herramientas que usa y su criterio de terminado. Un bloque = una rama = un issue = un PR.
> **Los prompts para Claude Code no van aquí:** se preparan en el chat de decisiones al empezar cada bloque, según cómo vaya el proyecto.
> Versión 1.4 · 21-dic-2026 · Meta inicial: v1.0.0 el 13-dic; **v1.0.0 lista el 21-dic** (B4 a B9b se ampliaron tras las pruebas con personas) · Sesiones: lunes, miércoles y viernes, 5–10 p. m.
> **Estado:** `v1.0.0` publicada (B0 a B9b); B9c (el movimiento, `v1.1.0`) en el PR de `feat/b9c-movimiento`. Lo que sigue está en [Lo siguiente](#lo-siguiente).

## Calendario

| Sesión | Bloques |
|---|---|
| Lun 30-nov | B0 Entorno y repo · B1 Esqueleto y calidad (inicio) |
| Mié 2-dic | B1 (fin y despliegue) · B2 Dominio y catálogo |
| Vie 4-dic | B3 Diseño base · B4 Catálogo y ficha (inicio) |
| Lun 7-dic | B4 (fin) · B5 Cotizador |
| Mié 9-dic | B6 Inicio, A medida y El taller · B7 AndeanCode |
| Vie 11-dic | B8 Fotos reales · B9 Pulido, auditoría y lanzamiento |
| Sáb 12 / dom 13 | Colchón · etiqueta `v1.0.0` |

**Fuera de Claude Code** (antes del 4-dic): P-04 verificar el nombre · P-08 escoger las fotos · P-01 precios · P-02 hablar con Juan Camilo.

## Herramientas de diseño en el flujo

Según `claude/herramientas-diseno-web.md`: **diseñar → construir → verificar → auditar** (en esta demo no se anima con GSAP, D-22).

| Herramienta | Cuándo se usa en Formón |
|---|---|
| **frontend-design** (skill) | En todo bloque con interfaz (B3–B7), siempre **siguiendo `DISENO.md`** |
| **Playwright MCP** (que Claude mire la página) | **Una vez al final** de cada bloque con interfaz: móvil 390 px y escritorio 1440 px, capturas y correcciones. No después de cada ajuste pequeño (gasta mucho) |
| **web-design-guidelines** (skill) | Antes del PR de B4, B5 y B6, y una auditoría completa de `src/` en B9 |
| Playwright Test (las pruebas e2e del repo) | En todos los bloques, dentro de `pnpm verify`. **No es lo mismo** que el Playwright MCP: uno son pruebas automáticas del proyecto y el otro, los ojos de Claude |
| find-skills | Solo si aparece una necesidad nueva. Nunca instala nada sin aprobación |

## Cómo trabajar cada bloque

1. Pedir en el chat de decisiones el prompt del bloque.
2. Crear el issue del bloque y la rama: `git switch main && git pull && git switch -c <rama>`.
3. Abrir **un chat nuevo** de Claude Code, activar el **modo Plan** y pegar el prompt.
4. Revisar el plan y aprobarlo. Claude Code implementa; **pedirle que explique todo lo que no entiendas** antes de aceptar.
5. `pnpm verify` en verde → commits pequeños (Conventional Commits en español, asunto ≤ 72 caracteres, uno por paso lógico; D-27) → `git push -u origin <rama>` → PR con la plantilla y `Closes #N`.
6. Revisar la vista previa de Cloudflare **en el celular**, completar la autorrevisión de la plantilla → *squash merge*.
7. Marcar el bloque como hecho aquí y contar en el chat de decisiones cómo fue.

---

## B0 · Entorno y repositorio — `docs/initial-docs`
**Sin Claude Code (≈ 1 h).**
1. Instalar todo según `docs/INSTALACION.md` y confirmar con `/skills` y `/mcp` en Claude Code que aparecen frontend-design, web-design-guidelines y Playwright.
2. Crear en GitHub `andeancode-studio/demo-formon`: **público**, sin README, sin licencia y sin `.gitignore`.
3. Clonarlo en `C:\dev\andeancode\demo-formon`, crear la rama `docs/initial-docs` y copiar la documentación.
4. Commit `docs: agrega la documentación inicial del proyecto` (con cuerpo) → push → PR → merge.
5. En *Settings*: dejar **solo "Allow squash merging"** y activar **"Automatically delete head branches"**.

**Terminado cuando:** la documentación está en `main` mediante un PR. ☑ *(PR #1)*

## B1 · Esqueleto y calidad — `chore/project-setup`
**Objetivo:** proyecto Astro 7 creado con todas las herramientas de calidad y el CI funcionando **antes** de cualquier funcionalidad.
**Incluye:** Astro 7 + TypeScript estricto + Preact + Tailwind 4 + sitemap; ESLint, Prettier, Vitest, Playwright Test + axe; scripts de `ARQUITECTURA.md` §7; `.nvmrc`, `packageManager`, `.editorconfig`, `.gitattributes`, `.vscode/extensions.json`; estructura de carpetas; página temporal; `ci.yml` (lint, tipos, pruebas, build, e2e, lychee, Lighthouse CI, título del PR) y Dependabot.
**Después, a mano:** conectar el repo a Cloudflare (Workers Builds), comprobar la URL `*.workers.dev` y la vista previa, crear el **ruleset** de `main` y activar Web Analytics.
**Terminado cuando:** CI en verde, sitio publicado y ruleset activo. ☑ *(PR #3. 30-nov: proyecto, calidad y CI hechos con Claude Code; Astro 7 por D-25 y script `verify` por D-26. Pasos a mano hechos el 30-nov: Workers Builds conectado (detectó solo Node 24.22.3 y pnpm 11.29.0), sitio en https://demo-formon.andeancode.workers.dev, ruleset "main protegida" activo y Web Analytics creado.)*

## B2 · Dominio y catálogo — `feat/catalog-domain`
**Objetivo:** el corazón del sitio sin interfaz: tipos, reglas y datos.
**Incluye:** `domain/` (catálogos fijos, `formatCop`, validación del pedido, `buildQuoteMessage`, `buildWhatsAppUrl` y la **geometría del plano de medidas**) con pruebas; esquema Zod de la colección; los 16 JSON con `priceFrom: null` e imagen de relleno; `data/catalog-repository.ts`.
**Terminado cuando:** cobertura ≥ 90 % en `domain/`, los 16 JSON validan y un JSON roto hace fallar el build. ☑ *(PR #5. 2-dic: cobertura de `domain/` al 100 %; nombres descriptivos y medidas (D-29), validación del pedido sin Zod (D-31), plano en proyección de gabinete con `fitTo` y 4 ilustraciones provisionales. Se probó que un JSON fuera del esquema, uno mal escrito y un slug duplicado rompen el build.)*

## B3 · Diseño base y layout — `feat/base-layout`
**Herramientas:** frontend-design (con `DISENO.md`) → Playwright MCP al final.
**Incluye:** variables de diseño en Tailwind, Archivo con la Fonts API (anchos expandido, normal y condensado), logo "La medida" en SVG y favicon; `BaseLayout`, `Header` (sin hamburguesa), `Footer` (cajetín), `WhatsAppFab`, `Seo`; componentes base (botones, muestra de madera con textura o color, nota "De ejemplo", galería con miniaturas sin lógica, pie de foto según el origen); **`MeasurePlan`** como lámina técnica con **siluetas por tipo** (campo `shape`, D-34), escala gráfica y puerta opcional; campo `source` de las imágenes (D-35); páginas 404 y privacidad (aviso provisional); rutas en construcción temporales; Cloudflare Web Analytics solo en `main`; página `/_lab` solo en desarrollo; perfil Pixel 7 en Playwright. Diseño según `DISENO.md` v2.1 (D-36).
**Terminado cuando:** layout correcto a 390 y 1440 px, 0 errores de axe, menú usable con teclado, nada fijo tapa contenido y `MeasurePlan` dibujando bien las siluetas de los 16 muebles y medidas extremas. ☑ *(7-dic, PR #7: diseño v2.1 con logo "La medida", pie como cajetín y encabezado sin hamburguesa; plano como lámina con las 7 siluetas (D-34), escala gráfica y puerta opcional, probado con los 16 muebles y medidas extremas; laboratorio `/_lab` solo en desarrollo. Lighthouse local en celular: 99 / 100 / 100, CLS 0. El 11-dic, el PR #9 revisó las 16 fichas (D-39, D-40).)*

## B4 · Catálogo y ficha — `feat/catalog-pages`
**Herramientas:** frontend-design → Playwright MCP → web-design-guidelines (archivos del bloque).
**Incluye:** `/catalogo`, `/catalogo/[categoria]`, ficha; filtro por madera (sin Preact, D-41); galería; muestras de madera que cambian el precio "desde"; selector de tamaño que **redibuja el plano**; botón a `/cotizar?mueble=slug`; JSON-LD `Product`; e2e del filtro y de la navegación. Requisito nuevo (D-37, D-44): **"Espacio que necesitas"** (RF-13: la planta del mueble con sus holguras de `CONTENIDO.md` §10, con su lógica en `domain/` y pruebas). Ronda de diseño (D-44): **tablilla de madera** con la veta real (RF-14, sin el zoom), el plano pintado con la madera elegida, las categorías como dibujos a escala, la cota bajo cada tarjeta y las preguntas frecuentes de cada mueble, generadas desde sus datos. El zoom de fotos (RF-15) sigue en el B8 (D-38). Composición del frente en los datos (D-42) e imágenes de los muebles generadas con IA (D-43).
**Terminado cuando:** RF-01 a RF-04 y la parte de la ficha de RF-13 y RF-14 cumplen su criterio, y ninguna página tiene scroll horizontal a 360 px. ☑ *(13-dic, PR #11: catálogo y categorías con filtro por madera sin Preact, ficha en dos columnas con galería, tablilla con la veta real, precio por madera y la lámina "Medidas y espacio" pintada con la madera elegida; preguntas de cada mueble desde sus datos; JSON-LD `Product`; las 24 imágenes generadas con IA. e2e del filtro, la ficha y la navegación, y ninguna página con scroll horizontal a 360 px con el texto al 100 % y al 130 %. El 14-dic se fusionaron las actualizaciones de Dependabot #12 y #13: Astro 7.5.0 y Lighthouse CI 13.)*

## B5 · Cotizador — `feat/quote-form`
**Herramientas:** frontend-design → Playwright MCP → web-design-guidelines.
**Incluye:** isla `QuoteForm` por pasos, preselección por `?mueble=`, el plano de medidas en vivo en el paso de medidas, validación accesible, vista previa como nota de pedido, diálogo de modo demo y `wa.me`; e2e de punta a punta. Desde el 14-dic (D-45 a D-48): la ficha lleva al cotizador la madera y el tamaño elegidos; la lámina del B4 (`PlanSheet`) en el paso de madera y tamaño; las medidas del espacio por la URL para el B6; el enlace a la ficha en el mensaje; la tela de los muebles tapizados; pensado para adultos mayores (campos grandes, el botón "atrás" vuelve al paso anterior y el borrador no se pierde); sin el botón flotante de WhatsApp en `/cotizar`. Desde el 14-dic (D-49): la foto del mueble del paso 2 al 5, la tablilla con la veta real y "Ver la madera de cerca", el rango de "Otra medida" por mueble (con la sugerencia de otro mueble y el proyecto a medida), la casilla de asesoría con las medidas y el enlace de la ficha a "Otra medida".
**Terminado cuando:** RF-05 a RF-08 cumplen su criterio. ☑ *(PR #15; después, el PR #17 separó el acabado en tono y protección, D-51)*

## B5.1 · El recorrido en el celular — `feat/mobile-journey`
**Por qué:** en pruebas sin ayuda en el celular (17-dic) con tres personas (de unos 22, 50 y 60 años), las dos mayores no encontraron el botón para avanzar en el cotizador, no distinguieron qué se podía tocar y perdieron el mueble al usar el "Cotizar" del pie. La auditoría móvil del mismo día lo explicó (D-52 a D-54).
**Herramientas:** frontend-design → Playwright MCP (360, 390, 1366 × 768, 1920 × 1080 y 2560 × 1440) → web-design-guidelines.
**Incluye:** la barra fija "Siguiente" del cotizador en el celular, "Paso 2 de 5: madera y tamaño" con el enlace "Paso anterior" y las medidas del espacio plegadas (D-52); "Cotizar" que conserva el mueble y el cotizador que abre en el paso 2 desde la ficha (D-53); la regla de lo que se toca en el código: tarjeta entera como enlace con sus puestos, enlaces siempre subrayados y cifras fuera del dibujo en `grafito` (D-54); el catálogo en el celular: categorías subrayadas cuya página abre en la franja, con la elegida a la vista y la línea de resultados (D-58); e2e del recorrido.
**Terminado cuando:** desde la ficha y desde cero, el cotizador se completa en el celular sin buscar el botón (siempre en la barra), ningún "Cotizar" pierde el mueble, `pnpm verify` pasa, al tocar una categoría en el celular se ven en la primera pantalla la elección y los primeros muebles, ninguna página tiene scroll horizontal a 320 px ni con el zoom al 200 % (WCAG 1.4.10). El texto al 200 % pasa al B5.2. ☑ *(PR #18)*

## B5.2 · La lámina y las medidas en el celular — `feat/plan-sheet-mobile`
**Herramientas:** frontend-design → Playwright MCP → web-design-guidelines.
**Incluye:** **primero, el menú del encabezado con la letra grande** (texto al 200 %, WCAG 1.4.4): hoy "Catálogo · A medida · El taller" y "Cotizar" se salen de la pantalla y obligan a desplazarse de lado; deben pasar a otra línea. Es prioridad porque muchos adultos mayores usan la letra grande en el celular. Después, el dibujo fijo arriba de la lámina en el celular mientras se eligen sus opciones, con reglas para el teclado abierto; medidas en metros o centímetros con coma o punto; nombres de las medidas según el tipo de mueble; el espacio también en metros; la cota que se escribe, resaltada; sillas y bancas en la planta de los comedores (campo `seating`); el aviso `aria-live` del dibujo y la instrucción de la lámina en 17 px. Decisiones: la lámina a la vista y el teclado (D-55), las medidas en metros con nombres según el mueble (D-56) y las sillas y bancas (D-57). Segunda ronda, antes del PR: la lámina más simple (D-59), la madera en las superficies del dibujo (D-60), el PC con la categoría y el dibujo a la vista (D-61) y un cotizador que no pierde a la persona (D-62).
**Terminado cuando:** con el texto al 200 % ninguna página tiene scroll horizontal a 390 px (e2e); al cambiar la madera, el tamaño, la puerta o una medida en el celular, el dibujo se ve sin desplazarse; con el teclado abierto, el campo queda visible (prueba en un celular real); `pnpm verify` pasa. ☑ *(PR #19)*

## B6a · Inicio y El taller — `feat/b6a-inicio-taller`
**Por qué:** en pruebas, una persona cayó en el Inicio "en construcción" y no supo qué hacer (D-63). El B6 se divide (D-66).
**Herramientas:** frontend-design → Playwright MCP (360, 390, 1366 × 768, 1920 × 1080, 2560 × 1440, zoom y letra al 200 %) → web-design-guidelines.
**Incluye:** Inicio con las categorías en la primera pantalla del celular, los destacados, el proceso como cota encadenada, trabajos, testimonios y la franja de ubicación (D-63); la animación "del plano al mueble" (D-64); El taller con la historia, la madera legal, la galería, el mapa del pueblo con datos de OpenStreetMap y los envíos (D-65); las fotos reales del taller y los trabajos con su crédito (D-66); las categorías en el pie.
**Terminado cuando:** las dos páginas están completas en los cinco tamaños, sin scroll horizontal con el zoom y la letra al 200 %, con 0 errores de axe y `pnpm verify` en verde. ☑ *(PR #20, issue #21)*

## B6b · A medida y el menú del celular — `feat/b6b-a-medida`
**Herramientas:** frontend-design → Playwright MCP (360, 390, 1366 × 768, 1920 × 1080, 2560 × 1440, zoom y letra al 200 %, teclado en el asistente) → web-design-guidelines.
**Incluye:** A medida con los tres proyectos, más trabajos, el proceso con tiempos, la guía de maderas y las preguntas (D-68); el **asistente del proyecto a medida** dentro del cotizador, con `?proyecto=` desde A medida (D-67); el **menú "☰ Menú" del celular** (D-69); las imágenes nuevas de los trabajos y A medida, generadas con IA, en una **galería editorial que se amplía al tocarla** (D-70); el **mapa de El taller que se puede tocar** (D-71). Si alcanza, al final: **"¿Qué tamaño te cabe?"** (RF-13, D-44), reutilizando `domain/space-fit.ts` y `domain/fit-plan.ts`.
**Terminado cuando:** A medida está completa en los cinco tamaños; el asistente se completa con teclado y en el celular, y "Cuéntanos tu proyecto a medida" conserva D-62; el menú atrapa el foco y se cierra con Escape y con Atrás; ninguna página tiene scroll horizontal con el zoom ni con la letra al 200 %; 0 errores de axe y `pnpm verify` en verde. ☑ *(PR #23, issue #22)*

## B6c · Precios de referencia y navegación del celular — `feat/precios`
**Por qué:** la gente mira primero el precio y, si no lo ve, se va; además, la demo debe mostrarle a una mueblería real cómo se verían sus precios publicados. Cierra P-01 (D-72). En el celular, las secciones deben verse sin abrir el menú (D-73).
**Herramientas:** frontend-design → Playwright MCP (360, 390, 1366 × 768, 1920 × 1080, 2560 × 1440) → web-design-guidelines.
**Incluye:** el **precio "desde" por madera** de los 16 muebles, con su tabla y fuentes en `CONTENIDO.md` §6 (D-72): en la tarjeta (sigue al filtro de madera), en la ficha (cambia con la madera, también sin JavaScript), en el paso 2 del cotizador, en el resumen y en el mensaje de WhatsApp, marcado como precio de referencia; los proyectos a medida siguen "A cotizar". La **fila de secciones** bajo el encabezado del celular (D-73); el **menú rediseñado** con Inicio, "Estás aquí", descripciones y submenús (D-74); las migas desde Inicio; la **galería ampliada** que pasa de imagen deslizando, con las flechas del teclado y con flechas pequeñas (D-75).
**Terminado cuando:** el precio se ve con el formato colombiano en tarjeta, ficha, cotizador y mensaje, con pruebas unitarias del formato y e2e de los tres lugares; la primera fila de categorías de Inicio sigue asomando a 390 × 844 y 360 × 780 (D-63); el menú y la galería funcionan con teclado y con un toque (WCAG 2.5.1); ninguna página tiene scroll horizontal con el zoom ni con la letra al 200 %; 0 errores de axe y `pnpm verify` en verde. ☑ *(PR #24, issue #25)*

## B7 · Integración AndeanCode y mensaje de WhatsApp — `feat/agencia`
**Por qué:** esta parte le vende el servicio de AndeanCode al dueño de la mueblería; y el mensaje que recibe el taller debe bastar para responder con un precio sin volver a preguntar.
**Herramientas:** frontend-design → Playwright MCP (360, 390, 1366 × 768, 1920 × 1080, 2560 × 1440; zoom y letra al 200 %) → web-design-guidelines.
**Incluye:** las piezas de la agencia con el aspecto de Musgo (D-76): la **franja** con la X por sesión, el **panel** "Qué tiene este sitio" (popover nativo, 8 puntos), el **crédito del pie**, la **nota del modo demo** del cotizador y el **aviso de privacidad** adaptado del de Musgo del 15-dic, sin registro de visitas ni `?r=` en la v1.0 y con la guarda que impide enviar datos sin cambiar el aviso (D-77). El **mensaje de WhatsApp por secciones** y en primera persona, con "Quiero que me recomienden", y las preguntas nuevas **"¿Cómo es la entrada?"** y **"¿Para cuándo lo necesitas?"** en los muebles del catálogo (D-78).
**Terminado cuando:** RF-06, RF-08, RF-10 y RF-11 cumplen su criterio; e2e de la X por sesión, de `sessionStorage`, del panel con teclado y axe; el enlace de WhatsApp mide ≤ 1 200 caracteres en el caso típico y ≤ 2 048 en el peor; la primera fila de categorías de Inicio sigue asomando a 390 × 844 y 360 × 780 con la franja; `pnpm verify` en verde. ☑ *(PR #27, issue #26)*

## B8 · Fotos reales y créditos — `feat/real-photos`
**Antes, tú:** tener las ~35 imágenes (P-08): de las fotos, la URL de origen; de las generadas con IA (D-33), la herramienta y la fecha.
**Incluye:** reemplazar los rellenos que queden (las imágenes de los 16 muebles ya entraron en el B4, D-43; la portada entra en el B6), `alt` descriptivos, `CREDITOS.md` completo, mapa estático de OpenStreetMap con atribución, imágenes Open Graph; ninguna imagen de más de 200 KB en móvil. Con las texturas y las fotos grandes ya en el repositorio: el **zoom** de la tablilla de madera (RF-14; la tablilla entró en el B4, D-44) y el **zoom de fotos** (RF-15) (D-38). Playwright MCP al final para revisar el conjunto.
**Desde el 19-dic (D-79 a D-81):** el visor ampliable con PhotoSwipe para la ficha, los trabajos y la veta de la tablilla (con el mini-plano y el botón Atrás); la vista previa al compartir de cada página (1200 × 630, menos de 300 KB, con pruebas) y el manifiesto con los íconos del celular; los avisos de IA donde faltaban, "Foto de ejemplo" en El taller, las texturas a 1600 px, AVIF en las imágenes grandes y el peso de imágenes medido antes y después. Rama `feat/b8-imagenes`.
**Terminado cuando:** no queda ningún relleno, `CREDITOS.md` está completo, el sitio dice en un lugar visible qué imágenes son generadas con IA y RF-14 y RF-15 cumplen su criterio. ☑ *(PR #29, issue #28)*

## B9a · Pulido de diseño — `feat/b9-pulido`
**Por qué:** el sitio tenía todas sus funciones, pero en el celular y en el PC se sentía sobrecargado, y en las pruebas las personas mayores se quedaban en la primera pantalla y no leían secciones largas (D-82 a D-84).
**Herramientas:** frontend-design → Playwright MCP (320, 360, 390, 1366 × 768, 1920 × 1080 y 2560 × 1440; zoom y letra al 200 %; capturas antes y después en `.playwright-mcp/b9/`) → web-design-guidelines sobre todo `src/`.
**Incluye:** un solo momento tipográfico fuerte (H2 en 28/36) y sin bordes de color a la izquierda como adorno (D-82); lo repetido o que compite, plegado o quitado sin quitar funciones (D-82); las dos primeras pantallas de la ficha: el precio junto al nombre, la barra que se esconde mientras se ve el botón de la página y los tonos en 3 + 2 con su descripción (D-83); las palabras que no se cortan con la letra al 200 % (D-84).
**Terminado cuando:** la primera fila de categorías de Inicio sigue asomando a 390 × 844 y 360 × 780 (D-63); el precio de la ficha se ve en la primera pantalla a 390 × 844; ninguna palabra se parte a la mitad con la letra al 200 % (e2e); sin scroll horizontal a 320 px con el menú, el panel, el visor y la galería abiertos, con axe en verde; `pnpm verify` en verde. ☑ *(21-dic, PR #32, issue #31)*

## B9b · Seguridad, privacidad y rendimiento — `feat/b9-seguridad`
**Por qué:** la revisión cruzada contra Musgo (respuestas de Juan Camilo del 19-dic, fuera del repositorio) encontró que Formón no tenía CSP ni encabezados de seguridad, se dejaba indexar, cargaba la analítica al principio sin mirar las señales de privacidad y publicaba el precio de un paquete de la agencia (D-85 a D-91).
**Herramientas:** Playwright MCP (consola y capturas con el menú, el panel, el visor y el diálogo del cotizador abiertos) → web-design-guidelines sobre los archivos tocados.
**Incluye:** CSP con `security.csp` y `public/_headers` (D-85); `noindex`, `X-Robots-Tag` y `robots.txt` con los rastreadores de vista previa, Googlebot y Bingbot (D-86); la analítica después del LCP y sin GPC ni DNT (D-87); el aviso de privacidad y la línea junto al botón de WhatsApp (D-88); los textos de la agencia de Musgo y sin precios de la agencia (D-89); "IVA incluido" (D-90); `/creditos` (D-91); `SITE_URL` (D-86).
**Después, a mano:** en Workers Builds, la variable `SITE_URL` (opcional mientras sea `workers.dev`); tras el merge, revisar en el sitio publicado los encabezados (`curl -I`), que no haya cookies y la vista previa en WhatsApp.
**Terminado cuando:** `csp.spec.ts` en verde (sin violaciones de la CSP); la única petición a otro dominio es la analítica; `pnpm verify` en verde. ☑ *(21-dic, PR #34, issue #33)*

## B9 · Pulido, auditoría y lanzamiento — `chore/lanzamiento`
**Herramientas:** web-design-guidelines (auditoría completa de `src/`) → Playwright MCP (recorrido final en móvil y escritorio).
**Incluye:** recorrer el criterio de terminado de `ALCANCE.md` §8, corregir los hallazgos de la auditoría, ajustar Lighthouse, README con capturas y notas de la versión.
**Después, a mano:** merge → etiqueta `v1.0.0` y Release → Lighthouse en la URL publicada desde el celular → avisarle a Juan Camilo para la revisión cruzada (`ARQUITECTURA.md` §8.4).
**Terminado cuando:** se cumple todo `ALCANCE.md` §8. ☐ *(21-dic: la auditoría y el pulido se hicieron en B9a y B9b; este PR pone la cifra de velocidad medida en el panel (D-92), el README con capturas y las notas de la versión en `docs/VERSIONES.md`. Faltan el merge, la etiqueta `v1.0.0`, el Release y la revisión cruzada)*

---

## Lo siguiente

Después de la `v1.0.0`. Cada bloque sigue el mismo flujo (issue, rama, plan, PR) y antes de empezarlo se decide en el chat de decisiones lo que haga falta en `DECISIONES.md` y `DISENO.md`.

### B9c · El movimiento — `feat/b9c-movimiento`, se publica como `v1.1.0`
**Herramientas:** frontend-design → Playwright MCP (360, 390, 1366 × 768, 1920 × 1080 y 2560 × 1440; con y sin `prefers-reduced-motion`; CPU limitada) → web-design-guidelines.
**Incluye** (`DISENO.md` §6 v2.18, D-95 a D-101): solo CSS, SVG y JavaScript mínimo, sin GSAP (D-22); única dependencia nueva, `sharp` en desarrollo (D-100):
1. El sistema de movimiento: tres duraciones y tres curvas, y lo que ya se movía alineado con ellas.
2. Transiciones entre páginas, la foto que viaja de la tarjeta a la ficha, la raya que viaja y la precarga con *speculation rules*.
3. Las tarjetas del catálogo (la foto que se acerca y la cota resaltada) y el precio que cambia con un fundido.
4. El plano que se ajusta a las medidas nuevas, con una señal sin movimiento si se pide menos movimiento.
5. El menú y el panel que crecen desde su botón, el desenfoque en el PC y la respuesta al toque.
6. Las imágenes con su color mientras cargan.
7. El paso del cotizador con dirección.

**Terminado cuando:** con `prefers-reduced-motion` no se mueve nada; las cifras de PageSpeed Insights en el sitio publicado no bajan, medidas igual que en D-92; sin saltos de diseño (CLS 0); el foco y el botón Atrás siguen funcionando; `pnpm verify` en verde.

### `v1.2.0` · Lo que estaba anotado para después
- **"¿Qué tamaño te cabe?"** en A medida e Inicio (la parte de A medida de RF-13, D-44), reutilizando `domain/space-fit.ts` y `domain/fit-plan.ts`.
- **Miniaturas vivas en las tarjetas:** necesitan una segunda imagen por mueble (generada con IA según D-33 y registrada en `CREDITOS.md`).
- **La portada ambiciosa "del plano al mueble"**, que amplía la animación de D-64.

### Lo que depende de la agencia (sin versión)
Se hace cuando los socios lo acuerden, el mismo día en todas las demos:
- **Rastreo `?r=`** con el bloque P5 de la agencia (RF-12, P-02): el envío a la API de captura, `connect-src` en la CSP y las secciones del aviso de privacidad que vuelven en el mismo cambio.
- **Dominio propio** (P-06): solo cambia la variable `SITE_URL` (D-86).
- **WhatsApp de la agencia** (P-03): "Conversemos" deja el correo (`agencyCtaHref()`).
- **Paquete compartido `demo-kit`**: `src/agency/` sale a un paquete común de las demos, después del 12-ene.
