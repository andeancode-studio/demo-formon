# Contenido — Demo Formón

> El modelo de datos del catálogo y el contenido de la demo. Claude Code **no inventa** contenido que no esté aquí: si falta algo, se agrega primero en este documento.
> Versión 1.1 · 2-dic-2026 · Los precios están pendientes (P-01); las maderas, los tiempos de fabricación y las medidas son provisionales (P-07).

## 1. Modelo de datos: un mueble (`src/content/muebles/<slug>.json`)

| Campo (código) | Tipo | Obligatorio | Ejemplo / regla |
|---|---|---|---|
| `slug` | string | Sí: **es el nombre del archivo**, no se escribe dentro del JSON | `comedor-clasico` (de `comedor-clasico.json`). Solo minúsculas, números y guiones simples: sin tildes, espacios ni mayúsculas |
| `name` | string | Sí | "Comedor clásico" |
| `category` | `"comedores" \| "salas" \| "alcobas" \| "auxiliares"` | Sí | Debe existir en §2 |
| `summary` | string (≤ 140 caracteres) | Sí | Para tarjetas, meta descripción y Open Graph |
| `description` | string | Sí | 2–4 frases sobre el carácter, el uso y el contexto del mueble (ver la regla de abajo) |
| `woods` | `{ wood, priceFrom }[]` (mínimo 1) | Sí | `wood` existe en §3; `priceFrom`: entero en COP o `null` ("A cotizar") |
| `finishes` | `Finish[]` (mínimo 1) | Sí | Existen en §4 |
| `sizes` | `{ label, widthCm, depthCm, heightCm }[]` | Sí (mínimo 1) | `{ "label": "6 puestos", "widthCm": 180, "depthCm": 90, "heightCm": 76 }` |
| `customSizes` | boolean | Sí | Si acepta medidas a pedido |
| `leadTimeWeeks` | `{ min, max }` | Sí | Ver §5 |
| `images` | `{ src: image(), alt }[]` (1–3) | Sí | La primera es la portada; `alt` describe la foto, no el producto en abstracto |
| `featured` | boolean | No (por defecto `false`) | Aparece en Inicio |

Validaciones extra: `slug` único: el nombre del archivo es el slug y el build falla si no está en minúsculas con guiones (`slugFromFileName()` en `src/domain/catalog.ts`, usado como `generateId` del loader), así que dos muebles no pueden compartirlo; `priceFrom` entero > 0 o `null`; `widthCm`, `depthCm` y `heightCm` enteros entre 20 y 400; `leadTimeWeeks` enteros ≥ 1 y `min ≤ max`; sin maderas, acabados ni etiquetas de tamaño repetidas dentro de un mueble. Los valores permitidos de `category`, `wood` y `finish` salen de `src/domain/catalog.ts` (el esquema no los copia).

**Un solo lugar para cada dato:** `description` no repite medidas, maderas ni acabados: la página los muestra desde `sizes`, `woods` y `finishes`, y así un cambio en los datos nunca deja un texto desactualizado. Habla del carácter, el uso y el contexto del mueble. Se permite contexto que no está en los datos, como los colchones que admite la cama o la altura de la barra para la que sirve un butaco.

**Excepción: `summary`.** Es el texto que aparece en Google (meta descripción) y en la vista previa al compartir por WhatsApp, donde no se ven los datos del mueble. Por eso puede nombrar la capacidad (puestos, puertas, "par") y las maderas, pero **nunca medidas en cm** (ni en metros). Si cambian las maderas de un mueble, se revisa su `summary`.

## 2. Categorías

| Clave | Nombre visible | Descripción corta |
|---|---|---|
| `comedores` | Comedores | Mesas y sillas para reunir a la familia, de 4 a 10 puestos |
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

Nombres descriptivos, como los usa un taller del pueblo y como los busca la gente (D-29). Precios: **pendientes (P-01)**; mientras tanto, `null` ("A cotizar"). **Todos** los muebles: los 4 acabados de §4, `customSizes: true` y `leadTimeWeeks` según su categoría (§5).

| # | Slug | Nombre | Categoría | Maderas | Destacado |
|---|---|---|---|---|---|
| 1 | `comedor-compacto` | Comedor compacto 4 puestos | comedores | pino, flor morado, nogal | |
| 2 | `comedor-clasico` | Comedor clásico | comedores | flor morado, nogal, cedro | ✅ |
| 3 | `comedor-tablon` | Comedor de tablón | comedores | flor morado, nogal, cedro | ✅ |
| 4 | `aparador` | Aparador | comedores | flor morado, nogal, cedro | |
| 5 | `sofa-madera` | Sofá de madera con cojines | salas | flor morado, nogal | ✅ |
| 6 | `poltrona` | Poltrona de descanso | salas | flor morado, nogal, cedro | |
| 7 | `mesa-centro` | Mesa de centro | salas | pino, flor morado, nogal, cedro | |
| 8 | `mueble-tv` | Mueble de TV | salas | pino, flor morado, nogal | |
| 9 | `cama-cabecero-listones` | Cama con cabecero de listones | alcobas | pino, flor morado, nogal, cedro | ✅ |
| 10 | `nochero` | Nochero de dos cajones | alcobas | pino, flor morado, nogal, cedro | |
| 11 | `escaparate` | Escaparate | alcobas | flor morado, cedro | |
| 12 | `comoda` | Cómoda de cuatro cajones | alcobas | pino, flor morado, nogal | |
| 13 | `banca-entrada` | Banca de entrada | auxiliares | pino, flor morado, nogal | |
| 14 | `consola` | Consola de pasillo | auxiliares | flor morado, nogal, cedro | |
| 15 | `biblioteca` | Biblioteca abierta | auxiliares | pino, flor morado, nogal | |
| 16 | `butacos-barra` | Butacos de barra (par) | auxiliares | pino, flor morado, nogal | |

### Tamaños (ancho × fondo × alto, en cm; provisionales, P-07)

| Slug | Tamaños |
|---|---|
| `comedor-compacto` | 4 puestos: 120 × 80 × 76 |
| `comedor-clasico` | 6 puestos: 180 × 90 × 76 · 8 puestos: 220 × 100 × 76 |
| `comedor-tablon` | 8 puestos: 240 × 100 × 76 · 10 puestos: 280 × 100 × 76 |
| `aparador` | Estándar: 160 × 45 × 85 |
| `sofa-madera` | 2 puestos: 160 × 90 × 85 · 3 puestos: 210 × 90 × 85 |
| `poltrona` | Estándar: 80 × 85 × 90 |
| `mesa-centro` | Rectangular: 110 × 60 × 42 · Cuadrada: 90 × 90 × 42 |
| `mueble-tv` | 160 cm: 160 × 45 × 55 · 200 cm: 200 × 45 × 55 |
| `cama-cabecero-listones` | Doble: 150 × 205 × 110 · Queen: 170 × 205 × 110 · King: 210 × 215 × 110 |
| `nochero` | Estándar: 50 × 40 × 55 |
| `escaparate` | 2 puertas: 100 × 60 × 200 · 3 puertas: 150 × 60 × 200 |
| `comoda` | Estándar: 100 × 45 × 90 |
| `banca-entrada` | 120 cm: 120 × 40 × 45 · 150 cm: 150 × 40 × 45 |
| `consola` | Estándar: 120 × 35 × 80 |
| `biblioteca` | 90 cm: 90 × 35 × 190 · 120 cm: 120 × 35 × 190 |
| `butacos-barra` | Barra: 40 × 40 × 75 · Mesón: 40 × 40 × 65 (medidas de **un** butaco; se venden en par) |

Notas: las camas suponen colchones colombianos (doble 140 × 190, queen 160 × 190, king 200 × 200). Los butacos "Barra" son para barras de 105–110 cm y los "Mesón" para mesones de cocina de 90 cm.

Claude Code redacta `summary` y `description` siguiendo la voz de `DISENO.md` §2, y Samuel los revisa en el PR. Hasta B8, cada mueble usa la ilustración provisional de su categoría (`src/assets/placeholders/`), hecha para este proyecto.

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

## 9. Cotizador

### Entrega (`DELIVERY_OPTIONS` en `src/domain/catalog.ts`)

| Clave | Texto visible | Pide el nombre del municipio | En el mensaje |
|---|---|---|---|
| `medellin` | Medellín | No | Entrega en: Medellín |
| `valle-aburra` | Otro municipio del Valle de Aburrá | **Sí** | Entrega en: Envigado (Valle de Aburrá) |
| `el-retiro` | El Retiro | No | Entrega en: El Retiro |
| `la-ceja` | La Ceja | No | Entrega en: La Ceja |
| `rionegro` | Rionegro | No | Entrega en: Rionegro |
| `llanogrande` | Llanogrande | No | Entrega en: Llanogrande |
| `oriente` | Otro municipio del Oriente | **Sí** | Entrega en: Guarne (Oriente) |
| `otro` | Otro | **Sí** | Entrega en: Santa Fe de Antioquia |
| `recoger` | Recojo en el taller | No | Entrega: lo recojo en el taller |

### Reglas del pedido (`src/domain/quote.ts`, D-31)

| Campo | Regla |
|---|---|
| Mueble | Un mueble del catálogo **o** "proyecto a medida" con descripción (10–500 caracteres) |
| Madera y acabado | Deben existir (§3 y §4). En un mueble del catálogo, además, estar disponibles para él. En el proyecto a medida son **opcionales** ("Por definir") |
| Medidas | Un tamaño estándar del mueble **o** medidas propias (enteros de 20 a 400 cm), estas solo si el mueble acepta `customSizes`. En el proyecto a medida son **opcionales** |
| Cantidad | Entero de 1 a 20 |
| Entrega | Una opción de la tabla anterior; las que piden el municipio exigen 2–60 caracteres |
| Nombre | 2–60 caracteres |
| Comentarios | Opcionales, máximo 500 caracteres |

Todos los textos se recortan (`trim`) antes de validar. Los mensajes de error dicen qué hacer ("Escribe tu nombre (entre 2 y 60 caracteres).").

### Mensaje de WhatsApp (aprobado el 2-dic)

Etiquetas fijas, siempre en el mismo orden; las líneas opcionales vacías no salen. Sin emojis; solo `*negrita*` de WhatsApp. Los datos de los ejemplos (nombres, precio, comentarios) son ilustrativos.

```
Hola, Formón. Quiero cotizar este mueble de su página:

*Comedor clásico*
Tamaño: 6 puestos, 180 × 90 × 76 cm (ancho × fondo × alto)
Madera: Flor morado (roble)
Acabado: Laca catalizada mate
Cantidad: 1
Precio en la página: desde $ 1.850.000
Entrega en: Llanogrande

Nombre: Laura Restrepo
Comentarios: Es para la finca, lo necesitamos antes del 15 de diciembre.

https://demo-formon.andeancode.workers.dev/catalogo/comedores/comedor-clasico
```

- Con medidas propias: `Tamaño: a medida, 200 × 95 × 76 cm (ancho × fondo × alto)`.
- "Precio en la página" solo sale si el mueble tiene precio para la madera elegida (si es `null`, no sale).

```
Hola, Formón. Quiero cotizar un *proyecto a medida*:

Clóset de tres cuerpos con puertas corredizas para la alcoba principal.

Medidas: 240 × 60 × 230 cm (ancho × fondo × alto)
Madera: Cedro
Acabado: Por definir
Cantidad: 1
Entrega en: Guarne (Oriente)

Nombre: Andrés
```
