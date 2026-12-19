# Contenido — Demo Formón

> El modelo de datos del catálogo y el contenido de la demo. Claude Code **no inventa** contenido que no esté aquí: si falta algo, se agrega primero en este documento.
> Versión 2.4 · 19-dic-2026 · Los precios de referencia están en §6 (D-72, cierra P-01); las maderas, los tiempos de fabricación y las medidas son provisionales (P-07). La v1.3 trajo la revisión del catálogo con investigación (issue #8): tiempos por mueble (D-39), cedro en $$ (D-40), maderas que permiten armar juegos y la cama semidoble. La v1.4 (B4) agrega la composición del frente (D-42), las reglas de "¿Me cabe?" (§10) y las imágenes generadas con IA (D-43). La v1.5 (B5) agrega las telas (§4b, D-47), el espacio disponible y los parámetros de la URL del cotizador (§9, D-45 y D-48). La v1.6 agrega el rango de "Otra medida" y la casilla de asesoría (§9, D-49). La v1.7 separa el acabado en tono y protección y simplifica las telas (§4, §4b y §9, D-51). La v1.8 (B5.1) agrega los puestos de la tarjeta (§6, D-54) y los textos del recorrido en el celular (§9, D-52 y D-53). La v1.9 agrega la línea de resultados del catálogo (§9, D-58). La v2.0 (B5.2) agrega el campo `seating` (§1 y §6, D-57) y las medidas en metros con nombres según el mueble (§9, D-56). La v2.1 agrega la pregunta de la escala del dibujo (§7, D-59) y los textos de la lámina y del proyecto a medida (§9, D-59 y D-62). La v2.2 aclara el color de referencia del cedro a `#B3704D` por fidelidad (§3, D-60) y hace que "¿Lo hacen a otra medida?" use los nombres de las medidas de cada mueble (§7, D-56). La v2.3 (B6b) agrega A medida, el asistente del proyecto a medida y su mensaje (§9 y §11, D-67 y D-68), y las imágenes nuevas de los trabajos (§7, §8 y §11, D-70). La v2.4 agrega los precios de referencia y cómo se muestran (§3, §6, §9 y §11, D-72), la fila de secciones y el menú nuevo del celular (§11, D-73 y D-74) y los textos de la galería ampliada (§11, D-75).

## 1. Modelo de datos: un mueble (`src/content/muebles/<slug>.json`)

| Campo (código) | Tipo | Obligatorio | Ejemplo / regla |
|---|---|---|---|
| `slug` | string | Sí: **es el nombre del archivo**, no se escribe dentro del JSON | `comedor-clasico` (de `comedor-clasico.json`). Solo minúsculas, números y guiones simples: sin tildes, espacios ni mayúsculas |
| `name` | string | Sí | "Comedor clásico" |
| `category` | `"comedores" \| "salas" \| "alcobas" \| "auxiliares"` | Sí | Debe existir en §2 |
| `shape` | `"table" \| "cabinet" \| "drawers" \| "bed" \| "sofa" \| "bench" \| "shelf"` | Sí | El tipo de silueta que dibuja el plano de medidas (D-34; tabla en §6) |
| `front` | `("door" \| "open" \| { drawers: n })[]` (1–6 columnas) | No; **solo con `shape: "cabinet"`** | El frente del gabinete, de izquierda a derecha, en columnas de igual ancho: una puerta, un entrepaño abierto o una columna de `n` cajones (1–8). Sin `front`, una puerta por cada ~50 cm (D-42) |
| `lowerShelf` | boolean | No; **solo con `shape: "table"`** | La mesa lleva un entrepaño abajo, entre las patas (D-42) |
| `summary` | string (≤ 140 caracteres) | Sí | Para tarjetas, meta descripción y Open Graph |
| `description` | string | Sí | 2–4 frases sobre el carácter, el uso y el contexto del mueble (ver la regla de abajo) |
| `woods` | `{ wood, priceFrom }[]` (mínimo 1) | Sí | `wood` existe en §3; `priceFrom`: entero en COP o `null` ("A cotizar") |
| `tones` | `Tone[]` (mínimo 1) | Sí | Los tonos que ofrece el mueble; existen en §4 |
| `protections` | `Protection[]` (mínimo 1) | Sí | Las protecciones que ofrece; existen en §4. Si ofrece el blanco envejecido, debe ofrecer laca mate |
| `sizes` | `{ label, widthCm, depthCm, heightCm }[]` | Sí (mínimo 1) | `{ "label": "6 puestos", "widthCm": 180, "depthCm": 90, "heightCm": 76 }` |
| `customSizes` | boolean | Sí | Si acepta medidas a pedido |
| `leadTimeWeeks` | `{ min, max }` | Sí | Ver §5 |
| `upholstered` | boolean | No (por defecto `false`) | El mueble lleva cojines tapizados y el cotizador pide la tela (§4b, D-47). Solo el sofá y la poltrona |
| `images` | `{ src: image(), alt, source, wood }[]` (1–3) | Sí | La primera es la portada; `alt` describe la imagen, no el producto en abstracto. `source`: `"photo"`, `"generated"` (IA, D-33) o `"placeholder"`; define el pie de foto (D-35). En las generadas, el `alt` describe el mueble sin llamarlo foto. `wood`: la madera que se ve en la imagen; debe estar en `woods`. La de la portada es la que la ficha marca al abrir, para que la foto y la madera elegida coincidan |
| `seating` | `"benches"` | No; **solo con `shape: "table"`** | La planta de "Espacio que necesitas" dibuja bancas a lo largo y una silla en cada cabecera, en vez de sillas (D-57). Sin el campo, una mesa de comedor se dibuja con sillas |
| `featured` | boolean | No (por defecto `false`) | Aparece en Inicio |

Validaciones extra: `slug` único: el nombre del archivo es el slug y el build falla si no está en minúsculas con guiones (`slugFromFileName()` en `src/domain/catalog.ts`, usado como `generateId` del loader), así que dos muebles no pueden compartirlo; `priceFrom` entero > 0 o `null`; `widthCm`, `depthCm` y `heightCm` enteros entre 20 y 400; `leadTimeWeeks` enteros ≥ 1 y `min ≤ max`; sin maderas, tonos, protecciones ni etiquetas de tamaño repetidas dentro de un mueble; la `wood` de cada imagen está entre las `woods` del mueble. Los valores permitidos de `category`, `wood`, `tone` y `protection` salen de `src/domain/catalog.ts` (el esquema no los copia).

**Un solo lugar para cada dato:** `description` no repite medidas, maderas ni acabados: la página los muestra desde `sizes`, `woods`, `tones` y `protections`, y así un cambio en los datos nunca deja un texto desactualizado. Habla del carácter, el uso y el contexto del mueble. Se permite contexto que no está en los datos, como los colchones que admite la cama o la altura de la barra para la que sirve un butaco.

**Excepción: `summary`.** Es el texto que aparece en Google (meta descripción) y en la vista previa al compartir por WhatsApp, donde no se ven los datos del mueble. Por eso puede nombrar la capacidad (puestos, puertas, "par"), pero **nunca medidas en cm** (ni en metros). **Tampoco nombra las maderas:** la tarjeta y la ficha muestran las muestras desde `woods`, y la misma frase de maderas al final de cada `summary` se ve como plantilla en la cuadrícula del catálogo. Ese espacio se usa para algo propio del mueble.

## 2. Categorías

| Clave | Nombre visible | Descripción corta |
|---|---|---|
| `comedores` | Comedores | Mesas y sillas para reunir a la familia, de 4 a 10 puestos |
| `salas` | Salas | Sofás, poltronas y mesas en madera maciza |
| `alcobas` | Alcobas | Camas, nocheros, escaparates y cómodas |
| `auxiliares` | Auxiliares | Bancas, consolas, bibliotecas y butacos |

**A medida (página aparte, no catálogo):** cocinas integrales, clósets y vestieres, puertas (§11).

## 3. Maderas (provisional, P-07)

| Clave | Nombre visible | Muestra (color de referencia) | Descripción corta | Precio relativo |
|---|---|---|---|---|
| `pino-patula` | Pino pátula inmunizado | `#D9B98C` | Clara y liviana; la opción más económica. Inmunizada contra insectos y humedad | $ |
| `flor-morado` | Flor morado (roble) | `#B88A5E` | Veta marcada y tono cálido; muy usada en comedores y alcobas | $$ |
| `nogal-cafetero` | Nogal cafetero | `#8B6243` | Tono medio y veta fina; elegante y resistente | $$ |
| `cedro` | Cedro | `#B3704D` | Aromática, estable y fácil de tallar; tono rojizo | $$ (D-40) |

> **Orden dentro de cada mueble (D-72):** pino < flor morado < nogal cafetero < cedro. El nivel $$ no cambia (D-40: el flor morado, el nogal y el cedro cuestan parecido), pero dentro de él el nogal va un 4–5 % por encima del flor morado y el cedro un 9–10 %; el pino, un 22 % por debajo del flor morado.

> En Colombia, "roble" y "flor morado" a menudo son la misma madera. Por eso se muestra como "Flor morado (roble)".

> Los colores de referencia son fieles a la madera, no se eligen para que se distingan (D-60): el cedro es rojizo y más claro que el nogal cafetero, que es el café dorado más oscuro. Hasta la v2.1 el cedro era `#9C5B3C`, tan oscuro como el nogal.

## 4. Acabados: tono y protección (D-51)

El acabado son dos preguntas: **el color** (tono) y **la capa que cuida la madera** (protección). Las dos tienen la opción **"No sé, recomiéndenme"**. Las muestras pintan cada tono sobre la veta de la madera elegida; es una simulación, así que siempre van con "Es una simulación. Pide la muestra".

### Tono

| Clave | Nombre visible | Descripción | Capa de la simulación |
|---|---|---|---|
| `natural` | Natural | El color propio de la madera, sin tinte | Ninguna |
| `miel` | Miel | Dorado y cálido | `#DDB070`, multiplicar |
| `nogal` | Nogal | Café medio | `#8A6B55`, multiplicar |
| `wengue` | Wengué | Café muy oscuro, casi negro | `#3D302A`, multiplicar |
| `blanco-envejecido` | Blanco envejecido | Blanco suave que deja ver la veta, estilo campestre. Solo con laca | `#F1ECE2` al 70 %, encima |

"No sé, recomiéndenme": "Te mostramos muestras y te aconsejamos según la madera y el lugar."

### Protección

| Clave | Nombre visible | Descripción | Cuidado (preguntas de la ficha, D-44) |
|---|---|---|---|
| `aceite` | Aceite | Se ve y se siente natural. Se renueva fácil en casa | Con un paño seco o apenas húmedo, y una capa nueva de aceite una vez al año |
| `laca-mate` | Laca mate | Aguanta el agua y las manchas. La mejor para comedores | Con un paño húmedo y jabón neutro; sin alcohol ni productos abrasivos |

"No sé, recomiéndenme": "Te decimos cuál te conviene según el uso del mueble."

**Regla:** el blanco envejecido solo va con laca mate (el aceite amarillea el blanco con el tiempo). Si el cliente elige el blanco envejecido con aceite, el cotizador cambia a laca mate y le avisa: "Cambiamos a laca mate: el blanco envejecido solo se hace con laca."

## 4b. Telas de los muebles tapizados (D-47)

Solo en los muebles con `upholstered: true`. Es el tipo de tela; el color se escoge con el muestrario del taller.

| Clave | Nombre visible | Descripción corta |
|---|---|---|
| `lino` | Lino | Fresco y natural. Se arruga un poco con el uso |
| `chenille` | Chenille | Suave y gruesa. Aguanta el uso de todos los días |
| `pana` | Pana | Suave como el terciopelo, de color intenso |
| `antifluido` | Antifluido | Lo que se riega no la traspasa y se limpia fácil. Buena con niños y mascotas |

Además, la opción **"Por definir: quiero ver el muestrario"** (la tela queda vacía).

## 5. Tiempos de fabricación (provisional, P-07)

Por mueble, según cuánto trabajo lleva (D-39). Se cuentan desde que el cliente aprueba el diseño y paga el anticipo.

| Semanas | Muebles | Por qué |
|---|---|---|
| 2–3 | `banca-entrada`, `consola`, `biblioteca`, `butacos-barra`, `mesa-centro`, `nochero` | Piezas sencillas, de pocas partes |
| 3–4 | `mueble-tv`, `comoda` | Una sola pieza, con puertas o cajones |
| 3–5 | `comedor-compacto`, `aparador`, `cama-cabecero-listones`, `poltrona` | Mesa y 4 sillas; mueble con puertas y cajones; cama; una pieza tapizada |
| 4–6 | `comedor-clasico`, `comedor-tablon`, `escaparate`, `sofa-madera` | De 6 a 10 asientos (las sillas son lo más lento), un mueble de 2 m de alto o estructura más tapicería |

A medida: según el proyecto (2–8 semanas).

Referencias (talleres que fabrican sobre pedido; ninguno de El Retiro publica tiempos): Comfort Design (Medellín), "hasta 15 días hábiles" para consolas, bancas y mesas de centro · Kanna Taller de Madera (Medellín), 25 días hábiles por un comedor · Don Castor (Medellín), 40–60 días hábiles a medida "desde la aprobación del diseño". Los valores por mueble son estimados dentro de esos rangos.

## 6. Los 16 muebles

Nombres descriptivos, como los usa un taller del pueblo y como los busca la gente (D-29). Precios: los de referencia de abajo (D-72); `null` ("A cotizar") queda para un mueble nuevo mientras se calibra su precio. **Todos** los muebles: los 5 tonos y las 2 protecciones de §4, `customSizes: true` y `leadTimeWeeks` según la tabla de §5. Los muebles que se combinan en un juego comparten maderas: la alcoba completa sale en las 4 maderas, el sofá y la poltrona en las mismas tres, y el aparador en las del comedor clásico y el de tablón.

**Siluetas (`shape`, D-34):** `table` = tablero sobre patas (mesas y consola) · `cabinet` = cuerpo con puertas (una puerta por cada ~50 cm de ancho) · `drawers` = cuerpo con cajones (uno por cada ~20 cm de alto) · `bed` = cama con cabecero de listones · `sofa` = asiento, espaldar y brazos · `bench` = asiento sobre patas con travesaño (bancas y butacos) · `shelf` = biblioteca abierta con entrepaños.

| Slug | `shape` |
|---|---|
| `comedor-compacto`, `comedor-clasico`, `comedor-tablon`, `mesa-centro`, `consola` | `table` |
| `aparador`, `mueble-tv`, `escaparate` | `cabinet` |
| `nochero`, `comoda` | `drawers` |
| `cama-cabecero-listones` | `bed` |
| `sofa-madera`, `poltrona` | `sofa` |
| `banca-entrada`, `butacos-barra` | `bench` |
| `biblioteca` | `shelf` |

| # | Slug | Nombre | Categoría | Maderas | Destacado |
|---|---|---|---|---|---|
| 1 | `comedor-compacto` | Comedor compacto 4 puestos | comedores | pino, flor morado, nogal | |
| 2 | `comedor-clasico` | Comedor clásico | comedores | flor morado, nogal, cedro | ✅ |
| 3 | `comedor-tablon` | Comedor de tablón con bancas | comedores | flor morado, nogal, cedro | ✅ |
| 4 | `aparador` | Aparador | comedores | flor morado, nogal, cedro | |
| 5 | `sofa-madera` | Sofá de madera con cojines | salas | flor morado, nogal, cedro | ✅ |
| 6 | `poltrona` | Poltrona de descanso | salas | flor morado, nogal, cedro | |
| 7 | `mesa-centro` | Mesa de centro | salas | pino, flor morado, nogal, cedro | |
| 8 | `mueble-tv` | Mueble de TV | salas | pino, flor morado, nogal | |
| 9 | `cama-cabecero-listones` | Cama con cabecero de listones | alcobas | pino, flor morado, nogal, cedro | ✅ |
| 10 | `nochero` | Nochero de dos cajones | alcobas | pino, flor morado, nogal, cedro | |
| 11 | `escaparate` | Escaparate | alcobas | pino, flor morado, nogal, cedro | |
| 12 | `comoda` | Cómoda de cuatro cajones | alcobas | pino, flor morado, nogal, cedro | |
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
| `cama-cabecero-listones` | Semidoble: 130 × 205 × 110 · Doble: 150 × 205 × 110 · Queen: 170 × 205 × 110 · King: 210 × 215 × 110 |
| `nochero` | Estándar: 50 × 40 × 55 |
| `escaparate` | 2 puertas: 100 × 60 × 200 · 3 puertas: 150 × 60 × 200 |
| `comoda` | Estándar: 100 × 45 × 90 |
| `banca-entrada` | 120 cm: 120 × 40 × 45 · 150 cm: 150 × 40 × 45 |
| `consola` | Estándar: 120 × 35 × 80 |
| `biblioteca` | 90 cm: 90 × 35 × 190 · 120 cm: 120 × 35 × 190 |
| `butacos-barra` | Barra: 40 × 40 × 75 · Mesón: 40 × 40 × 65 (medidas de **un** butaco; se venden en par) |

**Puestos (D-54):** la tarjeta del catálogo y el paso 1 del cotizador dicen cuántas personas caben, sacado **solo** de las etiquetas de tamaño que tienen la forma "N puestos" (no se inventa para los demás muebles). Un tamaño: "4 puestos"; dos: "6 u 8 puestos", "8 o 10 puestos", "2 o 3 puestos"; tres o más: "4, 6 u 8 puestos". Va "u" en vez de "o" delante de un número que suena con "o" (8, 11, de 80 a 89, y 8 000 en adelante si llegara a haberlo). No se muestra si el nombre del mueble ya dice "puestos" ("Comedor compacto 4 puestos"). La función es `seatingLabel` en `src/domain/catalog.ts`, con pruebas.

Notas: las camas suponen colchones colombianos (semidoble 120 × 190, doble 140 × 190, queen 160 × 190, king 200 × 200). Los butacos "Barra" son para barras de 105–110 cm y los "Mesón" para mesones de cocina de 90 cm.

### Precios de referencia (D-72, aprobados por Samuel el 19-dic)

El "desde" de cada madera es el precio del **tamaño más pequeño** del mueble, terminado e instalado (lo que dice "¿Qué incluye el precio?", §7). En pesos, redondeados a $10.000. El taller ficticio queda por encima del piso de las tiendas grandes (Homecenter, Falabella, Éxito: muchos de sus muebles son de tablero o importados, y en oferta) y por debajo de la sala de exhibición de un taller grande de El Retiro (Muebles de Oriente, que vende la mesa y cada silla por aparte).

| Slug (tamaño del "desde") | `pino-patula` | `flor-morado` | `nogal-cafetero` | `cedro` | En qué se basa |
|---|---|---|---|---|---|
| `comedor-compacto` (4 puestos, mesa y 4 sillas) | 1.850.000 | 2.350.000 | 2.450.000 | — | Comedores de roble de 4 puestos en Mercado Libre desde $1,92 M; flor morado de 4 o 6 puestos, $1,58 M |
| `comedor-clasico` (6 puestos) | — | 3.650.000 | 3.800.000 | 3.990.000 | Homecenter Regina, flor morado, 6 puestos: $3.549.900; Éxito Camelia, flor morado: $3.990.000; Muebles de Oriente: mesa sola $1,9–5,2 M y cada silla $0,9–1,5 M |
| `comedor-tablon` (8 puestos, 2 bancas y 2 sillas) | — | 4.450.000 | 4.650.000 | 4.850.000 | Mesas de roble de 10 puestos en Mercado Libre hasta $4,98 M; las bancas cuestan menos que 6 sillas |
| `aparador` | — | 2.650.000 | 2.750.000 | 2.890.000 | Bifés de Muebles de Oriente: $3,2–3,34 M |
| `sofa-madera` (2 puestos, con cojines) | — | 3.150.000 | 3.290.000 | 3.450.000 | Unas 1,8 poltronas; Éxito Elia, 3 puestos, no macizo: $3,9 M. Estimado: pocos datos |
| `poltrona` | — | 1.750.000 | 1.820.000 | 1.900.000 | Muebles de Oriente, Poltrona Oporto: $2.120.000 (en cedro, $1.920.000, D-40); Homecenter Coleman: $1,44 M en oferta, $2,42 M sin descuento |
| `mesa-centro` (rectangular) | 690.000 | 890.000 | 930.000 | 970.000 | Mesas de centro de Muebles de Oriente: $960.000 a $2.060.000 |
| `mueble-tv` (160 cm) | 1.290.000 | 1.650.000 | 1.720.000 | — | Éxito Orbe, de MDF: $2.289.000; uno de madera maciza usado en Medellín: $850.000 |
| `cama-cabecero-listones` (semidoble) | 1.450.000 | 1.850.000 | 1.930.000 | 2.020.000 | Camas queen de pino con espaldar en Falabella: $1,42–2,0 M; Casa Líder (Medellín), Cama Bosco: $4.187.900; Muebles de Oriente, Cama Mónaco: $5,95 M |
| `nochero` | 590.000 | 750.000 | 790.000 | 820.000 | Nochero de flor morado macizo de Maderizos en Falabella: $950.000 (con la comisión de la tienda) |
| `escaparate` (2 puertas) | 2.450.000 | 3.150.000 | 3.290.000 | 3.450.000 | Unas 1,5 cómodas por la madera (2 m de alto); Homecenter, 6 puertas en MDP: $3,0 M. Estimado: pocos datos |
| `comoda` | 1.590.000 | 2.050.000 | 2.150.000 | 2.250.000 | Cómoda de roble macizo en Mercado Libre: $2.275.000; cajonero de Muebles de Oriente: $3,08 M |
| `banca-entrada` (120 cm) | 450.000 | 590.000 | 620.000 | — | Bancas de Muebles de Oriente: $670.000–900.000 |
| `consola` | — | 1.250.000 | 1.300.000 | 1.360.000 | Consola de roble en Mercado Libre: $712.000; Legno Tayrona: $2,94 M; Muebles de Oriente: $2,42–2,85 M |
| `biblioteca` (90 cm) | 1.190.000 | 1.550.000 | 1.620.000 | — | Estanterías de madera maciza en Falabella: $1,82–2,46 M |
| `butacos-barra` (el par) | 740.000 | 950.000 | 990.000 | — | Par de butacos de roble de Legno (Homecenter): $1.669.900; butaco de flor morado de Maderizos: $550.000 |

Investigación del 18-dic. Ningún taller de El Retiro publica precios por madera salvo Muebles de Oriente, que no dice la madera de cada mueble en sus listados. En el precio del mueble pesa más la mano de obra que la madera: por eso el pino queda un 22 % por debajo y no a la mitad (el pino aserrado cuesta cerca de la mitad del cedro por m³). Fuentes: <https://mueblesdeoriente.com/> · <https://mueblesdeoriente.com/collections/bancas> · <https://mueblesdeoriente.com/collections/mesas-de-centro> · <https://mueblesdeoriente.com/collections/bifes> · <https://www.homecenter.com.co/homecenter-co/category/cat10344/juegos-de-comedor/> · <https://www.exito.com/comedor-camelia-6-puestos-color-natural-madera-roble-flormorado-incluye-mesa-6-sillas-104865094-mp/p> · <https://www.falabella.com.co/falabella-co/shop/comedor-cedro-6-sillas> · <https://www.falabella.com.co/falabella-co/product/122853297/Base-cama-con-Espaldar-Queen-en-pino-Natura-gris-plata-160x190-cm> · <https://www.falabella.com.co/falabella-co/product/155122487/Nochero-En-Madera-Maciza-Flor-Morado-Natural/155122488> · <https://www.falabella.com.co/falabella-co/product/155108397/butaco-en-madera-maciza-flor-morado-natural> · <https://www.homecenter.com.co/homecenter-co/product/497803/poltrona-coleman-100x90x80-ecocuero-negro/497797/> · <https://www.homecenter.com.co/homecenter-co/k/butaco-alto-para-barra> · <https://listado.mercadolibre.com.co/mesa-comedor-en-madera-maciza> · <https://listado.mercadolibre.com.co/comoda> · <https://casalider.co/collections/mesas-de-comedor> · <https://www.exito.com/mueble-tv-orbe-50x160x42-124189665/p> · <https://www.exito.com/sofa-3-puestos-elia-cafe-124189516/p> · <https://www.falabella.com.co/falabella-co/shop/estante-biblioteca> · <https://www.falabella.com.co/falabella-co/product/148256169/Consola-Tayrona-Legno-Colombia> · <https://listado.mercadolibre.com.co/muebles-recibidores-industriales> · <https://oneestimate.ai/en/blog/precios-materiales-construccion-colombia-2026>

**Cómo se muestra el precio (D-72).** Formato colombiano sin espacio tras el signo: **"Desde $1.850.000"** (`formatCop` en `src/domain/money.ts`). Una sola cifra por lugar, en cifras condensadas `grafito`; nada de tachados ni "ofertas".

| Dónde | Texto |
|---|---|
| Tarjeta del catálogo | "Desde $1.850.000": el más bajo del mueble; con el filtro de una madera, el de esa madera. Sin más texto |
| Ficha, bajo el precio (cambia con la madera elegida) | "Precio de referencia. El final depende de la madera, la medida y el acabado." |
| Cotizador, paso 2, junto a cada madera | "desde $3.650.000" |
| Cotizador, "Tu pedido" (PC) y la franja "Tu mueble" (celular) | "Precio de referencia" · "Desde $3.650.000"; con cantidad mayor que 1, "Desde $3.650.000 cada uno"; con "Otra medida", "Desde $3.650.000 en el tamaño estándar" |
| Cotizador, proyecto a medida ("Tu pedido") | "Precio" · "A cotizar: lo calculamos con tus medidas y te lo enviamos en 1 a 2 días hábiles." |
| A medida, bajo "¿Qué quieres hacer?" | "Cada proyecto se cotiza aparte: te enviamos el diseño y el precio en 1 a 2 días hábiles." |

**Composición (D-42), para que el plano coincida con las imágenes:**

| Slug | Campo |
|---|---|
| `aparador` | `"front": ["door", "door", { "drawers": 3 }]`: 2 puertas y una columna de 3 cajones |
| `mueble-tv` | `"front": ["door", "open", "door"]`: un entrepaño abierto entre 2 puertas |
| `mesa-centro` | `"lowerShelf": true`: entrepaño abajo |
| `comedor-tablon` | `"seating": "benches"`: dos bancas a lo largo y una silla en cada cabecera (D-57) |

Claude Code redacta `summary` y `description` siguiendo la voz de `DISENO.md` §2, y Samuel los revisa en el PR. **Imágenes (D-43):** las de los 16 muebles son generadas con IA (Gemini), una por mueble y tres en los 4 destacados, en `src/assets/muebles/` y registradas en `CREDITOS.md`.

## 7. Textos de la marca

**Frase principal:** Muebles en madera maciza, hechos en El Retiro. (Sin "a mano": se pidió quitarlo.)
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

**Preguntas de cada mueble (ficha, D-44; `src/domain/furniture-faq.ts`).** Se arman desde los datos del mueble; no se escriben a mano. Aprobadas por Samuel el 12-dic:
- *¿Cuánto tarda en estar listo?* Los tiempos del mueble (§5), "desde que apruebas el diseño y pagas el anticipo. Mientras tanto te mandamos fotos del avance."
- *¿Qué incluye el precio?* "El mueble terminado, en la madera y el acabado que elijas, y la instalación. Llevamos a Medellín, el Valle de Aburrá y el Oriente antioqueño; el envío depende de la distancia y va en la cotización."
- *¿Lo hacen a otra medida?* Si acepta `customSizes`, con los nombres de las medidas de ese mueble (D-56) y el rango de cada una (D-49); en un comedor: "Sí. En el cotizador eliges "Otra medida" y escribes el largo (entre 110 y 310 cm), el ancho (entre 80 y 120 cm) y el alto (entre 70 y 80 cm). Te enviamos el diseño y el precio en 1 a 2 días hábiles. Si necesitas algo más grande o distinto, cuéntanos tu proyecto a medida." (en una cama: el ancho, el largo y el alto; contra la pared: el ancho, el fondo y el alto). Si no: "Este mueble se hace en los tamaños de esta página. Si necesitas otra cosa, cuéntanos tu proyecto en A medida."
- *¿Cómo cuido la madera?* "Límpiala según la protección.", una frase por cada protección del mueble (§4, columna Cuidado), "En todos, evita el sol directo de todo el día y el agua encharcada."; si se hace en pino: "El pino ya viene inmunizado contra insectos y humedad."; en los comedores: "En la mesa, usa individuales bajo las ollas calientes y seca lo que se riegue."
- *¿Cómo se paga?* y *¿Tiene garantía?*: las respuestas de las preguntas de A medida.
- *¿El dibujo está a escala?* (D-59, en todas las fichas, al final): "Sí. Lo que ves de frente está a escala. Lo que va hacia atrás se dibuja más corto para que veas el mueble completo; las medidas escritas son las reales. La línea punteada muestra todo el espacio que ocupa."

**Testimonios (marcados "de ejemplo"):** 2, cortos, con nombre de pila y municipio. Redactados por Claude Code (B6a) y aprobados por Samuel el 18-dic:
- "Les mandé las medidas del comedor por WhatsApp y me iban enviando fotos del avance. Llegó a la finca antes de diciembre." · Luz Marina, Llanogrande
- "Fuimos al taller a ver las maderas y escogimos el cedro para la cama. Quedó exacta para nuestra alcoba." · Jorge, Rionegro

**Inicio (B6a, D-63):**
- Portada: la nota de la foto dice "Comedor clásico, 6 puestos" (enlace a su ficha) y el pie, "Imagen ilustrativa generada con IA".
- Categorías: "¿Qué mueble buscas?"; cada tarjeta, el nombre, la descripción de §2 y "4 muebles". Debajo, "Ver todo el catálogo (16 muebles)".
- Destacados: "Muebles destacados".
- Diferenciales: "Por qué comprar en Formón".
- Proceso: "Así hacemos tu mueble", con la duración de cada paso: "Hoy", "1–2 días hábiles", "2–6 semanas" y "El día de la entrega". Botón "Cotizar mi mueble".
- Trabajos: "Lo que no está en el catálogo, lo hacemos a medida" y "Somos un taller de tradición y también hacemos diseños modernos: cocinas, clósets, puertas y muebles para la finca o el apartamento."; los trabajos (§11): "Cocina abierta con isla", "Puerta principal pivotante" y "Cama de plataforma con cabecero de esterilla", con "De ejemplo". Enlace "Ver lo que hacemos a medida".
- Testimonios: "Lo que dicen nuestros clientes".
- Ubicación: "Visítanos en El Retiro" y "Ven a ver las maderas y los muebles en el taller, o escríbenos y te respondemos por WhatsApp."; botón "Escríbenos por WhatsApp" y enlace "Cómo llegar al taller".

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
| Coordenadas del pin | 6.05735, −75.50265: centro del "Parque Municipio de El Retiro" en OpenStreetMap (D-65) |
| Aviso del pie (RNF-08, D-33) | Formón es un taller ficticio: una demo de AndeanCode. Las imágenes de los muebles son ilustrativas, generadas con IA. |

### El taller (B6a)

- **Título y entradilla:** "El taller" · "Un taller familiar en El Retiro desde 1988."
- **Historia:** "Formón empezó en 1988, cuando un ebanista del pueblo abrió su propio taller en El Retiro, un municipio con larga tradición de ebanistas. Hoy lo llevan sus hijos." · "Cada mueble se hace por encargo y en madera maciza: lo dibujamos, marcamos la madera, la cortamos y lo armamos aquí, en el taller."
- **Madera legal (D-66):** título "Madera legal". "Compramos la madera solo en depósitos que la venden con su salvoconducto, el permiso que demuestra que se cortó y se transportó con autorización. El cedro es una especie protegida: por eso solo lo compramos con esos permisos." Nota secundaria: "El cedro está en el Apéndice II de CITES, el acuerdo internacional que controla el comercio de especies protegidas."
- **Galería:** "Trabajos del taller": los 6 de §11 ("Cocina abierta con isla", "Aparador moderno", "Escalera flotante", "Cama de plataforma con cabecero de esterilla", "Vestier con puertas de listones" y "Puerta principal pivotante"), cada uno con "De ejemplo".
- **Visítanos:** el horario de arriba; "Cómo llegar": "Desde Medellín, por la vía Las Palmas, en cerca de una hora en carro."; nota del mapa: "El taller es ficticio: el pin marca el parque principal de El Retiro."; botones "Cómo llegar" (Google Maps), "Abrir en Waze" y "Ver en OpenStreetMap".
- **Envíos:** "Hacemos envíos a" con los municipios de arriba y "El envío depende de la distancia y va en la cotización."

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
| Madera | Debe existir (§3). En un mueble del catálogo, además, estar disponible para él. En el proyecto a medida es **opcional** ("Por definir") |
| Tono y protección | **Opcionales** ("No sé, recomiéndenme"). Si se eligen, deben existir (§4) y, en un mueble del catálogo, estar disponibles para él. El blanco envejecido con aceite da el error "El blanco envejecido solo se hace con laca. Elige laca mate." (el cotizador lo evita cambiando a laca mate) |
| Tela | Solo en los muebles tapizados (§4b) y **opcional** ("Por definir"). En los demás muebles y en el proyecto a medida no se pide |
| Medidas | Un tamaño estándar del mueble **o** medidas propias, estas solo si el mueble acepta `customSizes` y dentro de su rango (D-49, `domain/custom-size.ts`): "Escribe el ancho entre 110 y 310 cm." seguido de "Para 340 cm te sirve el Comedor de tablón con bancas." si otro mueble de la categoría la cubre, o de "Si necesitas otra medida, cuéntanos tu proyecto a medida.". En el proyecto a medida son **opcionales** (enteros de 20 a 400 cm) |
| Espacio disponible | **Opcional:** el largo de la pared y el espacio al frente (en comedores, el largo y el ancho del comedor), de 50 a 1000 cm, en metros o en centímetros (D-56). Se puede dar solo uno de los dos |
| Cantidad | Entero de 1 a 20 |
| Entrega | Una opción de la tabla anterior; las que piden el municipio exigen 2–60 caracteres |
| Nombre | 2–60 caracteres |
| Comentarios | Opcionales, máximo 500 caracteres |

Todos los textos se recortan (`trim`) antes de validar. Los mensajes de error dicen qué hacer ("Escribe tu nombre (entre 2 y 60 caracteres).").

### La URL del cotizador (D-45)

| Parámetro | Ejemplo | Qué hace |
|---|---|---|
| `mueble` | `comedor-clasico` | Elige el mueble y abre en el paso 2. Si no existe, se ignora |
| `madera` | `flor-morado` | Elige la madera, si el mueble la ofrece. Sin ella, la de la imagen principal |
| `tamano` | `8 puestos` | Elige el tamaño por su etiqueta, si existe. `otra-medida` elige "Otra medida" si el mueble la acepta (D-49). Sin él, el primero |
| `espacio-ancho`, `espacio-fondo` | `320` | Llenan "Medidas de tu espacio" (D-48). Un valor fuera de 50–1000 se ignora |

La ficha arma el enlace "Cotizar este mueble" con la madera y el tamaño que el cliente tiene elegidos; en la ficha, el "Cotizar" del encabezado y el del pie usan el mismo enlace (D-53). Con `mueble`, el cotizador abre **como mínimo en el paso 2**, aunque el borrador guardado ya tenga ese mueble; si el borrador iba más adelante con el mismo mueble, sigue donde iba. "¿Qué tamaño me cabe?" (B6) usará `espacio-ancho` y `espacio-fondo`.

### Textos del recorrido en el celular (D-52 a D-54)

Palabras del cliente, no del taller: "muestra", no "tablilla"; "el lugar", no "el vano".

| Dónde | Texto |
|---|---|
| Barra fija del cotizador, pasos 1 a 4 | Botón "Siguiente" y, debajo, el paso que viene: "Paso 2: madera y tamaño", "Paso 3: acabado y cantidad", "Paso 4: entrega y tus datos", "Paso 5: revisar y enviar". En el proyecto a medida, el paso 2 es "Paso 2: madera y medidas" (el nombre sale de `stepTitle`, en minúscula) |
| Junto al progreso | "Paso 2 de 5: madera y tamaño" y el enlace "Paso anterior" (desde el paso 2). En el escritorio sigue "Volver al paso anterior" junto al botón |
| Lámina sin medidas (D-59) | Botón "Escribir mis medidas" en el lugar del dibujo; en el rótulo, "Medidas en centímetros: Por escribir" |
| Lámina, muestra grande de la madera (D-59) | "Así es la veta real del cedro. Tócala para verla de cerca. En el plano, el color es solo una referencia." Nombre del botón: "Ver la veta del cedro de cerca" |
| Lámina, junto al dibujo (D-59) | Interruptor "Comparar con una puerta" |
| Paso 1, al llegar desde "Cuéntanos tu proyecto a medida" (D-62) | Sobre "Cuéntanos qué necesitas": "Elegiste un proyecto a medida. Revisa lo que escribimos y agrega lo que falte." |
| Paso 2, medidas del espacio plegadas | Botón "¿Ya mediste el lugar? Agrégalo (opcional)". Abierto, el grupo sigue siendo "Medidas de tu espacio (opcional)" con su frase |
| Ficha, bajo los tonos | "Lo eliges al cotizar." |
| Ficha, celular, después de las medidas | "Ver el plano y el espacio que necesitas" (botón secundario) y "Cotizar este mueble" |
| Tarjeta y paso 1 | Los puestos (§6): "6 u 8 puestos" |
| Catálogo, bajo el filtro por madera (D-58) | Línea de resultados: "Todo el catálogo: 16 muebles" en `/catalogo`; "Comedores: 4 muebles" en una categoría; con una madera, "Comedores en cedro: 3 muebles" (la madera en minúscula). Un solo mueble: "1 mueble". Sin muebles en esa madera: "Ningún mueble de esta sección se hace en esa madera. Elige otra o mira todas." |

### Medidas en metros o centímetros (D-56)

`parseLengthCm` (`src/domain/length-input.ts`) lee lo que el cliente escribe en las medidas de "Otra medida", del proyecto a medida y del espacio:

| Escribe | Se lee | Por qué |
|---|---|---|
| `2,5` · `2.5` · `2,5 m` · `2,50 mts` | 250 cm | Con coma o punto y hasta dos decimales; "m", "mt", "mts", "metro(s)" |
| `3` | 300 cm | Sin unidad, 10 o menos son metros (ningún mueble ni espacio mide 10 cm) |
| `250` · `250 cm` | 250 cm | Sin unidad y más de 10, centímetros enteros; "cm", "centímetro(s)" |
| (vacío) | vacío | Cada pantalla decide si falta o es opcional |

| Escribe | Error |
|---|---|
| `abc` | "Escribe {la medida} con números: en metros (2,5) o en centímetros (250)." |
| `-3` | "Escribe {la medida} sin el signo menos." |
| `0` | "{La medida} no puede ser 0: escríbelo en metros (2,5) o en centímetros (250)." (todos los nombres son masculinos: "el largo", "el espacio al frente") |
| `10,5` · `250,5 cm` | "Los centímetros van sin decimales. Si son metros, agrega «m» (10,5 m)." |
| `2,555` · `1.000` | "Escribe {la medida} en centímetros sin puntos (1000) o en metros con hasta dos decimales (2,55)." |

Después de leerla, cada pantalla revisa el rango con los mensajes de siempre ("Escribe el largo entre 110 y 310 cm."). Al salir de un campo escrito en metros, debajo: **"Entendimos 2,5 m = 250 cm"** (`aria-live`). Encima de los campos: "Escríbelas en metros (2,5) o en centímetros (250)."

**Nombres de las medidas según el mueble** (`measureNames` en `src/domain/measure-names.ts`):

| Mueble | `widthCm` | `depthCm` | `heightCm` | En el rótulo y el mensaje |
|---|---|---|---|---|
| Mesa de comedor y mesa de centro (`table` de `comedores` o `salas`) | Largo · "de punta a punta" | Ancho | Alto | largo × ancho × alto |
| Cama (`bed`) | Ancho · "de lado a lado, como el colchón" | Largo · "de la cabecera a los pies" | Alto | ancho × largo × alto |
| El resto, consola incluida, y el proyecto a medida | Ancho | Fondo · "de la pared hacia adelante" | Alto | ancho × fondo × alto |

**El espacio:** "Largo de la pared" y "Espacio al frente" con la ayuda "De la pared hacia adelante, hasta donde puede llegar el mueble"; en las mesas de comedor, que van en el centro, "Largo del comedor" y "Ancho del comedor" (el aparador va contra la pared y usa los primeros; `spaceNames` en el mismo archivo). Las cifras del espacio en la página llevan también los metros: "360 × 270 cm (3,6 × 2,7 m)" (un decimal si alcanza, dos si hace falta; sin ceros de más).

### Modo demo (RF-08, D-48)

Le habla al dueño del negocio, en "usted":
- **Título:** Así le llega el pedido al taller
- **Texto:** En su sitio, este pedido le llega directo a usted. Aquí puede enviárselo a usted mismo para ver cómo llega.
- **Botones:** "Abrir WhatsApp" y "Volver al pedido".

### Mensaje de WhatsApp (aprobado el 2-dic)

Etiquetas fijas, siempre en el mismo orden; las líneas opcionales vacías no salen. Sin emojis; solo `*negrita*` de WhatsApp. Los datos de los ejemplos (nombres, precio, comentarios) son ilustrativos.

```
Hola, Formón. Quiero cotizar este mueble de su página:

*Comedor clásico*
Tamaño: 6 puestos, 180 × 90 × 76 cm (largo × ancho × alto)
Espacio disponible: 320 × 400 cm (largo × ancho del comedor)
Madera: Flor morado (roble)
Tono: Miel
Protección: Laca mate
Cantidad: 1
Precio de referencia: desde $3.650.000
Entrega en: Llanogrande

Nombre: Laura Restrepo
Comentarios: Es para la finca, lo necesitamos antes del 15 de diciembre.

https://demo-formon.andeancode.workers.dev/catalogo/comedores/comedor-clasico
```

- **Los nombres de las medidas son los del mueble (D-56):** `(largo × ancho × alto)` en el comedor y la mesa de centro, `(ancho × largo × alto)` en la cama y `(ancho × fondo × alto)` en el resto y en el proyecto a medida.
- Con medidas propias: `Tamaño: a medida, 200 × 95 × 76 cm (largo × ancho × alto)`. Si el cliente marcó la casilla, debajo: `Quiero que me asesoren con las medidas.` (D-49). Con la casilla, las medidas que falten salen por definir: `Tamaño: a medida, por definir` o `Tamaño: a medida, largo 300 cm; lo demás por definir` (D-50).
- Tono y protección: si el cliente no eligió uno, `Tono: Que el taller me recomiende` (o `Protección: …`); si no eligió ninguno de los dos, una sola línea: `Acabado: Que el taller me recomiende` (D-51).
- En los muebles tapizados, después de la protección: `Tela: Lino` o `Tela: Por definir`.
- "Espacio disponible" solo sale si el cliente lo dio, siempre en centímetros: `320 × 400 cm (largo de la pared × espacio al frente)`, `320 cm de largo de la pared` o `400 cm de espacio al frente`; en comedores, `320 × 400 cm (largo × ancho del comedor)`, `320 cm de largo del comedor` o `400 cm de ancho del comedor` (D-56). Va después del tamaño (en el proyecto a medida, después de "Medidas").
- El enlace a la ficha va al final, para que WhatsApp muestre la vista previa con la imagen del mueble (solo en los muebles del catálogo).
- "Precio de referencia" (D-72) solo sale si el mueble tiene precio para la madera elegida (si es `null`, no sale). Es el "desde" de esa madera; con cantidad mayor que 1 agrega `cada uno` (`Precio de referencia: desde $3.650.000 cada uno`) y con medidas propias, `en el tamaño estándar` (con las dos: `desde $3.650.000 cada uno, en el tamaño estándar`). El proyecto a medida no lleva precio: se cotiza aparte.

Proyecto a medida (D-67). Las líneas sin dato no salen; el estilo y el diseño sin elegir dan una sola línea, `Diseño: Que el taller me recomiende`; la madera sin elegir, `Madera: Que el taller me recomiende`; "Para cuándo" solo sale si el cliente eligió una fecha, y "Cantidad" solo en las puertas:

```
Hola, Formón. Quiero cotizar un *proyecto a medida*: una cocina.

Forma: en L
Medidas: pared 1 de 320 cm; pared 2 de 240 cm; alto hasta el techo de 240 cm
Estilo: Moderno
Diseño: puertas lisas
Madera: Flor morado (roble)
Para cuándo: En uno o dos meses
Entrega en: Llanogrande

Nombre: Andrés

Puedo mandarles fotos del espacio por este chat.
```

- Cada medida dada sale como `nombre de N cm`, separadas por punto y coma; en el clóset, `pared de 300 cm; alto hasta el techo de 240 cm`. Sin medidas: `Medidas: por definir`. En la puerta: `Va: da a la calle`, `Medidas del hueco: 100 × 220 cm (ancho × alto)` (o `ancho de 100 cm` si falta una) y `Cantidad: 2`. El diseño va en minúscula: `Diseño: puertas corredizas`, `Diseño: con tableros`. En "Otro mueble", la descripción va en su propio párrafo (como antes) y las medidas, `240 × 60 × 230 cm (ancho × fondo × alto)` si están las tres, o `ancho 240 cm; lo demás por definir`.

## 10. Holguras: "Espacio que necesitas" y "¿Qué tamaño me cabe?" (RF-13, D-44)

El espacio libre que conviene dejar alrededor del mueble para usarlo, por tipo de silueta. **Confirmadas por Samuel (6-dic).** Donde ninguna fuente da el número exacto del mueble, el valor se tomó del caso más parecido y la columna lo dice.

| `shape` | A cada lado | Al frente | Fuente |
|---|---|---|---|
| `table` (comedor) | 90 cm para correr las sillas y pasar (mínimo 75) | 90 cm | Idealista: 80–90 cm del borde a la pared, 1,20 m ideal; Pia Capdevila (interiorista): 75–80 cm, 90 cm si es zona de paso; Room & Board: 36 in (91 cm) |
| `table` (mesa de centro, consola) | — | 45 cm al sofá (mesa de centro); 60 cm (consola) | Mesa de centro: Idealista y ¡Hola!: 40–50 cm entre el sofá y la mesa de centro. Consola: valor propio, igual al frente de puertas y cajones |
| `bed` | 60 cm (mínimo 56) | 60 cm al pie | Arquitecto en El Cronista: 60–75 cm en cada lateral; ¡Hola!: 60–80 cm; BoConcept: ~56 cm a los lados y al pie |
| `cabinet` (puertas) | — | 60 cm para abrir las puertas y acceder | ¡Hola!: 60 cm delante del armario |
| `drawers` | — | 60 cm para abrir los cajones | Idílica (diseño de muebles de dormitorio): frente a cajones y puertas, paso libre; se usan los 60 cm del armario |
| `sofa` | — | 45 cm a la mesa de centro; 90 cm si es zona de paso | Idealista y ¡Hola!: 40–50 cm a la mesa de centro; Idealista: 80–90 cm en las zonas de paso |
| `bench`, `shelf` | — | 60 cm | Valor propio, igual al frente de puertas y cajones (Idílica: paso libre) |

### Cómo se aplica (D-42)

- **Perfil de holgura** según la silueta y, en las mesas, la categoría: una `table` de `comedores` es **mesa de comedor** (90 cm en los **4 lados**, porque hay sillas alrededor; mínimo 75), de `salas` es **mesa de centro** (45 cm al frente) y de `auxiliares` es **consola** (60 cm al frente). La cama lleva 60 cm a cada lado (mínimo 56) y al pie; el sofá, 45 cm al frente.
- **Dónde va el mueble:** contra la pared del fondo, centrado de lado a lado. La mesa de comedor va en el centro del espacio.
- **Espacio que necesita:** ancho = mueble + holgura de los dos lados; fondo = mueble + holgura del frente (y del fondo en el comedor). La ficha lo muestra en el bloque "Espacio que necesitas": "Para usarlo cómodo necesitas un espacio de 360 × 270 cm (ancho × fondo), con 90 cm alrededor para correr las sillas y pasar".
- **Entrada:** el ancho es obligatorio y el fondo opcional, en centímetros enteros entre **50 y 1000** (acepta "320" y "320 cm"). Sin fondo, solo se juzga el ancho y el texto lo dice.
- **Tres resultados**, del peor de los dos ejes:
  - **Cabe con holgura:** el espacio alcanza para el mueble y todo el espacio libre recomendado. *"Después del espacio libre recomendado, te sobran 60 cm de ancho y 50 de fondo."*
  - **Cabe justo:** el mueble entra, pero no queda todo el espacio libre. *"El mueble entra, pero a cada lado quedan 60 cm de los 90 recomendados para correr las sillas y pasar (el mínimo es 75)."*
  - **No cabe:** el espacio es más pequeño que el mueble. *"Al espacio le faltan 20 cm de ancho para el mueble."*
- **Desde el 12-dic (D-44)** la entrada, los tres resultados y las ayudas son de "¿Qué tamaño me cabe?" en A medida (B6), que se replantea al revés: el cliente da su espacio y la página le dice el tamaño máximo.
- **Ayudas:** si otro tamaño estándar cabe mejor, lo sugiere con un botón para cambiar a ese tamaño; si no cabe con holgura y el mueble acepta medidas propias, ofrece cotizarlo a la medida.

Fuentes: <https://www.idealista.com/news/node/884072> · <https://www.compradiccion.com/decoracion-y-muebles/pia-capdevila-interiorista-mesa-comedor-redonda-funciona-bien-espacios-pequenos-rectangular-mejor-para-plantas-alargadas-estrechas> · <https://www.roomandboard.com/ideas-advice/design-your-space/dining-kitchen/how-to-measure-your-dining-space> · <https://www.cronista.com/espana/actualidad-es/arquitecto-lo-confirma-esta-es-la-unica-ubicacion-correcta-para-colocar-la-cama-en-una-habitacion-pequena-que-gana-espacio-y-comodidad/> · <https://www.hola.com/decoracion/20260227882956/ideas-arquitecto-distribuir-decorar-dormitorio-segun-metros-am/> · <https://www.boconcept.com/es-ar/inspiracion/orientacion/ideas-para-el-dormitorio> · <https://www.hola.com/decoracion/20230307227316/medidas-minimas-habitacion-mueble-basicos-am/> · <https://www.hola.com/decoracion/20260327887644/guia-medidas-clave-distancias-decoracion-casa-am/> · <https://idilicadeco.com/wp-content/uploads/2026/01/2.-Diseno-de-muebles-de-dormitorio.pdf>

## 11. A medida (B6b, D-67 y D-68)

### Las imágenes de los trabajos (D-70)

Generadas con IA (Gemini, 18-dic), todas con la nota "De ejemplo, imagen generada con IA". El pie dice qué es, la madera (con su muestra) y, si se sabe, dónde está. Los `alt` describen la imagen sin llamarla foto.

| Archivo | Pie | Madera | Dónde | `alt` |
|---|---|---|---|---|
| `a-medida-cocina.jpeg` | Cocina abierta con isla | Flor morado | Casa campestre | Cocina con isla y muebles de madera de puertas lisas hasta el techo, abierta a un jardín por ventanales. |
| `a-medida-closet.jpeg` | Vestier con puertas de listones | Nogal cafetero | — | Vestier de madera oscura con puertas de listones verticales, repisas con ropa doblada, cajones y un perchero. |
| `a-medida-puerta.jpeg` | Puerta principal pivotante | Cedro | Casa contemporánea | Puerta principal alta de madera con un tirador vertical negro, en una casa de concreto rodeada de plantas y con montañas al fondo. |
| `trabajo-1.jpeg` | Aparador moderno | Nogal cafetero | — | Aparador largo de madera con puertas corredizas, una de ellas de listones, sobre patas finas, en un comedor con ventanales a un jardín. |
| `trabajo-2.jpeg` | Escalera flotante | Flor morado | — | Escalera de peldaños gruesos de madera que salen del muro, con baranda negra, en un hall de doble altura con un ventanal a las montañas. |
| `trabajo-3.jpeg` | Cama de plataforma con cabecero de esterilla | Cedro | Apartamento en Medellín | Cama baja de madera con un cabecero ancho de esterilla y nocheros flotantes, en una alcoba con vista a la ciudad y a las montañas. |

**Lo moderno, con palabras del cliente y sin exagerar:** el taller es de tradición y también hace diseños modernos, para la finca o el apartamento. Se dice en la entradilla de A medida y en la sección de trabajos de Inicio (§7).

### La página

- **Título y entradilla:** "A medida" · "Cocinas, clósets y puertas en madera maciza, hechos para tu espacio. Somos un taller de tradición en El Retiro y también hacemos diseños modernos, para la finca o para el apartamento."
- **"¿Qué quieres hacer?"**
  - Cocinas: "Muebles de cocina, alacenas e islas, a la medida de tus paredes." Botón "Cotizar mi cocina".
  - Clósets y vestieres: "Clósets con puertas que abren o corredizas, y vestieres abiertos." Botón "Cotizar mi clóset".
  - Puertas: "Puertas principales y de alcoba, lisas, con tableros o de listones." Botón "Cotizar mi puerta".
  - "¿Otro mueble?": "Un escritorio, una biblioteca de pared a pared, una escalera: cuéntanos qué necesitas." Enlace "Cuéntanos tu proyecto".
  - Bajo el título, una línea: "Cada proyecto se cotiza aparte: te enviamos el diseño y el precio en 1 a 2 días hábiles." (D-72).
- **"Más trabajos a medida":** la escalera, el aparador y la cama.
- **Proceso:** "Así hacemos tu proyecto", los 4 pasos de §7 con "Hoy", "1–2 días hábiles", "2–8 semanas" y "El día de la entrega".
- **Maderas:** "¿Qué madera elegir?" · "Las cuatro maderas del taller. Si no sabes cuál, te aconsejamos según el lugar y el uso." Cada una con su veta real, la descripción de §3, para qué sirve y su precio ("La más económica" para `$`, "Precio medio" para `$$`). Debajo, el enlace "Así compramos la madera" a El taller.

| Madera | Buena para |
|---|---|
| Pino pátula inmunizado | Clósets, repisas y muebles de interior |
| Flor morado (roble) | Cocinas, comedores y escaleras: aguanta el uso de todos los días |
| Nogal cafetero | Clósets, puertas y muebles finos |
| Cedro | Puertas y clósets: es estable y aromático |

- **Preguntas frecuentes:** las de §7 y, al principio, *¿Necesito tener las medidas?* "No. Mándanos fotos del espacio por WhatsApp y te ayudamos a tomarlas."
- **Cierre:** "Cuéntanos tu proyecto" · "Te enviamos el diseño y el precio en 1 a 2 días hábiles. Ten a mano fotos del espacio: con ellas te cotizamos mejor." Botones "Cuéntanos tu proyecto" y "Escríbenos por WhatsApp".
- **Barra fija del celular:** "Cotizar mi proyecto" y WhatsApp.

### Las secciones en el celular (D-73) y el menú (D-74; reemplaza los textos de D-69)

**Fila de secciones** (bajo el encabezado, nombre para el lector de pantalla "Secciones"): Inicio, Catálogo, A medida y El taller. En el PC, el encabezado también empieza con "Inicio".

**Menú.** "Menú" y "Cerrar". Las secciones, cada una con su descripción; la actual con "Estás aquí":

| Sección | Descripción | Se despliega (botón "+") |
|---|---|---|
| Inicio | Muebles destacados y cómo trabajamos | — |
| Catálogo | 16 muebles en madera maciza | Las 4 categorías (nombre de §2 y "4 muebles") y "Ver todo el catálogo". Nombre del botón: "Ver las categorías del catálogo" |
| A medida | Cocinas, clósets y puertas | "Cocinas", "Clósets y vestieres", "Puertas" y "¿Otro mueble?", a su lugar en la página. Nombre del botón: "Ver los proyectos a medida" |
| El taller | Nuestra historia, horario y cómo llegar | — |

Después de la línea gruesa: "¿Ya sabes qué quieres?", "Cotizar mi mueble" y "Escríbenos por WhatsApp". En la ficha, "Cotizar mi mueble" lleva el mueble (D-53); en `/cotizar` dice "Estás aquí"; en A medida el botón dice "Cotizar mi proyecto", porque allí se cotiza un proyecto y no un mueble (D-67).

**Migas de la ficha:** empiezan con "Inicio": "Inicio / Catálogo / Comedores".

### La galería ampliada (D-75)

"2 de 5" arriba a la izquierda y "Cerrar" a la derecha; las flechas pequeñas se llaman "Imagen anterior" e "Imagen siguiente" (para el lector de pantalla). En el carrusel del celular, las mismas flechas y "1 de 6" debajo.

### El mapa que se toca (D-71)

El pin: "Formón: ver el horario y cómo llegar" (para el lector de pantalla). La tarjeta: "Formón", "El Retiro, Antioquia", el horario de §8, "Cómo llegar" y "Cerrar". La iglesia, con su nombre de OpenStreetMap: "Iglesia Nuestra Señora del Rosario". Los botones: "Acercar" y "Alejar".

### El asistente del proyecto a medida (en el cotizador, D-67)

Los pasos: **1 El mueble · 2 Dónde va · 3 Cómo lo imaginas · 4 Para cuándo y tus datos · 5 Revisar y enviar.** En la barra del celular: "Paso 2: dónde va", "Paso 3: cómo lo imaginas", "Paso 4: para cuándo y tus datos". En el PC, el botón dice "Continuar con el lugar", "Continuar con el estilo", "Continuar con la fecha" y "Revisar el pedido"; en la revisión, "Cambiar el proyecto", "Cambiar el lugar o las medidas", "Cambiar el estilo o la madera" y "Cambiar la fecha o tus datos".

**Paso 1, grupo "A medida"** (`PROJECT_KINDS` en `src/domain/custom-project.ts`):

| Clave | Opción | Descripción | En el mensaje |
|---|---|---|---|
| `cocina` | Una cocina | Muebles de cocina, alacenas o isla | una cocina |
| `closet` | Un clóset | Clóset o vestier | un clóset |
| `puerta` | Una puerta | Principal, de alcoba o de baño | una puerta |
| `otro` | Otro mueble | Algo que no está en el catálogo | (la descripción) |

Con "Otro mueble": "¿Qué mueble necesitas?", con la ayuda "Qué es, para qué espacio y cualquier detalle. Por ejemplo: un escritorio de pared a pared para el estudio." (10–500 caracteres, obligatorio). Las demás opciones no piden descripción.

**Paso 2, "Dónde va".** Arriba, "Así se mide" con el dibujo del proyecto y "Mide de esquina a esquina. Si no tienes las medidas, sigue: te ayudamos con fotos del espacio." Las medidas son opcionales, en metros o en centímetros (D-56).

| Proyecto | Pregunta extra | Medidas (nombre en los errores) | Rango |
|---|---|---|---|
| Cocina | "¿Cómo es tu cocina?": En una pared ("Todo el mueble en una sola pared"), En L ("En dos paredes que forman una esquina"), En U ("En tres paredes") | Pared 1, Pared 2 (en L y en U) y Pared 3 (en U): "el largo de la pared 1"…; Alto hasta el techo ("Del piso al techo") | Paredes de 50 a 1000 cm; techo de 180 a 400 cm |
| Clóset | — | Largo de la pared ("De lado a lado, donde va el clóset"); Alto hasta el techo | Pared de 50 a 1000 cm; techo de 180 a 400 cm |
| Puerta | "¿Dónde va la puerta?": Da a la calle ("Le dan el sol o la lluvia"), Adentro de la casa ("De alcoba, de baño o de estudio"); "¿Cuántas puertas?" (1 a 20) | Ancho del hueco ("De lado a lado, por dentro del muro"); Alto del hueco ("Del piso hasta arriba") | Ancho de 50 a 300 cm; alto de 150 a 400 cm |
| Otro mueble | — | Ancho, Fondo y Alto (los nombres de §9) | 20 a 400 cm |

Fuera del rango: "Escribe el largo de la pared 1 entre 50 y 1000 cm (de 0,5 a 10 m), o déjalo vacío."

**Paso 3, "Cómo lo imaginas".**
- "¿Qué estilo te gusta?": Moderno ("Líneas rectas y lisas, sin adornos"), Campestre ("Madera a la vista y cálida, como de finca"), Clásico ("Con tableros y molduras, de los de siempre") y "No sé, recomiéndenme" ("Te mostramos ideas según tu casa").
- El diseño, con un dibujo de cada uno y "No sé, recomiéndenme":

| Proyecto | Pregunta | Opciones |
|---|---|---|
| Cocina | ¿Cómo te gustan las puertas? | Puertas lisas ("Sin marcos; fáciles de limpiar") · Puertas con marco ("Un marco alrededor de cada puerta") · Repisas abiertas arriba ("Repisas a la vista en vez de alacenas") |
| Clóset | ¿Cómo te gustan las puertas? | Puertas que abren ("Dejan ver todo el clóset de una vez") · Puertas corredizas ("No necesitan espacio al frente para abrir") · Puertas de listones ("Dejan pasar el aire") · Abierto, sin puertas ("Tipo vestier: todo a la vista") |
| Puerta | ¿Cómo te gusta la puerta? | Lisa ("Sencilla y moderna") · Con tableros ("Con relieves, de las de siempre") · Con vidrio ("Deja pasar la luz") · De listones ("Tablas verticales, estilo campestre") |

- "¿En qué madera?", las 4 maderas con su muestra y "No sé, recomiéndenme" ("Te aconsejamos según el lugar y el uso").

**Paso 4, "Para cuándo y tus datos".** "¿Para cuándo lo necesitas?": Lo antes posible · En uno o dos meses · En tres meses o más · Todavía no sé (la que viene elegida), con "Un proyecto a medida tarda de 2 a 8 semanas desde que apruebas el diseño." Después, "¿Dónde lo instalamos?" (las opciones de entrega de §9), "Tu nombre" y "Comentarios" ("Cualquier detalle que debamos saber.").

**Paso 5.** La nota de pedido y, debajo, "Después de enviarlo, mándanos fotos del espacio" · "En el mismo chat de WhatsApp, toca el clip o la cámara y elige las fotos. Con ellas te cotizamos mejor."

**La URL:** `?proyecto=cocina`, `closet` o `puerta` elige el proyecto y abre en el paso 2; `otro` lo elige y abre en el paso 1, en el recuadro; `a-medida` abre en el paso 1, en el grupo "A medida", sin elegir. Un valor desconocido se ignora.
