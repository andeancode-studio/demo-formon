# Contenido — Demo Formón

> El modelo de datos del catálogo y el contenido de la demo. Claude Code **no inventa** contenido que no esté aquí: si falta algo, se agrega primero en este documento.
> Versión 1.0 · 29-nov-2026 · Los precios están pendientes (P-01) y los tiempos de fabricación son provisionales (P-07).

## 1. Modelo de datos: un mueble (`src/content/muebles/<slug>.json`)

| Campo (código) | Tipo | Obligatorio | Ejemplo / regla |
|---|---|---|---|
| `slug` | string | Sí (nombre del archivo) | `comedor-pantanillo-6` |
| `name` | string | Sí | "Comedor Pantanillo 6 puestos" |
| `category` | `"comedores" \| "salas" \| "alcobas" \| "auxiliares"` | Sí | Debe existir en §2 |
| `summary` | string (≤ 140 caracteres) | Sí | Para tarjetas, meta descripción y Open Graph |
| `description` | string | Sí | 2–4 frases |
| `woods` | `{ wood, priceFrom }[]` (mínimo 1) | Sí | `wood` existe en §3; `priceFrom`: entero en COP o `null` ("A cotizar") |
| `finishes` | `Finish[]` (mínimo 1) | Sí | Existen en §4 |
| `sizes` | `{ label, widthCm, depthCm, heightCm }[]` | Sí (mínimo 1) | "6 puestos · 180 × 90 × 76 cm" |
| `customSizes` | boolean | Sí | Si acepta medidas a pedido |
| `leadTimeWeeks` | `{ min, max }` | Sí | Ver §5 |
| `images` | `{ src: image(), alt }[]` (1–3) | Sí | La primera es la portada; `alt` describe la foto, no el producto en abstracto |
| `featured` | boolean | No (por defecto `false`) | Aparece en Inicio |

Validaciones extra: `slug` único; `priceFrom` > 0 o `null`; `widthCm`, `depthCm` y `heightCm` entre 20 y 400; `leadTimeWeeks.min ≤ max`.

## 2. Categorías

| Clave | Nombre visible | Descripción corta |
|---|---|---|
| `comedores` | Comedores | Mesas y sillas para reunir a la familia, de 4 a 8 puestos |
| `salas` | Salas | Sofás, poltronas y mesas en madera maciza |
| `alcobas` | Alcobas | Camas, nocheros, escaparates y cómodas |
| `auxiliares` | Auxiliares | Bancas, consolas, bibliotecas y butacos |

**A medida (página aparte, no catálogo):** cocinas integrales, clósets y vestieres, puertas.

## 3. Maderas (provisional, P-07)

| Clave | Nombre visible | Muestra (color de referencia) | Descripción corta | Precio relativo |
|---|---|---|---|---|
| `pino-patula` | Pino pátula inmunizado | `#D9B98C` | Clara y liviana; la opción más económica. Inmunizada contra insectos y humedad | $ |
| `flor-morado` | Flor morado (roble) | `#B88A5E` | Veta marcada y tono cálido; muy usada en comedores y alcobas | $$ |
| `nogal-cafetero` | Nogal cafetero | `#8B6243` | Tono medio y veta fina; elegante y resistente | $$ |
| `cedro` | Cedro | `#9C5B3C` | Aromática, estable y fácil de tallar; tono rojizo | $$$ |

> En Colombia, "roble" y "flor morado" a menudo son la misma madera. Por eso se muestra como "Flor morado (roble)".

## 4. Acabados

| Clave | Nombre visible | Descripción |
|---|---|---|
| `natural` | Natural al aceite | Mate, deja ver la veta; se renueva fácil |
| `laca-mate` | Laca catalizada mate | Protege del agua y las manchas; ideal para comedores |
| `entintado` | Entintado (miel, nogal o wengué) | Cambia el tono de la madera sin tapar la veta |
| `patinado` | Patinado blanco hueso | Envejecido suave, estilo campestre |

## 5. Tiempos de fabricación (provisional, P-07)
Comedores y alcobas: 3–5 semanas · Salas: 4–6 semanas · Auxiliares: 2–3 semanas · A medida: según el proyecto (2–8 semanas).

## 6. Los 16 muebles

Los nombres usan veredas y sectores de El Retiro para darles identidad local. Precios: **pendientes (P-01)**; mientras tanto, `null` ("A cotizar").

| # | Slug | Nombre | Categoría | Maderas | Destacado |
|---|---|---|---|---|---|
| 1 | `comedor-don-diego-4` | Comedor Don Diego 4 puestos | comedores | pino, flor morado, nogal | |
| 2 | `comedor-pantanillo-6` | Comedor Pantanillo 6 puestos | comedores | flor morado, nogal, cedro | ✅ |
| 3 | `comedor-llanogrande-8` | Comedor Llanogrande 8 puestos (mesa de tablón) | comedores | flor morado, nogal, cedro | ✅ |
| 4 | `aparador-la-fe` | Aparador La Fe | comedores | flor morado, nogal, cedro | |
| 5 | `sofa-tabacal-3` | Sofá Tabacal 3 puestos (estructura en madera, cojinería en tela) | salas | flor morado, nogal | ✅ |
| 6 | `poltrona-normandia` | Poltrona Normandía | salas | flor morado, nogal, cedro | |
| 7 | `mesa-centro-santa-elena` | Mesa de centro Santa Elena | salas | pino, flor morado, nogal, cedro | |
| 8 | `mueble-tv-carrizales` | Mueble de TV Carrizales | salas | pino, flor morado, nogal | |
| 9 | `cama-los-salados` | Cama Los Salados (doble, queen y king) | alcobas | pino, flor morado, nogal, cedro | ✅ |
| 10 | `nochero-el-chuscal` | Nochero El Chuscal | alcobas | pino, flor morado, nogal, cedro | |
| 11 | `escaparate-pantalio` | Escaparate Pantalio | alcobas | flor morado, cedro | |
| 12 | `comoda-riberas` | Cómoda Riberas | alcobas | pino, flor morado, nogal | |
| 13 | `banca-puente-pelaez` | Banca de entrada Puente Peláez | auxiliares | pino, flor morado, nogal | |
| 14 | `consola-la-aldea` | Consola La Aldea | auxiliares | flor morado, nogal, cedro | |
| 15 | `biblioteca-el-plan` | Biblioteca El Plan | auxiliares | pino, flor morado, nogal | |
| 16 | `butacos-martin-pescador` | Butacos de barra Martín Pescador (par) | auxiliares | pino, flor morado, nogal | |

Claude Code redacta `summary` y `description` siguiendo la voz de `DISENO.md` §2, y Samuel los revisa en el PR.

## 7. Textos de la marca

**Frase principal:** Muebles en madera maciza, hechos a mano en El Retiro.
**Subtítulo:** Comedores, salas y alcobas a la medida de tu casa o tu finca. Te enviamos a Medellín y a todo el Oriente.
**Botones de la portada:** "Cotizar mi mueble" y "Ver catálogo".

**Diferenciales (Inicio):**
1. **Madera seca e inmunizada.** Para que tu mueble no se tuerza ni se pique.
2. **A tu medida.** Ajustamos tamaños, maderas y acabados a tu espacio.
3. **Entrega en Medellín y el Oriente.** Llevamos e instalamos.

**Proceso (Inicio y A medida):**
1. **Cuéntanos qué necesitas.** Por WhatsApp o en el taller, con medidas o fotos de tu espacio.
2. **Diseño y cotización.** Te enviamos el diseño y el precio final en 1–2 días hábiles.
3. **Fabricación en el taller.** Con un anticipo del 50 %. Te mandamos fotos del avance.
4. **Entrega e instalación.** Pagas el saldo al recibir.

**Preguntas frecuentes (A medida):**
- *¿Cuánto tarda mi mueble?* Entre 2 y 6 semanas según el mueble; lo a medida depende del proyecto.
- *¿Cómo se paga?* 50 % para empezar y 50 % al entregar.
- *¿Hacen envíos?* Sí, a Medellín, el Valle de Aburrá y el Oriente antioqueño. El costo depende de la distancia.
- *¿Tienen garantía?* Un año en estructura y ensambles.
- *¿Puedo ver los muebles antes?* Claro: visítanos en el taller en El Retiro.

**Testimonios (marcados "de ejemplo"):** 2, cortos, con nombre de pila y municipio (por ejemplo "Laura · Llanogrande"). Claude Code los redacta y Samuel los aprueba.

## 8. Datos del taller (ficticios)

| Dato | Valor |
|---|---|
| Nombre | Formón · Taller de muebles |
| Historia | Taller familiar fundado en 1988 por un ebanista del pueblo; hoy lo llevan sus hijos |
| Dirección | El Retiro, Antioquia (dirección de ejemplo). Pin del mapa en el parque principal |
| Horario | Lunes a viernes 8:00 a. m. – 5:30 p. m. · Sábados 8:00 a. m. – 1:00 p. m. |
| Envíos | Medellín, Valle de Aburrá, El Retiro, La Ceja, Rionegro, Llanogrande y el resto del Oriente |
| WhatsApp | Sin número (D-12) |
| Redes | No se muestran (no hay redes reales) |
