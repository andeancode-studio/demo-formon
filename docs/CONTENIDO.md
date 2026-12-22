# Contenido — Demo Formón

> El modelo de datos del catálogo y el contenido de la demo. Claude Code **no inventa** contenido que no esté aquí: si falta algo, se agrega primero en este documento.
> Versión 2.6 · 21-dic-2026 · La v2.6 (B9a, D-82 a D-84) cambia el título de los diferenciales de Inicio, los envíos de El taller en una frase, quita la entradilla del catálogo y la frase genérica del Comedor clásico, y agrega los textos de los tonos en el celular (§7, §8 y §13). La v2.5 (B7) trae el mensaje de WhatsApp por secciones y en primera persona, las preguntas de la entrada y de para cuándo, y el modo demo con los textos de la agencia (§9, D-76 y D-78); lo de AndeanCode está en `AGENCIA-TEXTOS.md`. Los precios de referencia están en §6 (D-72, cierra P-01); las maderas, los tiempos de fabricación y las medidas son provisionales (P-07). La v1.3 trajo la revisión del catálogo con investigación (issue #8): tiempos por mueble (D-39), cedro en $$ (D-40), maderas que permiten armar juegos y la cama semidoble. La v1.4 (B4) agrega la composición del frente (D-42), las reglas de "¿Me cabe?" (§10) y las imágenes generadas con IA (D-43). La v1.5 (B5) agrega las telas (§4b, D-47), el espacio disponible y los parámetros de la URL del cotizador (§9, D-45 y D-48). La v1.6 agrega el rango de "Otra medida" y la casilla de asesoría (§9, D-49). La v1.7 separa el acabado en tono y protección y simplifica las telas (§4, §4b y §9, D-51). La v1.8 (B5.1) agrega los puestos de la tarjeta (§6, D-54) y los textos del recorrido en el celular (§9, D-52 y D-53). La v1.9 agrega la línea de resultados del catálogo (§9, D-58). La v2.0 (B5.2) agrega el campo `seating` (§1 y §6, D-57) y las medidas en metros con nombres según el mueble (§9, D-56). La v2.1 agrega la pregunta de la escala del dibujo (§7, D-59) y los textos de la lámina y del proyecto a medida (§9, D-59 y D-62). La v2.2 aclara el color de referencia del cedro a `#B3704D` por fidelidad (§3, D-60) y hace que "¿Lo hacen a otra medida?" use los nombres de las medidas de cada mueble (§7, D-56). La v2.3 (B6b) agrega A medida, el asistente del proyecto a medida y su mensaje (§9 y §11, D-67 y D-68), y las imágenes nuevas de los trabajos (§7, §8 y §11, D-70). La v2.4 agrega los precios de referencia y cómo se muestran (§3, §6, §9 y §11, D-72), la fila de secciones y el menú nuevo del celular (§11, D-73 y D-74) y los textos de la galería ampliada (§11, D-75).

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

**Con IVA incluido (D-90, confirmado por Samuel el 21-dic):** todas las fuentes son precios al consumidor, que por el artículo 26 de la Ley 1480 de 2011 (Estatuto del Consumidor) incluyen los impuestos; los "desde" de la tabla también.

Investigación del 18-dic. Ningún taller de El Retiro publica precios por madera salvo Muebles de Oriente, que no dice la madera de cada mueble en sus listados. En el precio del mueble pesa más la mano de obra que la madera: por eso el pino queda un 22 % por debajo y no a la mitad (el pino aserrado cuesta cerca de la mitad del cedro por m³). Fuentes: <https://mueblesdeoriente.com/> · <https://mueblesdeoriente.com/collections/bancas> · <https://mueblesdeoriente.com/collections/mesas-de-centro> · <https://mueblesdeoriente.com/collections/bifes> · <https://www.homecenter.com.co/homecenter-co/category/cat10344/juegos-de-comedor/> · <https://www.exito.com/comedor-camelia-6-puestos-color-natural-madera-roble-flormorado-incluye-mesa-6-sillas-104865094-mp/p> · <https://www.falabella.com.co/falabella-co/shop/comedor-cedro-6-sillas> · <https://www.falabella.com.co/falabella-co/product/122853297/Base-cama-con-Espaldar-Queen-en-pino-Natura-gris-plata-160x190-cm> · <https://www.falabella.com.co/falabella-co/product/155122487/Nochero-En-Madera-Maciza-Flor-Morado-Natural/155122488> · <https://www.falabella.com.co/falabella-co/product/155108397/butaco-en-madera-maciza-flor-morado-natural> · <https://www.homecenter.com.co/homecenter-co/product/497803/poltrona-coleman-100x90x80-ecocuero-negro/497797/> · <https://www.homecenter.com.co/homecenter-co/k/butaco-alto-para-barra> · <https://listado.mercadolibre.com.co/mesa-comedor-en-madera-maciza> · <https://listado.mercadolibre.com.co/comoda> · <https://casalider.co/collections/mesas-de-comedor> · <https://www.exito.com/mueble-tv-orbe-50x160x42-124189665/p> · <https://www.exito.com/sofa-3-puestos-elia-cafe-124189516/p> · <https://www.falabella.com.co/falabella-co/shop/estante-biblioteca> · <https://www.falabella.com.co/falabella-co/product/148256169/Consola-Tayrona-Legno-Colombia> · <https://listado.mercadolibre.com.co/muebles-recibidores-industriales> · <https://oneestimate.ai/en/blog/precios-materiales-construccion-colombia-2026>

**Cómo se muestra el precio (D-72).** Formato colombiano sin espacio tras el signo: **"Desde $1.850.000"** (`formatCop` en `src/domain/money.ts`). Una sola cifra por lugar, en cifras condensadas `grafito`; nada de tachados ni "ofertas".

| Dónde | Texto |
|---|---|
| Tarjeta del catálogo | "Desde $1.850.000": el más bajo del mueble; con el filtro de una madera, el de esa madera. Sin más texto |
| Catálogo y categoría, junto al conteo de resultados (una sola vez, D-90) | "Precios de referencia con IVA incluido." |
| Ficha, bajo el precio (cambia con la madera elegida) | "Precio de referencia con IVA incluido. El final depende de la madera, la medida y el acabado." (D-90) |
| Cotizador, paso 2, junto a cada madera | "desde $3.650.000" |
| Cotizador, "Tu pedido" (PC) y la franja "Tu mueble" (celular) | "Precio de referencia, IVA incluido" (D-90) · "Desde $3.650.000"; con cantidad mayor que 1, "Desde $3.650.000 cada uno"; con "Otra medida", "Desde $3.650.000 en el tamaño estándar" |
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

**Diferenciales (Inicio), con el título "Lo que ofrece el taller" (D-82):**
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
- Diferenciales: "Lo que ofrece el taller" (D-82; antes "Por qué comprar en Formón", una frase de plantilla). Es verdad para los tres puntos: el taller ofrece la madera seca, los ajustes a la medida y la entrega, aunque no todo pedido sea a medida ni con entrega.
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
| Aviso del pie (RNF-08, D-33, D-81) | Formón es un taller ficticio: una demo de AndeanCode. Las imágenes de los muebles, los trabajos y las maderas son ilustrativas, generadas con IA. |

### El taller (B6a)

- **Título y entradilla:** "El taller" · "Un taller familiar en El Retiro desde 1988."
- **Historia:** "Formón empezó en 1988, cuando un ebanista del pueblo abrió su propio taller en El Retiro, un municipio con larga tradición de ebanistas. Hoy lo llevan sus hijos." · "Cada mueble se hace por encargo y en madera maciza: lo dibujamos, marcamos la madera, la cortamos y lo armamos aquí, en el taller."
- **Madera legal (D-66):** título "Madera legal". "Compramos la madera solo en depósitos que la venden con su salvoconducto, el permiso que demuestra que se cortó y se transportó con autorización. El cedro es una especie protegida: por eso solo lo compramos con esos permisos." Nota secundaria: "El cedro está en el Apéndice II de CITES, el acuerdo internacional que controla el comercio de especies protegidas."
- **Fotos del taller (D-81):** bajo cada una de las 3, "Foto de ejemplo".
- **Galería:** "Trabajos del taller": los 6 de §11 ("Cocina abierta con isla", "Aparador moderno", "Escalera flotante", "Cama de plataforma con cabecero de esterilla", "Vestier con puertas de listones" y "Puerta principal pivotante"), cada uno con "De ejemplo".
- **Visítanos:** el horario de arriba; "Cómo llegar": "Desde Medellín, por la vía Las Palmas, en cerca de una hora en carro."; nota del mapa: "El taller es ficticio: el pin marca el parque principal de El Retiro."; botones "Cómo llegar" (Google Maps), "Abrir en Waze" y "Ver en OpenStreetMap".
- **Envíos (D-82):** título "Envíos" y una frase, no cajas con borde que parecen botones: "Llevamos e instalamos en Medellín, el Valle de Aburrá, El Retiro, La Ceja, Rionegro, Llanogrande y el resto del Oriente antioqueño. El envío depende de la distancia y va en la cotización."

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
| `recoger` | Recojo en el taller | No | Lo recojo en el taller. (en la sección "Entrega") |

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
| Entrada (D-78) | **Opcional**, solo si no lo recoge en el taller: `calle` (A nivel de la calle), `ascensor` (Con ascensor) o `escaleras` (Solo por escaleras) |
| Piso (D-78) | **Opcional**, solo con ascensor o escaleras: entero de 1 a 60 ("Escribe el piso con números, entre 1 y 60, o déjalo vacío.") |
| Para cuándo (D-78) | **Opcional** en los muebles del catálogo y en el proyecto a medida: una de las opciones de "¿Para cuándo lo necesitas?" (§11) o "Todavía no sé" (vacío) |
| Nombre | 2–60 caracteres |
| Comentarios | Opcionales, máximo 500 caracteres; **350 en "Otro mueble"**, que ya lleva una descripción de hasta 500 (D-78: así el enlace de WhatsApp no pasa de 2 048 caracteres) |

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

### Paso 4: la entrega, la entrada y para cuándo (D-78)

En los muebles del catálogo, el paso 4 pregunta, en este orden: "¿Dónde entregamos?" (y el municipio si hace falta), **"¿Cómo es la entrada?"**, **"¿Para cuándo lo necesitas?"**, "Tu nombre" y "Comentarios". En el proyecto a medida: "¿Para cuándo lo necesitas?", "¿Dónde lo instalamos?", "¿Cómo es la entrada?", "Tu nombre" y "Comentarios".

| Pregunta | Opciones y ayuda |
|---|---|
| ¿Cómo es la entrada? (opcional) | Ayuda: "Así sabemos si el mueble sube entero o lo armamos allá." · **A nivel de la calle** ("Casa, finca o local sin escaleras") · **Con ascensor** ("Apartamento o edificio") · **Solo por escaleras** ("Sin ascensor") · **Todavía no sé** ("Te lo preguntamos por WhatsApp"; la que viene elegida). No aparece con "Recojo en el taller" |
| ¿En qué piso? (opcional) | Solo con ascensor o escaleras; un número de 1 a 60 |
| ¿Para cuándo lo necesitas? (opcional) | Lo antes posible · En uno o dos meses · En tres meses o más · Todavía no sé (la que viene elegida). Ayuda en un mueble: "Este mueble tarda de 3 a 5 semanas desde que apruebas el diseño." (sus tiempos, §5); en el proyecto: "Un proyecto a medida tarda de 2 a 8 semanas desde que apruebas el diseño." |
| Comentarios | Ayuda en un mueble: "Si es para la finca, un detalle del espacio o cualquier pregunta." (antes pedía para cuándo, que ahora tiene su pregunta) |

No se pregunta el horario de contacto (D-78): el taller responde por el chat.

### Bajo "Enviar pedido por WhatsApp" (D-88)

Dos líneas cortas, en "tú": "Se abre WhatsApp con el mensaje listo. Tú eliges el chat y lo envías." y "El mensaje sale desde tu WhatsApp; este sitio no lo guarda ni lo envía a ningún servidor. **Aviso de privacidad**" (enlace a `/privacidad`).

### Modo demo (RF-08, D-48, D-76)

Le habla al dueño del negocio, en "usted", con los textos de la agencia (`AGENCIA-TEXTOS.md` §5):
- **Título:** Así le llega el pedido al taller
- **Texto:** En el sitio de su negocio, este botón abriría su WhatsApp con este mensaje. Aquí puede enviárselo a usted mismo para ver cómo llega.
- **Botones:** "Abrir WhatsApp" y "Volver al pedido".
- **Debajo, tras una línea fina:** "¿Le gustaría algo así? Conversemos", enlace al correo de AndeanCode.

### Mensaje de WhatsApp (D-78; reemplaza el formato del 2-dic)

Lo escribe el cliente, así que va en **primera persona**. Va **por secciones** con su título en `*negrita*` de WhatsApp, y separa **lo que el cliente eligió** de **lo que quiere que le recomienden**, para que el taller sepa qué debe asesorar y pueda responder con un precio o una propuesta sin volver a preguntar. Sin emojis (cada uno suma 12 caracteres al enlace). Las líneas y secciones sin dato no salen. Los datos de los ejemplos (nombres, precio, comentarios) son ilustrativos.

**Un mueble del catálogo:**

```
Hola, Formón. Soy Laura Restrepo y quiero cotizar este mueble de su página:

*Comedor clásico*
https://demo-formon.andeancode.workers.dev/catalogo/comedores/comedor-clasico

*Lo que elegí*
Tamaño: 6 puestos
Medidas: 180 cm de largo, 90 de ancho y 76 de alto
Madera: Flor morado (roble)
Tono: Miel
Cantidad: 1
Precio de referencia: desde $3.650.000

*Quiero que me recomienden*
- La protección

*Mi espacio*
Largo del comedor: 320 cm (3,2 m)
Ancho del comedor: 400 cm (4 m)

*Entrega e instalación*
Entrega en: Llanogrande
Entrada: a nivel de la calle
Para cuándo: en uno o dos meses

*Comentarios*
Es para la finca. ¿La mesa puede llevar extensión?
```

- **El enlace a la ficha va justo bajo el nombre** (solo si se conoce la URL del sitio): WhatsApp arma la vista previa, con la foto del mueble, a partir del primer enlace del mensaje.
- **Lo que elegí:** `Tamaño:` es la etiqueta del tamaño o `a mi medida`. `Medidas:` dice el nombre de cada medida según el mueble (D-56): `180 cm de largo, 90 de ancho y 76 de alto` en el comedor y la mesa de centro, `140 cm de ancho, 190 de largo y 110 de alto` en la cama, `ancho, fondo y alto` en el resto. Con "Otra medida" y la casilla de asesoría, las que falten van por definir (`300 cm de largo; lo demás por definir`); si no escribió ninguna, no sale la línea. Después, `Madera:`, `Tono:` y `Protección:` (si los eligió), `Tela:` (en los tapizados, si la eligió), `Cantidad:` y `Precio de referencia:` (D-72: con `cada uno` si son varios y `en el tamaño estándar` con medidas propias; no sale si el precio es `null`).
- **Quiero que me recomienden** (solo si hay algo): `- Las medidas exactas` (si marcó la casilla de asesoría, D-49 y D-50), `- El acabado: el tono y la protección` (si no eligió ninguno), o `- El tono` o `- La protección` (si dejó uno), y `- La tela: quiero ver el muestrario` (tapizado sin tela, D-47).
- **Mi espacio** (solo si lo dio, D-48): una línea por medida, en centímetros y en metros, con los nombres del espacio (D-56): `Largo del comedor` y `Ancho del comedor`, o `Largo de la pared` y `Espacio al frente`.
- **Entrega e instalación:** `Entrega en: Guarne (Oriente)`; si lo recoge, la sección se llama **Entrega** y dice `Lo recojo en el taller.` `Entrada:` (si la dio): `a nivel de la calle`, `piso 5, con ascensor`, `piso 3, solo por escaleras` o, sin el piso, `con ascensor`. `Para cuándo:` (si lo eligió): `lo antes posible`, `en uno o dos meses` o `en tres meses o más`.
- **Comentarios:** el texto tal cual, en su propia sección.

**Un proyecto a medida** (D-67):

```
Hola, Formón. Soy Andrés Gómez y quiero cotizar una cocina a medida.

*Mi cocina*
Forma: en L
Pared 1: 320 cm (3,2 m)
Pared 2: 240 cm (2,4 m)
Alto hasta el techo: 240 cm (2,4 m)

*Lo que elegí*
Estilo: Moderno
Diseño: puertas lisas

*Quiero que me recomienden*
- La madera

*Entrega e instalación*
Entrega en: Envigado (Valle de Aburrá)
Entrada: piso 8, con ascensor
Para cuándo: en uno o dos meses

*Comentarios*
Quiero que la nevera quede en la esquina.

Puedo mandarles fotos del espacio por este chat.
```

- **El saludo** nombra el proyecto: `una cocina a medida`, `un clóset a medida`, `una puerta a medida` (`2 puertas a medida` si son varias) o `un mueble a medida`.
- **La primera sección es el proyecto:** **Mi cocina**, **Mi clóset**, **La puerta** (o **Las puertas**) y, en "Otro mueble", **El mueble** con la descripción en su primer párrafo. Después, `Forma:` (cocina), `Va: da a la calle` o `Va: adentro de la casa` (puerta), una línea por medida con su nombre (`Pared 1`, `Largo de la pared`, `Alto hasta el techo`, `Ancho del hueco`, `Alto del hueco`), en centímetros y en metros porque son medidas del lugar; en "Otro mueble", `Ancho`, `Fondo` y `Alto` solo en centímetros, como un mueble. Sin medidas: `Medidas: todavía no las tengo`. En la puerta, `Cantidad: 2`.
- **Lo que elegí** (solo si hay algo): `Estilo:`, `Diseño:` (en minúscula: `puertas corredizas`, `con tableros`) y `Madera:`.
- **Quiero que me recomienden** (solo si hay algo): `- El estilo y el diseño` (sin ninguno de los dos), o `- El estilo` o `- El diseño`, y `- La madera`. "Otro mueble" no tiene pregunta de diseño: solo `- El estilo`.
- **Entrega e instalación** y **Comentarios**, como en el mueble. Cierra con `Puedo mandarles fotos del espacio por este chat.`

**La longitud (D-78).** El enlace completo de `wa.me` (con el texto codificado con `encodeURIComponent`: una tilde ocupa 6 caracteres y un espacio, 3) debe medir **1 200 caracteres o menos en el caso típico** y **2 048 o menos en el peor**: todos los campos de texto en su máximo con un texto realista en español (nombre y municipio de 60, comentarios de 500, y en "Otro mueble" descripción de 500 y comentarios de 350). Lo revisa `src/domain/whatsapp.test.ts`.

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

**Paso 4, "Para cuándo y tus datos".** "¿Para cuándo lo necesitas?": Lo antes posible · En uno o dos meses · En tres meses o más · Todavía no sé (la que viene elegida), con "Un proyecto a medida tarda de 2 a 8 semanas desde que apruebas el diseño." Después, "¿Dónde lo instalamos?" (las opciones de entrega de §9), "¿Cómo es la entrada?" y "¿En qué piso?" (D-78, §9), "Tu nombre" y "Comentarios" ("Cualquier detalle que debamos saber."; en "Otro mueble", hasta 350 caracteres).

**Paso 5.** La nota de pedido y, debajo, "Después de enviarlo, mándanos fotos del espacio" · "En el mismo chat de WhatsApp, toca el clip o la cámara y elige las fotos. Con ellas te cotizamos mejor."

**La URL:** `?proyecto=cocina`, `closet` o `puerta` elige el proyecto y abre en el paso 2; `otro` lo elige y abre en el paso 1, en el recuadro; `a-medida` abre en el paso 1, en el grupo "A medida", sin elegir. Un valor desconocido se ignora.

## 12. Imágenes: avisos, visor y vista previa al compartir (B8, D-79 a D-81)

### Avisos de origen (D-33, D-35, D-81)

| Dónde | Texto |
|---|---|
| Inicio, "¿Qué mueble buscas?" y "Muebles destacados" | "Las imágenes de los muebles son ilustrativas, generadas con IA." |
| Ficha, "Más comedores" (los otros muebles) | "Las imágenes de los muebles son ilustrativas, generadas con IA." |
| A medida, "¿Qué madera elegir?" | "Las vetas son ilustrativas, generadas con IA." |
| Cotizador, bajo la foto de "Tu pedido" | "Imagen ilustrativa generada con IA" |
| Fotos de El taller | "Foto de ejemplo" |

### Visor ampliable (D-79)

| Elemento | Texto |
|---|---|
| Foto de la ficha (botón) | "Ver en grande: " seguido del `alt` de la imagen (así el lector de pantalla no pierde la descripción) |
| Tablilla de la ficha (botón) | "Ver la veta del cedro de cerca" |
| Nombre del visor (lectores de pantalla) | "Imágenes de Comedor clásico, ampliadas" · "Trabajos del taller, ampliados" · "La veta del cedro, de cerca" |
| Contador | "2 de 5" |
| Botones | "Cerrar" · "Imagen anterior" · "Imagen siguiente" · "Reducir" · "Ampliar" · "Tamaño normal" |
| Aviso al cambiar (`aria-live`) | "Imagen 2 de 5" · "Ampliada al 250 %" · "Tamaño normal" |
| Pie, ficha | "Comedor clásico, en nogal cafetero" y "Imagen ilustrativa generada con IA" |
| Pie, trabajos | el nombre del trabajo, la madera y el lugar, y "De ejemplo, imagen generada con IA" |
| Pie, veta | "La veta del cedro, de cerca" y "Imagen ilustrativa generada con IA" |
| Error | "No se pudo cargar la imagen. Revisa tu conexión e inténtalo de nuevo." |

### Vista previa al compartir (D-80)

El título es el de la página. La descripción de la ficha se arma con sus datos: "{nombre} en madera maciza, desde {precio más bajo} (precio de referencia). {summary}"; con todos los precios en `null`, "{nombre} en madera maciza, a cotizar. {summary}". Las demás páginas usan su meta descripción. La imagen de cada página está en D-80.

## 13. Pulido de diseño (B9a, D-82 a D-84)

| Dónde | Antes | Ahora |
|---|---|---|
| Catálogo, entradilla | "Comedores, salas, alcobas y auxiliares en madera maciza. Elige una madera para ver solo los muebles que se hacen en ella." | Sin entradilla (repetía la franja de categorías). Bajo "Madera", en el catálogo y en cada categoría: "Elige una para ver solo los muebles que se hacen en ella." |
| Comedor clásico, `description` | "… por cada puesto. Un diseño que no pasa de moda, pensado para durar." | Termina en "… por cada puesto." (la última frase era marketing genérico, sin información) |
| Ficha, "El mueble" | Celda "Acabados" con la lista de tonos y protecciones | Sin esa celda: "Así se ve cada acabado", justo debajo, los muestra con su descripción |
| Ficha, tonos en el celular | Las 5 tablillas con su descripción, una debajo de otra | Rejilla de 3 + 2 con el nombre; debajo, la descripción del tono tocado: "Miel: dorado y cálido." (el nombre y la descripción de §4, con la descripción en minúscula). Empieza en Natural. Sigue "Lo eliges al cotizar." |
| Cotizador, "Tu pedido" (PC) | "Falta elegir" en cada dato sin elegir | Una raya "—"; el lector de pantalla oye "Falta elegir" |
| A medida, cierre | "Escríbenos por WhatsApp" como botón `nogal` | El mismo texto, como botón secundario |
