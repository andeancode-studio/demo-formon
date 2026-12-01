# Decisiones — Demo Formón

> Registro de las decisiones importantes y de por qué se tomaron (formato ADR ligero). Una decisión no se borra: si cambia, se agrega una nueva que la reemplace.
> Formato: **ID · fecha · decisión · alternativas descartadas · por qué**.

## Decisiones

| ID | Fecha | Decisión | Alternativas | Por qué |
|---|---|---|---|---|
| D-01 | 29-nov | El taller ficticio se llama **Formón · Taller de muebles** | La Escuadra, Veta | Corto, de oficio (el formón es la herramienta básica del ebanista); no se encontró un negocio con ese nombre en Antioquia. "Veta" ya existe como mueblería |
| D-02 | 29-nov | Estilo **campestre contemporáneo** (dirección visual en D-21) | Clásico tallado | Es lo que buscan las fincas de Llanogrande y los compradores de Medellín, el cliente que más paga |
| D-03 | 29-nov | Stack: **Astro 6 + Preact + TypeScript + Tailwind 4** | Next.js 16 (exportación estática), SvelteKit 3, Eleventy 3 | Astro está hecho para sitios de contenido: HTML estático + islas, imágenes optimizadas al construir. Next.js en modo estático pierde su optimizador de imágenes y envía React en cada página. SvelteKit 3 salió en oct-2026 (riesgo para Claude Code y para entenderlo a tiempo). Eleventy se está renombrando y no trae TypeScript ni islas |
| D-04 | 29-nov | Se permite **repetir el stack de Musgo** | "Cada demo, tecnología distinta" (criterio anterior de la agencia) | Prima la mejor herramienta para el caso. La diferencia entre demos la dan el nicho y lo que se construye |
| D-05 | 29-nov | **Sitio estático, sin backend ni base de datos**. El catálogo son archivos JSON validados con Zod | Base de datos + API; CMS en la nube | 16–50 muebles que cambian pocas veces al mes no justifican servidor, costo ni superficie de ataque. Un JSON mal escrito rompe el build y no llega a producción |
| D-06 | 29-nov | Hosting en **Cloudflare Workers con archivos estáticos** (`*.workers.dev`) | Cloudflare Pages, Vercel | Cloudflare recomienda Workers Static Assets para proyectos nuevos; la agencia ya tiene cuenta; gratis; URL de vista previa por PR |
| D-07 | 29-nov | **Node 24.22.3 LTS** (con nvm para Windows) y **pnpm 11** | Node 26, npm, pnpm 12 | Node 24 tiene soporte hasta abr-2028 y es la más probada. pnpm 11 es la línea `latest`; la 12 (reescrita en Rust) es muy reciente |
| D-08 | 29-nov | Repositorio **público** `andeancode-studio/demo-formon`, **sin licencia** (todos los derechos reservados) | Privado; licencia MIT | Sirve de portafolio, y en el plan gratis solo los repos públicos permiten proteger `main`. Sin licencia, nadie más puede reutilizar el código |
| D-09 | 29-nov | Estrategia de ramas **GitHub Flow**: `main` siempre publicable, ramas cortas `tipo/descripcion`, PR obligatorio, CI obligatorio, **squash merge**, historial lineal. **Sin aprobación obligatoria** | GitFlow (`develop`, `release`, `hotfix`); exigir aprobación de Juan Camilo | GitFlow es para equipos grandes con versiones programadas. Las demos son personales: se autorrevisa con la plantilla de PR y la vista previa en el celular |
| D-10 | 29-nov | **Código en inglés**; commits (Conventional Commits, bien explicados), documentación, textos y **rutas del sitio en español** | Todo en español; todo en inglés | El inglés en el código es el estándar para el portafolio. El público del sitio habla español, y las rutas en español ayudan al SEO local |
| D-11 | 29-nov | **Las demos son independientes.** Solo se acuerdan los componentes de la agencia (configuración, franja, panel, rastreo, privacidad, calidad mínima); ver `ARQUITECTURA.md` §8. La revisión cruzada es al final | Revisión mutua de cada PR | Cada socio es dueño de su demo; acordar solo lo que el cliente ve como "AndeanCode" evita trabajo duplicado sin frenar a nadie |
| D-12 | 29-nov | WhatsApp con **`wa.me` sin número** hasta que la agencia tenga uno, más el aviso de "modo demo" | Número personal; dejarlo sin función | No se publica un número personal en un sitio y un repo públicos. El prospecto puede enviarse el pedido a sí mismo y ver cómo llega |
| D-13 | 29-nov | **Fotos reales con licencia libre** (Unsplash, Pexels, Wikimedia Commons), registradas en `CREDITOS.md`. Placeholders solo durante el desarrollo | Placeholders; fotos de mueblerías reales; imágenes con IA | La demo vende porque el dueño se imagina su negocio. Nada de fotos de negocios reales, personas reconocibles, marcas visibles ni Unsplash+ |
| D-14 | 29-nov | Precio **"desde" por madera, como dato**; `null` = "A cotizar". Sin calculadora | Fórmula de precio | Así cotizan los talleres reales; no crea expectativas de un precio exacto |
| D-15 | 29-nov | **6 páginas**; 4 categorías × 4 muebles; cocinas, clósets y puertas van en "A medida"; "Trabajos" y "Cómo llegar" se unen en "El taller" | 20–30 productos, 8 páginas | Cabe en ~20 horas de construcción. Lo "a medida" se vende por proyecto, no como producto |
| D-16 | 29-nov | **Mapa estático** (imagen de OpenStreetMap con su crédito) + botones a Google Maps y Waze | Google Maps embebido | El embebido pone cookies y pesa mucho |
| D-17 | 29-nov | **Cloudflare Web Analytics** (sin cookies) | Google Analytics | Privacidad y RNF-05 |
| D-18 | 29-nov | El **panel de edición del catálogo no se construye**: es un extra vendible. Por defecto, el mantenimiento lo hace la agencia | Construir un panel en la demo | Fuera del tiempo disponible. Los JSON con esquema dejan listo conectar un CMS basado en Git |
| D-19 | 29-nov | **Adaptador de rastreo** con 4 eventos que no hace nada (solo consola en desarrollo) hasta que exista el módulo de la agencia | Esperar el módulo | El módulo no ha empezado; el contrato deja la demo lista para conectarlo |
| D-20 | 29-nov | Dirección: "El Retiro, Antioquia (dirección de ejemplo)", con el pin del mapa en el parque principal | Una dirección inventada exacta | Una dirección exacta inventada podría ser la de una casa o un negocio real |
| D-21 | 30-nov | Dirección visual **"el plano del taller"** (`DISENO.md` v2.0): fondo papel casi neutro, una sola familia (Archivo, con eje de ancho), azul tiza como acento y el **plano de medidas** como elemento memorable. Reemplaza la paleta y tipografía de la v1.0 | v1.0: crema + Fraunces + café | La v1.0 era la combinación que la skill frontend-design identifica como la más típica de las páginas hechas con IA. El plano sale del oficio y además ayuda a vender ("¿me cabe?") |
| D-22 | 30-nov | **Sin GSAP en la v1.** Un solo movimiento automático (la cota de la portada) y movimiento solo en respuesta a acciones, con CSS y SVG | GSAP con animaciones de scroll | Un catálogo no lo necesita; GSAP suma peso y riesgo en Lighthouse móvil. Se reserva para landings "premium" |
| D-23 | 30-nov | Flujo con las herramientas de diseño: **frontend-design** en todo bloque con interfaz, **Playwright MCP** una vez al final de cada bloque, **web-design-guidelines** antes de los PR de B4–B6 y completa en B9 | Usarlas en cada cambio; no usarlas | Calidad visual profesional sin gastar de más el plan Pro compartido |
| D-24 | 30-nov | Los **prompts de Claude Code se preparan en el chat de decisiones** al empezar cada bloque, no en `PLAN.md` | Prompts fijos en el plan | Cada prompt se ajusta a lo que haya pasado en los bloques anteriores |

## Pendientes

| ID | Pendiente | Responsable | Para cuándo | Bloquea |
|---|---|---|---|---|
| P-01 | Calibrar los precios "desde" (Instagram de 2–3 mueblerías de El Retiro) | Samuel | Antes del bloque B9 | Publicación v1.0 (mientras tanto, "A cotizar") |
| P-02 | Acordar con Juan Camilo los componentes de la agencia (`ARQUITECTURA.md` §8.1) | Samuel + Juan Camilo | 2-dic | Bloque B7 (se puede avanzar con el contrato propuesto) |
| P-03 | Número de WhatsApp Business de la agencia (SIM prepago) | Samuel + Juan Camilo | Antes de las ventas (ene-2027) | Nada en la demo |
| P-04 | Verificar "Formón" en Google Maps, Instagram y RUES | Samuel | 30-nov | Nada (si existe, se cambia el nombre en `DISENO.md`) |
| P-05 | Logo de AndeanCode en SVG (si no existe, vectorizarlo) | Samuel | Bloque B7 | Nada |
| P-06 | Dominio y subdominio de la demo | Samuel + Juan Camilo | 14–20 dic | Nada (primero `*.workers.dev`) |
| P-07 | Confirmar maderas, acabados y tiempos de fabricación realistas | Samuel | Antes del bloque B9 | Nada |
| P-08 | Escoger las ~35 fotos (lista en `DISENO.md` §6) | Samuel | 4-dic | Bloque B8 |
