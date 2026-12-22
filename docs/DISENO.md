# Diseño — Demo Formón

> **Este documento es el punto de partida, no un techo (D-30).** Si con frontend-design se ve una forma de que el diseño quede claramente mejor, se propone con argumentos antes de construirla y, si se aprueba, primero se actualiza este archivo. No se negocian: accesibilidad AA, Lighthouse móvil en verde y contenido honesto.
> Dirección visual del taller ficticio y cómo se ve cada página. Hecho con la skill **frontend-design** a partir del brief de `ALCANCE.md`. Claude Code debe usar esa skill **siguiendo este documento**: la skill aporta el criterio y este archivo, la marca.
> Versión 2.18 · 22-dic-2026 (la 2.18 es el movimiento, B9c, D-95 a D-101: un sistema de tres duraciones y tres curvas, las transiciones entre páginas con la foto y la raya que viajan, las tarjetas, el plano que se ajusta, el precio, el menú y el panel que crecen desde su botón, el desenfoque, la respuesta al toque, las imágenes con su color mientras cargan y el paso del cotizador con dirección; la 2.17 rediseña dos secciones de Inicio, D-94: "Lo que ofrece el taller" con la foto de los tablones y los tres puntos a su lado, y "Así hacemos tu mueble" con la cota dibujada como en un plano, los dibujos "del plano al mueble" en el PC y el botón donde termina la cota; la 2.16 es el pulido B9a, D-82 a D-84: un solo momento tipográfico fuerte con el H2 en 28/36, sin bordes de color a la izquierda como adorno, menos cosas repetidas en cada pantalla, el precio de la ficha junto al nombre, la barra fija que se esconde mientras se ve el botón de la página, los tonos que muestran su descripción al tocarlos y las palabras que no se cortan con la letra al 200 %; la 2.15 son las piezas de AndeanCode con el aspecto de Musgo, D-76 y D-77: la franja, el panel, el crédito del pie, la nota del modo demo y el aviso de privacidad, y la foto de la portada en 5:3 por debajo de 24 rem; la 2.14 son los precios de referencia y la navegación del celular, D-72 a D-75: el precio con su línea, la fila de secciones, el menú con secciones desplegables y la galería que se desliza con flechas pequeñas; la 2.13 es A medida, B6b, D-67 a D-71: la página A medida, el asistente del proyecto a medida en el cotizador, el menú "☰ Menú" del celular, la galería editorial con ampliación y el mapa que se puede tocar; la 2.12 es Inicio y El taller, B6a, D-63 a D-65: las categorías en la primera pantalla del celular, la animación "del plano al mueble" y el mapa del pueblo como plano; la 2.11 deja de fijar el dibujo en pantallas de menos de 30 rem de alto, D-55, y aclara el color del cedro, D-60; la 2.10 cierra el B5.2 con D-59 a D-62: la lámina sin la madera en la ficha, el botón "Escribir mis medidas", la puerta junto al dibujo, el zoom en la muestra grande, la madera en las superficies con halo en las cifras, el dibujo fijo en el cotizador del PC y la categoría a la vista en el PC; la 2.9 es la lámina y las medidas en el celular, B5.2, D-55 a D-57: el menú con la letra grande, el dibujo fijo dentro de su lámina, las reglas del teclado abierto, la cota resaltada, las medidas en metros con nombres según el mueble y las sillas en la planta de los comedores; la 2.8 agrega al B5.1 el catálogo en el celular, D-58: categorías subrayadas, la página de la categoría que abre en la franja y la línea de resultados; la 2.7 es la ronda móvil del recorrido, B5.1, D-52 a D-54: el botón "Siguiente" fijo abajo en el cotizador del celular, "Cotizar" que conserva el mueble y la regla de lo que se toca; la 2.6 agrega las muestras de tono en la ficha y el cotizador, D-51; la 2.5 agrega al cotizador la foto del mueble, la tablilla y los rangos de "Otra medida", D-49; la 2.4 fue el cotizador del B5, D-45 y D-46: pasos con la línea de cota, la lámina en el paso de madera y tamaño, campos para todas las edades, tiza roja para los errores y nota de pedido; la 2.3 fue la ronda de diseño del B4, D-44: el plano del taller fuera del plano, tablilla con la veta real, "Espacio que necesitas", ficha en dos columnas y preguntas por mueble; la 2.2 trajo las tarjetas 4:3 y el rótulo con tamaños, D-41 a D-43; la 2.1 fue la segunda ronda del B3, D-36; la 2.0 reemplazó a la 1.0: ver §9)

## 1. Brief

- **Tema:** un taller familiar de muebles en madera maciza de El Retiro, el pueblo de los ebanistas.
- **Público:** familias de Medellín y dueños de fincas y casas campestres de Llanogrande y el Oriente. Compran por celular, comparan, y quieren saber **si el mueble cabe y cuánto cuesta** antes de ir al pueblo.
- **Trabajo principal de la página:** llevar al visitante de "me gusta este comedor" a "le mandé el pedido por WhatsApp con mis medidas".

## 2. Concepto: el plano del taller

En un taller de El Retiro, todo mueble empieza en un **plano**: un dibujo a lápiz con sus **cotas** (las líneas con flechas que marcan las medidas), y en la madera se marca el corte con la **tiza azul** del hilo de marcar. Ese es el mundo visual de Formón:

- La foto muestra **el mueble terminado** (madera, calidez).
- El dibujo técnico muestra **que está hecho a la medida** (precisión, oficio).

**Lo memorable (solo una cosa):** el **plano de medidas**. Es una **lámina técnica**: la silueta del mueble según su tipo (mesa, gabinete, cama…; D-34) dibujada en proyección de gabinete (frente en verdadera forma, fondo a 30° y a la mitad), con su envolvente punteada y las cotas de ancho, fondo y alto en azul tiza. Detalle en §7. **Cambia en vivo** cuando el visitante elige un tamaño o una madera en la ficha, o escribe sus medidas en el cotizador. Responde a algo que el cliente sí se pregunta ("¿cuánto espacio necesita?") y conecta la ficha con el cotizador. Todo lo demás es sobrio y le deja el protagonismo a las fotos y a ese dibujo.

**El mismo lenguaje fuera del plano (v2.3).** El dibujo técnico no se queda en la lámina: las categorías del catálogo son dibujos de muebles a la misma escala, cada tarjeta lleva la cota de su ancho bajo la foto, y los grupos y los detalles se presentan como celdas de rótulo. Son recursos con información (medidas, escala, conteos), no decoración; nada de cuadrícula de papel milimetrado de fondo.

## 3. Paleta

Seis colores con nombre de taller, más dos de apoyo. Contrastes verificados con la fórmula WCAG; todos cumplen AA.

| Token | Hex | Qué es | Uso | Contraste |
|---|---|---|---|---|
| `plano` | `#F7F7F4` | El papel del plano | Fondo general (gris claro casi neutro, **no** crema) | — |
| `grafito` | `#24272B` | El lápiz de carpintero | Texto principal, iconos | 14,0:1 sobre `plano` |
| `grafito-suave` | `#585E64` | Lápiz suave | Texto secundario, notas | 6,1:1 sobre `plano`; 5,2:1 sobre `aserrin` |
| `tiza` | `#2B5A8C` | La tiza azul de marcar | Cotas, enlaces, foco del teclado, selección activa | 6,7:1 sobre `plano`; texto blanco 7,1:1 |
| `aserrin` | `#ECE3D4` | El aserrín | Franjas de fondo para alternar secciones, la celda del aviso en el pie | `grafito` 11,8:1 |
| `nogal` | `#4B2F1D` | La madera oscura | Botón principal, pie de página | Texto blanco 12,2:1; `aserrin` 9,6:1 |
| `papel` | `#FCFCFA` | La hoja de la lámina | Fondo del plano de medidas | `grafito` 15,3:1 |
| `linea` | `#D5D6D0` | Trazo auxiliar | Separadores decorativos (nunca el borde de un control) | — |

- **Lavados del plano:** caras del mueble con `tiza` sobre `papel` al 3 % (frente), 9 % (arriba) y 17 % (lado), mezclados como colores opacos para que las piezas de delante tapen a las de atrás.
- **Tiza roja (D-46):** `#A63A24`, **solo para los errores** del formulario (6,0:1 sobre `plano`, 6,3:1 sobre `papel`, 5,1:1 sobre `aserrin`; texto blanco 6,5:1). Es el otro color del hilo de marcar. Nunca decora y nunca va sola: siempre con ícono y texto.
- **WhatsApp:** `#128C7E` (el verde azulado oficial) con el ícono blanco: 4,1:1 con el ícono y 3,9:1 con `plano`. El verde claro `#25D366` no llega a 3:1 con el ícono blanco.

- **Muestras de madera:** la textura real de la veta (las 4 maderas la tienen desde el B4, D-44) y, si falta, los colores de `CONTENIDO.md` §3; en **rectángulos** como las muestras de madera de un showroom (no círculos), siempre con el nombre al lado.
- **Prohibido:** degradados, sombras genéricas, más acentos. El calor lo dan las fotos y las muestras de madera, no el fondo.
- **AndeanCode (D-76):** la franja, el panel, el crédito del pie y el resumen del aviso usan los colores de la agencia, iguales a los de Musgo: `andean-paramo` `#1F3D2E` (fondo), `andean-niebla` `#E9EDE6` (texto, 10,0:1 sobre `andean-paramo`) y `andean-ocre-claro` `#D9A54A` (enlaces y el remate del símbolo, 5,3:1 sobre `andean-paramo`). Solo se usan en `src/agency/`. El verde de AndeanCode y el azul de Formón no se mezclan en un mismo componente.

## 4. Tipografía

**Una sola familia: Archivo** (variable, SIL OFL), aprovechando su **eje de ancho**. Así la tipografía es parte del dibujo técnico y no un relleno neutro.

| Rol | Ajuste | Uso |
|---|---|---|
| Títulos | Archivo, ancho **expandido (118)**, peso 650, interletra −2 % | H1 y H2: el carácter de la marca |
| Logo | Archivo, ancho **máximo (125)**, peso 700 | Solo la palabra "Formón" (§7) |
| Cotas y medidas | Archivo, ancho **condensado (72–75)**, peso 500–600, cifras tabulares | Cifras de las cotas (con "cm" más pequeño), tablas de medidas, precios |
| Texto | Archivo, ancho normal (100), peso 400; énfasis 600 | Párrafos, formularios, botones |

**Escala (px, de *The Elements of Typographic Style*):** 14 · 16 · 18 · 21 · 24 · 36 · 48 · 60 · 72, más 32 y 44 en el celular.
- Móvil: texto 17 (cuerpo) · H2 28 · H1 44. Escritorio: texto 18 · entradilla 21–24 · H2 36 · H1 72. El salto entre el H1 y el texto es parte del carácter: no se suaviza.
- **Un solo momento tipográfico fuerte por página (D-82):** el H1. Los H2 de las secciones bajan de 32/48 a **28/36** (desde la v2.1 eran casi tan fuertes como el H1, y con todas las secciones del sitio cada página tenía seis u ocho títulos gigantes compitiendo). El H1 de la portada sigue en 36/60.
- Interlineado: 1,55 en texto; 1,1 en títulos. Línea de texto: **máximo 70 caracteres**.
- Cifras en precios y medidas con `font-variant-numeric: tabular-nums`.
- Se carga con la **Fonts API de Astro** (proveedor de Google con el eje `wdth`), descargada al construir y servida desde el sitio.

**Reglas de texto (para que no parezca hecho por IA):** nada de etiquetas en MAYÚSCULAS encima de los títulos; no resaltar una sola palabra del titular con otro color o en cursiva; nada de flechas "→" pegadas a botones y enlaces; nada de cadenas "A · B · C" en la interfaz (salvo el nombre "Formón · Taller de muebles"); los números (1, 2, 3) **solo** donde hay una secuencia real (el proceso y los pasos del cotizador); **nada de bordes de color a la izquierda como adorno (D-82)**: un borde izquierdo solo marca la opción elegida de un control, una jerarquía (el submenú, los campos que dependen de otro) o un error; **nada de datos en cajas que parecen botones** (D-54); un texto no repite lo que la pantalla ya muestra justo al lado.

**Con la letra al 200 % (D-84):** las palabras se parten por los espacios, nunca a la mitad: `overflow-wrap: break-word` en el cuerpo (no `anywhere`, que deja encoger botones y celdas hasta cortar "Cotizar mi proyecto"). Las rejillas de dos columnas pasan solas a una cuando la letra crece (`minmax(min(100%, 9.5rem), 1fr)`, en `rem`, que crece con la letra). En el celular los títulos crecen con la letra hasta el ancho de la pantalla (H1 `min(44px, 12vw)`, H2 `min(28px, 9vw)`, como ya hacían A medida y El taller): al 200 % miden 47 y 35 px, más que el texto, y ninguna palabra se parte.

## 5. Composición

- **Alineación a la izquierda** en todo el sitio (como se lee un plano). Nada centrado salvo el botón flotante y los diálogos.
- **Retícula:** 4 columnas en móvil y 12 en escritorio. Margen lateral de 20 px en móvil; ancho máximo de 1200 px. Espaciado en múltiplos de 4 px.
- **Aire:** 128 px entre secciones en escritorio y 80 px en móvil. Un separador `linea` solo entre campos de un mismo grupo.
- **Nada tapa contenido:** lo fijo (la barra "Cotizar este mueble", la barra "Siguiente" del cotizador y el botón de WhatsApp) deja siempre un espacio reservado al final de la página. En la ficha del celular, el botón de WhatsApp vive **dentro** de la barra fija y no flota encima del texto.
- **Una barra de acción abajo en el celular (D-52):** en la ficha y en los pasos 1 a 4 del cotizador, la acción principal de la pantalla va en una barra fija abajo, siempre con el mismo aspecto: fondo `plano`, **borde superior `grafito` de 2 px**, botón `nogal` a lo ancho. Así, en todo el sitio, "lo que sigue" está en el mismo lugar.
- **El dibujo a la vista en el celular (D-55):** por debajo de 48 rem, el dibujo de frente de la lámina va fijo arriba (`sticky`) **dentro de su lámina**, con un alto máximo del 38 % de la pantalla (`svh`), fondo `papel` y una línea `grafito` de 1,5 px abajo, mientras se recorren sus controles (madera, tamaño, "Otra medida", la puerta). Al terminar el rótulo se va con la lámina: no tapa "Espacio que necesitas" ni lo que sigue. La página reserva ese alto arriba (`scroll-padding-top`), para que el campo con el foco nunca quede debajo. **Con el teclado abierto** (un campo de texto con el foco **y** la altura visible menor que el 80 % de la mayor vista con ese ancho, leída con `visualViewport`; el foco solo no basta, porque el botón Atrás de Android cierra el teclado y deja el foco en el campo): la barra "Siguiente" se oculta, el dibujo pasa a una franja del menor entre el 30 % de la altura visible y 160 px, y si la altura visible baja de 360 px deja de ser fijo (con el celular de lado ya no cabe). Tampoco va fijo en una pantalla de menos de 30 rem de alto sin el teclado (el mayor alto visto con ese ancho): un celular de lado o un portátil con zoom al 200 % dejaban un dibujo de unos 94 px; en su lugar de la lámina se ve completo. El campo y su error quedan siempre visibles bajo la franja.
- **Fotos protagonistas:** a sangre (de borde a borde) en móvil, **sin bordes redondeados** (la madera se corta en escuadra). Proporción 4:3 en catálogo (las imágenes son horizontales; D-43), 3:2 en galerías.
- **Nada de tarjetas genéricas:** el catálogo no usa cajas con sombra. Cada mueble es foto + nombre + puestos (si los tiene) + muestras + precio, separados por espacio en blanco. El precio (D-72) es "Desde $1.850.000" en cifras condensadas 600 de 18 px `grafito`, sin más texto: con el filtro de una madera muestra el de esa madera (`:has()`, sin JavaScript). **La tarjeta entera es un solo enlace** (D-54) y el nombre va siempre subrayado.
- **Radios con jerarquía:** fotos 0 · muestras de madera 2 px · botones y campos 6 px · diálogos 10 px.
- **Líneas de cota** como recurso estructural: separan secciones solo donde hay medidas o pasos. No son decoración.

### Bocetos (móvil)

**Inicio — portada**
```
┌──────────────────────────────┐
│ ▁ franja AndeanCode ▁▁▁▁▁▁▁▁ │
│ Formón                    ☰  │
│┌────────────────────────────┐│
││   foto del comedor         ││  ← foto a sangre
││   |◄──────── 180 cm ─────►|││  ← cota en azul tiza, se dibuja UNA vez al cargar
│└────────────────────────────┘│
│ Muebles en madera maciza,    │  ← H1 expandido, alineado a la izquierda
│ hechos en El Retiro.         │
│ Comedores, salas y alcobas a │
│ la medida de tu casa o finca.│
│ [ Cotizar mi mueble ]        │  ← nogal
│   Ver catálogo               │  ← enlace azul tiza
└──────────────────────────────┘
```

**Inicio desde el B6a (D-63).** Celular: la frase va **antes** de la foto (H1 de 36 px), luego la foto 3:2 a sangre con el dibujo "del plano al mueble" (D-64) y enseguida "¿Qué mueble buscas?": la primera fila de tarjetas asoma en la primera pantalla (390 × 844 y 360 × 780), también con la franja de AndeanCode. Sin guiones en el titular (D-84), la frase ocupa cuatro líneas: va con interlineado 1 y "¿Qué mueble buscas?" cabe en una línea desde 360 px (7,2 vw), para que la fila siga asomando. **Por debajo de 24 rem (D-77)** la foto pasa a 5:3 y el espacio antes de "¿Qué mueble buscas?" baja, para dejarle sitio a la franja; el dibujo sigue sobre la mesa porque usa el mismo recorte que la foto. Sin botones en la portada del celular ("Cotizar" está en el encabezado). PC (≥ 64 rem): dos columnas, la frase (60 px), el subtítulo y los botones "Cotizar mi mueble" y "Ver catálogo" (secundario) a la izquierda y la foto 4:3 a la derecha.
- **Tarjetas de categoría:** un solo enlace cada una (D-54): foto 4:3 (la vista de ambiente del destacado), nombre subrayado en 21 px y peso 650, la descripción de la categoría en `grafito` y "4 muebles" en cifras condensadas. 2 × 2 en el celular, 4 en fila en el PC. Sin cajas ni sombras.
- **Diferenciales (D-82, D-94):** "Lo que ofrece el taller" es **una foto y tres puntos**. La foto es taller-3, los tablones apilados con listones entre ellos para que se sequen (prueba de "madera seca" sin decirlo), con "Foto de ejemplo" debajo. **Celular:** el título, la foto 3:2 a sangre y los tres puntos en filas sin marco: una línea `grafito` de 1,5 px arriba, separadores `linea`, el título en 21 px y 650 y el texto debajo. **PC (≥ 64 rem):** la foto en 7 columnas (5:4) y, a su derecha en 5, el título y los tres puntos, alineados con el borde de abajo de la foto. Un solo momento fuerte: la foto. Antes (D-82) eran tres columnas de solo texto: sin el marco quedó correcta pero desnuda, y podía estar en cualquier sitio.
- **Proceso (D-94): la cota dibujada como en un plano.** Una **cota encadenada** `tiza` de 2 px con una línea de referencia de 1 px en cada paso y remates oblicuos de 2,5 px (como la cota de la portada). Los tiempos son las cotas: la cifra en condensada 600 de 28 px y las palabras en el ancho normal, en 16 px y 600, como el "cm" del plano ("1–2 días hábiles", "2–6 semanas"), en `tiza` porque son parte del dibujo (§7). Debajo de cada tramo, el número (condensado `tiza`), el título y el texto. **El botón "Cotizar mi mueble" va donde termina la cota**, después del último remate: es el cierre del proceso, no del paso 1. **Celular:** la cota es vertical a la izquierda, cada tiempo al lado de su línea de referencia y el botón bajo el último remate. **PC (cuando la sección mide 60 rem o más; es una consulta de contenedor, cuyo rem crece con la letra, así que con la letra al 200 % vuelve a la cota vertical en vez de cortar las palabras, D-84):** la cota cruza la página; cada tiempo va **escrito dentro de la línea**, en un hueco centrado sobre su tramo, como "180 cm" en la portada, y el botón queda a la derecha del último remate. **En el PC de Inicio, encima de la cota, un dibujo por paso** (160 × 100, 8,5 rem de alto) que cuenta "del plano al mueble": el boceto a lápiz (`grafito-suave`, trazos que se pasan de las esquinas), el plano (el mismo comedor en proyección de gabinete con los lavados de §3 y su cota "180 cm"), las piezas separadas en madera y el mueble armado y entregado, en madera, junto a una pared. Mismo comedor y misma proyección en los cuatro, con la jerarquía de trazos del plano de medidas (piezas 1,25, cotas 1, auxiliares 0,75, remates 2); la madera es el flor morado de `CONTENIDO.md` §3 pintado como en D-60 (arriba 15 % más claro, el lado 20 % más oscuro). Son decorativos para los lectores de pantalla: el texto ya dice cada paso. En el celular no van (con unos 100 px no se leen y apretaban el texto). En el celular, el título del paso es `min(21px, 9vw)`: con la letra al 200 %, "Fabricación" cabe junto a su número. **En A medida**, la misma cota sin dibujos (son de un comedor, y A medida habla de cocinas, clósets y puertas) y sin botón (la página cierra con el suyo), con "2–8 semanas".
- **Trabajos y testimonios:** fotos 3:2 sin radio con su pie y la nota "De ejemplo" (§7); los testimonios en 21 px, con el nombre y el municipio debajo.
- **Pie en el celular (D-82):** el menú en dos columnas (las secciones a la izquierda, el catálogo con sus categorías a la derecha), que pasan a una sola con la letra grande.
- **Ubicación:** franja `aserrin` con el minimapa, el horario, "Escríbenos por WhatsApp" (botón `nogal` con el ícono de WhatsApp: el texto blanco sobre `#128C7E` no llega a 4,5:1) y "Cómo llegar al taller".

**El taller (B6a).** Título y entradilla, taller-1 a sangre en el celular (3:2), la historia con taller-2 y taller-3, "Madera legal" como una sección más, con su título y sin borde (D-82), la galería (3:2, dos columnas en el PC), "Visítanos" (horario en celdas, el mapa del pueblo y los botones) y "Envíos": una frase con los municipios, no cajas con borde que parecen botones (D-54, D-82).
- **Mapa del pueblo (D-65):** lámina `papel` con marco `grafito` como el plano de medidas. Calles en `grafito` (las principales más gruesas) sobre fondo `papel`, el parque principal relleno `aserrin` con rayado `tiza`, la iglesia en `linea`, el pin `tiza` (círculo con cruz de replanteo) con la etiqueta "Parque principal" y halo `papel`, la flecha del norte y una escala gráfica de 100 m. Abajo a la derecha, "© colaboradores de OpenStreetMap" enlazado. **Se puede tocar (D-71, como se construyó en el B6b):** el pin es un botón (44 px de área) que abre una tarjeta **debajo del mapa** (no flotando encima: con la letra al 200 % taparía el texto de la sección), `papel` con marco `grafito` (sin el borde izquierdo `tiza` de antes, D-82): "Formón", el pueblo, el horario y los botones "Cómo llegar" (`nogal`) y "Cerrar"; la cierran Escape y "Cerrar", y el foco vuelve al pin. En el mapa que se toca, la etiqueta "Parque principal" va **encima** del pin, porque la iglesia queda justo al sur. **El parque está bajo el pin** (mide unos 30 m, menos que el pin en pantalla), así que su nombre es esa etiqueta; la iglesia lleva un punto `papel` con borde `grafito` de 14 px (44 px de área) que muestra su nombre al tocarlo, al pasar el mouse o con el foco. **Debajo del mapa**, "+ Acercar" y "− Alejar" (botones de 44 px con la palabra, borde `grafito`, fondo `papel`) cambian entre tres escalas alrededor del pin (200, 100 y 50 m en la escala gráfica; empieza en la del medio), sin transición; el crédito de OpenStreetMap sigue pegado al mapa. El minimapa de Inicio no tiene estos controles.

**Ficha** (v2.3, D-44). Escritorio: dos columnas hasta la lámina, **dentro de la columna de 1200 px** de la página, centrada: la galería, "El mueble", la lámina y el logo empiezan en el mismo borde, y en pantallas grandes la foto ya no se estira (en el escritorio deja de ir a sangre; en el celular sigue de borde a borde, en 4:3 en el escritorio). La izquierda se desplaza: la galería y, justo debajo, "El mueble" con la descripción y los detalles en celdas de rótulo. La derecha (26 rem, título de 60 px porque la columna es estrecha) queda fija mientras la izquierda se desplaza **solo si cabe completa en la altura de la pantalla** (consulta de altura, ≥ 66 rem); si no, se desplaza con la página. "Cotizar este mueble" va justo debajo del precio, para verse sin desplazarse en un portátil de 1366 × 768. Después, a todo el ancho: "Así se ve cada acabado" (D-51), la lámina "Medidas y espacio", las preguntas y "Más …". Celular: fotos, datos, "El mueble", lámina, preguntas y más muebles, uno debajo del otro. En los datos del celular (D-53, D-54): "Ver el plano y el espacio que necesitas" es un botón secundario y, después de las medidas, va también "Cotizar este mueble" dentro de la página; el "Cotizar" del encabezado se oculta porque la barra fija ya lo tiene.

**Las dos primeras pantallas de la ficha (D-83).** El orden de los datos es **migas → nombre → precio con su línea → entradilla → la tablilla y las maderas → medidas**, en el celular y en el PC: así el precio se ve en la primera pantalla a 390 × 844 (antes quedaba a unos 900 px) y, en el PC, "Cotizar este mueble" queda aún más arriba. Como en el PC, en el celular solo la madera elegida muestra su descripción. "El mueble" ya no lleva la celda "Acabados" (repetía "Así se ve cada acabado", que va justo debajo); quedan Fabricación, Medidas propias, Entrega y, en los tapizados, Telas. **La barra fija se esconde mientras "Cotizar este mueble" de la página se ve completo** (`IntersectionObserver` con umbral 1): nunca hay dos botones iguales a la vista ni una pantalla sin botón de cotizar, porque la barra vuelve apenas el botón empieza a salir. Se esconde bajando y desvaneciéndose en 150 ms (`transform` y `opacity`, sin mover nada de la página: su espacio al final sigue reservado); con `prefers-reduced-motion`, sin transición; sin JavaScript, la barra siempre está. Mientras está escondida, el botón de WhatsApp de la barra también (el de la página sigue en el pie y en el menú).
```
ESCRITORIO (1440, v2.3)
┌──────────────────────────────────┬──────────────────┐
│ galería 4:3                      │ Catálogo / …     │ ← fija si cabe
│ [▭][▭][▭] 1 de 3                 │ Nombre (60)      │
│ El mueble (48)                   │ entradilla       │
│ descripción grande               │ Precio           │
│ ┌ Acabados ───────────────────┐  │ [Cotizar este…]  │
│ ├ Fabricación ─┬ Medidas prop.┤  │ tablilla, madera │
│ └ Entrega ─────┴──────────────┘  │ Medidas (texto)  │
└──────────────────────────────────┴──────────────────┘
 Medidas y espacio (48)
 ┌ vista de frente ─────────┬ Espacio que necesitas ──┐
 │ silueta pintada con la   │ frase con el total       │
 │ madera + cotas           │ planta + holguras rotul. │
 ├ Mueble ┬ Medidas ┬ Madera (muestras) ┬ Tamaño ─────┤
 └ puerta ┴ nota ──────────────────────────────────────┘
 Preguntas sobre este mueble · Más comedores

ANTES (v2.2, ESCRITORIO 1440)
┌──────────────────────────────────────────────┬─────────────────┐
│ foto a sangre hacia la izquierda, casi toda   │ Catálogo / Com… │  ← columna de datos
│ la altura de la pantalla (recorte suave)      │ Comedor         │    fija al hacer scroll
│                                               │ clásico   (72)  │
│                                               │ entradilla      │
│                                               │ Precio          │
│                                               │ Madera (filas)  │
│ [▭][▭][▭]  1 de 3   ← miniaturas              │ Medidas (texto) │
│                                               │ [Cotizar este…] │
└──────────────────────────────────────────────┴─────────────────┘
 Plano de medidas (48)
 ┌─ lámina ──────────────────────────────┬─ rótulo ────────┐
 │  silueta + envolvente punteada + cotas │ Mueble          │
 │                                        │ 180 × 90 × 76   │
 │  ▬▭▬▭ 0 50 100 cm (escala gráfica)     │ ○ Comparar con… │
 │                                        │ Tamaños (elige) │
 └────────────────────────────────────────┴─────────────────┘
 ┌─ planta: paredes, mueble, espacio libre ┬─ ¿Me cabe? ──────┐
 │  rayado y cotas del espacio             │ Ancho [   ] cm   │
 │                                         │ Fondo [   ] cm   │
 │                                         │ [Comprobar]      │
 │                                         │ ✓ Cabe con holg… │
 └─────────────────────────────────────────┴──────────────────┘
 descripción grande (24)          Acabados · Fabricación · Entrega

CELULAR (390)
│ foto 3:2 a sangre, deslizable 1/3 │
│ Foto de ejemplo                    │  ← pie según el origen (§8)
│ Comedor clásico (44)               │
│ entradilla · Precio · Madera ·     │
│ Medidas · Plano (rótulo debajo) ·  │
│ ¿Me cabe? (formulario y planta)    │
│▓ [Cotizar este mueble] [WhatsApp] ▓│  ← barra fija; el contenido termina antes
```

**Catálogo** (v2.3: las pestañas de texto se reemplazan por la franja de dibujos)
```
│ Catálogo                      │
│ ┌16──┬─mesa─┬─sofá─┬─cama─┬─… │  ← un mueble por categoría, a la misma escala,
│ │Todo│Comed.│Salas │Alcob.│   │    sobre una línea de piso; nombre y número;
│ └────┴──────┴──────┴──────┴─  │    la actual en tiza; se desliza en el celular
│ ▬▭ Todos a la misma escala…   │  ← barra de 1 m
│ Madera: [Todas][Pino][Flor]…  │  ← filtro por madera (controles con borde)
│ Todo el catálogo: 16 muebles  │  ← línea de resultados (D-58)
│ ─────────────────────────────  │  ← rótulo del grupo: línea gruesa,
│ Comedores          4 muebles  │    nombre, descripción y número
│ ┌──────────┐ ┌──────────┐     │
│ │ foto 4:3 │ │ foto 4:3 │     │
│ └──────────┘ └──────────┘     │
│ ⟋── 180 cm ──⟋ ⟋─ 120 cm ─⟋   │  ← cota del ancho bajo la foto
│ Comedor      Comedor          │
```
**Sin entradilla (D-82):** "Comedores, salas, alcobas y auxiliares en madera maciza" repetía la franja de dibujos que va justo debajo. La instrucción del filtro va bajo "Madera", en 15 px `grafito-suave`: "Elige una para ver solo los muebles que se hacen en ella." Así, en el PC, la primera fila de muebles sube hacia la primera pantalla.

**Categorías en el celular (D-58).** Cada celda de la franja es un enlace a la página de su categoría, con el nombre subrayado; la actual lleva fondo `papel`, la raya `tiza` abajo y el nombre en `tiza`, sin subrayado. Los enlaces de la franja y de los títulos de grupo terminan en `#categorias`: en el celular (por debajo de 48 rem) la página nueva abre con la franja arriba y la franja se desliza hasta la categoría elegida, así que en la primera pantalla se ven la elección marcada, el filtro, la línea de resultados y la primera fila de muebles. En el escritorio también (D-61): la franja queda arriba y debajo se ven el filtro, la línea de resultados y la primera fila. **Línea de resultados:** bajo el filtro, en 17 px y peso 650 `grafito`, siempre visible; dice qué se está viendo y cuántos ("Comedores: 4 muebles", "Comedores en cedro: 3 muebles") y cambia con el filtro (`aria-live`).

Antes (v2.2):
```
│ Catálogo                      │
│ Comedores  Salas  Alcobas  Aux│  ← pestañas de texto, activa subrayada en tiza;
│                               │    en una sola línea que se desplaza de lado
│                               │    en el celular (la pestaña cortada avisa)
│ Madera: [todas][pino][flor]…  │
│ ┌──────────┐ ┌──────────┐     │
│ │ foto 4:3 │ │ foto 4:3 │     │  ← 2 columnas, sin cajas
│ └──────────┘ └──────────┘     │
│ Comedor      Comedor          │
│ clásico      compacto         │
│ ▬▬▬ desde…   ▬▬ A cotizar     │
```

**Cotizador** (v2.4, D-45). Título "Cotiza tu mueble" y una entradilla. Cinco pasos numerados (sí es una secuencia): **el mueble · madera y tamaño · acabado y cantidad · entrega y tus datos · revisar y enviar**. El paso 3 pregunta el tono y la protección (D-51, §7).
- **Línea de progreso como una cota:** una línea con un remate oblicuo en cada paso, en `tiza` continua hasta el paso actual y punteada después; número en cifras condensadas y nombre debajo. Los pasos hechos son enlaces para volver. En el celular solo se ven los números y debajo "Paso 2 de 5: madera y tamaño" (D-52), con el enlace "Paso anterior" a la derecha (desde el paso 2; alto mínimo de 44 px).
- **Un paso por pantalla**, con su título (32/48) y una frase de ayuda. **Escritorio:** abajo, tras una línea gruesa, el botón principal dice qué viene ("Continuar con el acabado") y "Volver al paso anterior" va al lado. **Celular (D-52):** en los pasos 1 a 4, el botón va en la barra de acción fija (§5): "Siguiente" en 18 px y peso 650 y, debajo, el paso que viene en 15 px ("Paso 3: acabado y cantidad"). La página reserva su alto al final. El paso 5 conserva su botón dentro de la página. En los pasos 2 a 5 del celular, la entradilla de "Cotiza tu mueble" se oculta para que el paso empiece más arriba.
- **Madera y tamaño:** la **misma lámina de la ficha** (`PlanSheet`): en el escritorio con la hoja de menos de 40 rem (como a 1024 px, con "Tu pedido" al lado), el dibujo a todo el ancho de la hoja y el rótulo debajo en dos columnas (mueble y medidas; madera y tamaño). La madera pinta el dibujo y el tamaño o "Otra medida" (ancho, fondo y alto) lo redibujan. Debajo de las maderas, **la muestra grande** con la veta real de la elegida y una **lupa** en un círculo `papel` en su esquina: tocarla abre el diálogo con la textura de cerca (D-59); es un botón (foco visible, cursor de lupa en el PC, nombre "Ver la veta del cedro de cerca"), no un radio, así que cambiar de madera nunca abre el zoom. Debajo, "Así es la veta real del cedro. Tócala para verla de cerca. En el plano, el color es solo una referencia." **En el PC (D-61)**, desde que la hoja mide 40 rem, el dibujo va a la izquierda, fijo arriba mientras se recorren los controles y nunca más alto que la pantalla, y el rótulo a la derecha en columna. Con menos de 40 rem no: las cifras del dibujo quedarían muy pequeñas. Al llegar con "Otra medida" desde la ficha, la página baja a los campos (D-59). Sin medidas, el lugar del dibujo muestra el botón secundario **"Escribir mis medidas"** (lleva al campo Largo) y el rótulo dice "Por escribir". "Otra medida" muestra el rango de cada campo ("Entre 110 y 310"); en el celular, las tres medidas van una debajo de otra. Fuera del rango, una caja con borde `tiza` sugiere el otro mueble que sí la cubre y, debajo, "cuéntanos tu proyecto a medida" (D-49). Con "Otra medida", la casilla "Quiero que me asesoren con las medidas": marcada, las medidas pasan a "(opcional)", las medidas del espacio suben junto a ella con su frase y, sin medidas, el plano dibuja el primer tamaño con la nota "Dibujo de referencia: la medida final la definimos contigo." (D-50). Debajo, "Medidas de tu espacio (opcional)", **plegado** tras el botón secundario "¿Ya mediste el lugar? Agrégalo (opcional)" (D-52): al tocarlo, el botón se cambia por los campos y el foco pasa al primero. Empieza abierto si ya tiene datos, si vienen de la URL, si tiene un error o con la casilla de asesoría (D-50).
- **"Tu pedido"** (solo escritorio): columna fija de 21 rem sobre `aserrin` con marco `grafito`, con la foto 4:3 del mueble arriba y una celda por dato; lo que falta se ve como una raya "—" en `grafito-suave` y el lector de pantalla oye "Falta elegir" (D-82: siete "Falta elegir" seguidos tapaban lo que ya se eligió).
- **El mueble siempre a la vista** (D-49): del paso 2 al 5, en el celular, una franja sobre `aserrin` con la miniatura y "Tu mueble · nombre" (no fija, para no tapar campos). En el escritorio la franja solo sale en el paso 5, que no tiene "Tu pedido".
- **Revisar y enviar:** el texto exacto del mensaje como **nota de pedido** (fondo `aserrin`, marco `grafito`, encabezado "Nota de pedido" separado con una línea punteada, la *negrita* de WhatsApp como negrita). En el escritorio, a la derecha y fija: "Enviar pedido por WhatsApp" (en una línea) con la frase "Se abre WhatsApp con el mensaje listo. Tú eliges el chat y lo envías." y los enlaces "Cambiar…" de cada paso.
- **Sin botón flotante de WhatsApp** en esta página (D-48).
```
ESCRITORIO (1440)                                   CELULAR (360)
Cotiza tu mueble (72)                               Cotiza tu mueble (44)
/───────/───────/- - - - /- - - - /                 /──/──/- -/- -/
1 El mueble 2 Madera… 3 Acabado… 4 Entrega… 5 Rev…  1  2  3  4  5
┌ Madera y tamaño (48) ─────────────┐ ┌ Tu pedido ┐  Paso 2 de 5: madera  Paso
│ ┌ lámina: dibujo a todo el ancho ┐│ │ Mueble    │  y tamaño           anterior
│ ├ Mueble      │ Medidas          ┤│ │ Madera    │  Madera y tamaño (32)
│ ├ Madera (○)  │ Tamaño (○)       ┤│ │ Tamaño    │  ┌ dibujo ┐
│ └ puerta ────────────────────────┘│ │ Falta…    │  ├ rótulo ┤
│ Medidas de tu espacio (opcional)  │ └───────────┘  [¿Ya mediste el lugar?…]
│ [Volver] [Continuar con el acabado]               ▓━━━━━━━━━━━━━━━━━━━━━━━▓
                                                    ▓[      Siguiente      ]▓ ← barra fija
                                                    ▓[Paso 3: acabado y c…]▓   (D-52)
```

**A medida (B6b, D-68).** Celular: título (44) y entradilla; **"¿Qué quieres hacer?"** con los tres proyectos, uno debajo del otro: la imagen 3:2 a sangre (se amplía al tocarla, con la lupa en su esquina), el nombre en 24 px y 650, qué hacemos, su pie (madera con muestra y lugar) y el botón secundario "Cotizar mi cocina" a lo ancho; después, "¿Otro mueble?" con su título y su enlace, sin caja ni borde (D-82). Luego "Más trabajos a medida" (la galería de D-70), el proceso (la cota encadenada de Inicio), "¿Qué madera elegir?", las preguntas y el cierre en una franja `aserrin`, con "Cuéntanos tu proyecto" (`nogal`) y WhatsApp como botón secundario (D-82: dos botones `nogal` seguidos competían). La barra fija abajo dice "Cotizar mi proyecto" con WhatsApp y se esconde mientras se ven enteros los dos botones del cierre, que llevan a lo mismo (D-83). **PC (≥ 64 rem):** el título a la izquierda y la entradilla en 24 px; los tres proyectos en una composición editorial: la cocina grande (8 columnas) y el clóset y la puerta apilados a su derecha (4 columnas), cada uno con su texto y su botón debajo; "Más trabajos" alterna el lado de la grande.
- **Guía de maderas:** cuatro celdas de rótulo (2 × 2 desde 40 rem, 4 en fila en el PC): arriba una tablilla de la veta real (16:9, borde interior), el nombre en 650, la descripción, "Buena para" y "Precio" como dos datos sin líneas entre ellos. **En el celular (por debajo de 40 rem, D-82)**, una fila por madera: la tablilla a la izquierda (28 % del ancho, 4:3) y el texto a la derecha; antes eran cuatro bloques de unos 400 px. No son controles: no llevan borde de control ni subrayado (D-54).
- **Preguntas:** el mismo `<details>` de la ficha.

**El asistente del proyecto a medida (D-67), en el cotizador.** El mismo marco del cotizador (cota de progreso, barra "Siguiente", "Tu pedido" en el PC). En el paso 1, el grupo "A medida" son cuatro filas de opción como las del catálogo. **"Dónde va":** una lámina pequeña "Así se mide" (fondo `papel`, marco `grafito`, como el plano) con el dibujo del proyecto: la cocina en planta (una pared, en L o en U, con las paredes en banda `grafito` numeradas 1, 2, 3 y flechas de cota `tiza` a lo largo) y el alto en un corte pequeño al lado; el clóset y la puerta de frente, con las cotas de ancho y alto. Las cifras escritas aparecen sobre las flechas mientras se escribe ("3,2 m"), con el halo `papel`; sin cifra, la flecha lleva el nombre ("Pared 1"). La cota del campo con el foco se resalta (D-55). La forma de la cocina se elige con tres opciones que llevan su planta dibujada en 48 × 36 px. **"Cómo lo imaginas":** el estilo en filas; el diseño en **celdas con un dibujo de frente** (líneas `grafito` de 1,5 px sobre `plano`, 3:2), dos columnas en el celular y cuatro en el PC (una celda sola al final ocupa la fila); el botón de radio va en la esquina de arriba del dibujo para que el nombre use todo el ancho de la celda (17 px; la descripción en 15 px); la elegida con la barra `tiza` de 4 px arriba, como los tonos. **Las cotas verticales de "Así se mide"** llevan el texto girado a lo largo de la línea, como en un plano, para que un nombre largo ("Alto hasta el techo") nunca se salga del dibujo; todas las cifras con el halo `papel`. La madera, con sus muestras. **Paso 5:** debajo de la nota de pedido, una celda con borde izquierdo `tiza`: "Después de enviarlo, mándanos fotos del espacio", con el ícono del clip dibujado.

## 6. Movimiento

**Idea (v2.18, D-95):** lo caro no es moverse más, sino moverse poco y bien. Todo movimiento responde a algo que hizo la persona y explica qué pasó o de dónde viene cada cosa; nada se mueve solo, salvo la portada. Todo el sitio usa los mismos tokens, así que parece hecho por la misma mano.

### 6.1 Tokens (los únicos permitidos)

| Token | Valor | Para qué |
|---|---|---|
| `--motion-fast` | **120 ms** | Respuesta al toque, *hover*, color, todo lo que sale, el precio |
| `--motion-base` | **220 ms** | Lo que entra (menú, panel, diálogos), la cota de la tarjeta, la foto que se acerca, el paso del cotizador |
| `--motion-slow` | **320 ms** | Solo el cambio de página, la foto que viaja, la raya que viaja y el plano que se ajusta |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Lo que entra o responde: arranca rápido y frena suave |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Lo que viaja de un lugar a otro (la raya, la foto, el plano) |
| `--ease-in` | `cubic-bezier(0.32, 0, 0.67, 0)` | Lo que sale, **siempre** con `--motion-fast` |

Están en `src/styles/global.css` y, para el JavaScript (el plano), en `src/domain/motion.ts`; una prueba unitaria comprueba que digan lo mismo. **Única excepción:** la coreografía de la portada (D-64, abajo), que dura unos 2,2 s pero usa las mismas curvas. PhotoSwipe recibe los tokens por sus opciones.

### 6.2 Reglas

- **Solo `transform` y `opacity`** (y `filter` solo en el fondo del panel en el PC). Nada que cambie el tamaño o la posición en el flujo: sin saltos (CLS 0). Única excepción: el desplegable de las secciones dentro del menú (`grid-template-rows`, D-74), que ocurre dentro del diálogo y no mueve la página.
- **Interrumpible:** el estado de la interfaz se anima con transiciones CSS (que se devuelven desde donde van), nunca con `@keyframes`; el plano, desde el punto en que va. Si la persona vuelve a tocar, responde al instante. Un cambio de página se cancela al primer toque o tecla.
- **Un solo movimiento por lugar.** Si algo ya se mueve, lo de al lado no.
- **Lo que no cambia no se mueve:** al cambiar de página, el encabezado, la franja y el botón de WhatsApp se quedan quietos; solo cambia el contenido.
- **La marca de lo actual viaja:** la raya `tiza` de la sección o la categoría actual se desliza hasta la nueva; el borde delantero llega primero y el trasero lo alcanza.
- **Las cifras no cuentan:** el precio y las cotas pasan directo a su valor nuevo, nunca con un contador que sube.
- **`prefers-reduced-motion`:** todo aparece sin animación y sin perder información; no hay transiciones de página. Donde el movimiento era la señal de un cambio (el plano), queda una señal sin movimiento (§6.3).
- **Lectores de pantalla:** las animaciones no agregan nada al árbol de accesibilidad; las descripciones y los avisos usan siempre el valor final.

### 6.3 Dónde hay movimiento

- **Un solo momento orquestado (D-64, "del plano al mueble"):** al cargar la portada, un trazo `tiza` de 1,5 px dibuja el contorno de la mesa sobre la foto (≈ 900 ms) y se desvanece; las líneas de referencia suben, la cota se dibuja desde el centro hacia los extremos y aparece "180 cm"; al final, la nota "Comedor clásico, 6 puestos" con su línea de llamada (unos 2,2 s en total). Nada más se anima solo. Solo CSS y SVG.
- **Cambio de página (D-96):** transición nativa entre documentos (`@view-transition`). El contenido sale en `--motion-fast` y el nuevo entra en `--motion-base` (un fundido "a través", no un cruce al 50 %, que deja letras fantasma). Donde el navegador no la soporta, la página cambia normal.
- **La foto que viaja (D-96):** solo la foto de la tarjeta tocada viaja y se convierte en la foto principal de la ficha (y vuelve al ir atrás), en `--motion-slow` con `--ease-in-out`, recortada sin deformarse.
- **La raya que viaja (D-96):** en la fila de secciones (Inicio · Catálogo · A medida · El taller) y en la franja de categorías, en `--motion-slow`; se estira hacia el destino (×1,3, anclada atrás) y se recoge al llegar.
- **Las tarjetas del catálogo (D-97):** en el PC, con el mouse o con el foco del teclado, la foto se acerca a 1,04 dentro de su marco y la cota pasa a cota resaltada: un trazo de 2 px que se dibuja desde la cifra hacia los remates (`--motion-base`). En el celular, solo la respuesta al toque. Sin cambiar a una segunda foto (queda para la v1.2.0).
- **El plano que se ajusta (D-98, precisa D-55):** al cambiar el tamaño, los puestos, la puerta o una medida escrita, las líneas, las piezas y las cotas crecen o se encogen hasta las medidas nuevas (`--motion-slow`, `--ease-in-out`), en la ficha y en el cotizador, en el frente y en la planta; lo que aparece entra con un fundido. Las cifras pasan directo a la medida nueva. Sin destello. **Con `prefers-reduced-motion`:** el dibujo cambia de golpe y, como señal sin movimiento, su fondo se pone `aserrin` durante 1 s y vuelve sin transición.
- **El precio (D-97):** al cambiar la madera, la cifra vieja sale en `--motion-fast` y la nueva entra en `--motion-fast` con 60 ms de retraso, en el mismo lugar (la celda mide lo de la cifra más ancha: nada alrededor se mueve). La tablilla de la madera cambia con el mismo fundido.
- **Menú y panel (D-99):** el menú del celular crece desde el botón "Menú" (escala de 0,96 a 1 y opacidad, `--motion-base`, `--ease-out`) y vuelve hacia él al cerrarse (`--motion-fast`, `--ease-in`). El panel de la agencia hace lo mismo desde su botón en el PC; en el celular es una hoja que sube desde abajo, su borde de origen. El "+" de las secciones del menú gira en `--motion-base`.
- **Desenfoque (D-99):** solo detrás del panel y del diálogo del cotizador, desde 48 rem (6 px sobre el oscurecido); en el celular, solo el oscurecido (en gama baja el desenfoque da tirones). El menú y el visor son opacos: detrás no se ve nada que desenfocar. Sin desenfoque con `prefers-reduced-transparency`.
- **Respuesta al toque (D-99):** lo que es un objeto (botones, muestras, flechas, miniaturas) se hunde a 0,97 y las tarjetas a 0,985 al presionarlo; las filas de opción y de madera se iluminan con `aserrin` al 50 %, como una celda de lista. Al presionar, `--motion-fast`; al soltar, `--motion-base`.
- **Imágenes sin huecos (D-100):** mientras cargan, cada imagen muestra su color promedio y, las fotos grandes, una versión de 16 px borrosa, calculados en el build. Las que cargan tarde (`lazy`) aparecen con un fundido de `--motion-base`; la foto principal de cada página, sin fundido (no toca el LCP). Sin JavaScript se ven igual.
- **El cotizador (D-101):** el paso nuevo entra 12 px desde la derecha al avanzar y desde la izquierda al volver, con opacidad (`--motion-base`). Solo entra; el recorrido, sus botones y el foco no cambian.
- **Diálogos y barras:** el diálogo del cotizador entra y sale con los tokens; la barra fija de la ficha (D-83) entra en `--motion-base` y sale en `--motion-fast`; el mini-plano del visor y las preguntas, igual.

### 6.4 Prohibido

Secciones que aparecen o suben al hacer scroll; cosas que se mueven en bucle o parpadean; rebotes, resortes y elásticos; brillos, destellos y tramas de puntos; flechas que se mueven en los botones; contadores que suben; texto que se escribe solo; paralaje y *scroll-jacking*; tarjetas que se elevan con sombra; cursores que siguen al mouse; precargadores; carruseles automáticos; botones magnéticos; animaciones de más de 320 ms (salvo la portada); un movimiento distinto en cada parte del sitio. **Sin GSAP** (D-22): CSS, SVG y un poco de JavaScript alcanzan.

## 7. Componentes base

- **Botón principal:** `nogal`, texto blanco, alto mínimo 48 px. El texto dice exactamente lo que pasa ("Cotizar este mueble", "Enviar pedido por WhatsApp").
- **Enlace:** texto en `tiza`, **siempre subrayado** (D-54; en un celular no hay mouse). Excepción: los menús (encabezado y pie), que se reconocen por estar en fila o en lista. **Las categorías de la franja de dibujos y los títulos de grupo del catálogo son enlaces** y van subrayados; la categoría actual no, porque ya está marcada (D-58). **Botón secundario:** borde de 1,5 px `grafito`, fondo `papel`, texto `grafito` en peso 600, alto mínimo de 48 px.
- **Regla de lo que se toca (D-54):** lo tocable se reconoce por su **forma**, no por el color: subrayado (enlace), borde de control o fila de opción con su radio o casilla a la vista (control), `nogal` o borde (botón). Lo que no se toca no lleva ninguna de esas formas. **Las cifras fuera de un dibujo van en `grafito`** (las medidas del rótulo, "360 × 270 cm" de "Espacio que necesitas"); `tiza` queda para los trazos y las cifras **dentro** de un dibujo, para los enlaces y para lo elegido dentro de un control. **Cota resaltada** (B5.2): trazo de 2 px y fondo `aserrin` tras la cifra; nunca subrayado ni borde de control, para que no se lea como enlace.
- **Foco del teclado:** contorno de 2 px en `tiza` con 2 px de separación, en **todo** elemento interactivo.
- **Logo "La medida":** la palabra "Formón" va **dentro** de una cota, en el hueco donde un plano escribe la medida: líneas de referencia y remates oblicuos en `tiza`, palabra en `grafito` (en el pie, blanca con remates azul claro). Texto convertido a trazos en el SVG. **Favicon:** la F clara sobre `grafito`, entre dos líneas de referencia.
- **Encabezado con la letra grande (D-55, D-69):** con el texto al 200 % nada se sale de la pantalla: en el celular, "Cotizar" y "Menú" bajan juntos debajo del logo si no caben a su lado, y el menú abierto se desplaza por dentro; en el PC, las tres secciones pasan a las líneas que hagan falta, cada una de 48 px de alto como mínimo.
- **Encabezado:** Escritorio (desde 48 rem): logo, Inicio · Catálogo · A medida · El taller y el botón "Cotizar" a la derecha, sin menú (D-73). **Móvil (D-69, D-73 y D-74):** arriba, el logo (7 rem de ancho por debajo de 40 rem, para que los tres quepan en una fila a 360 px), "Cotizar" y el botón secundario **"☰ Menú"** (las tres rayas dibujadas en CSS y la palabra escrita, 44 px de alto). **Debajo, la fila de secciones (D-73):** Inicio, Catálogo, A medida y El taller en 16 px y peso 600 `grafito`, 44 px de alto, separadas por 1,25 rem y sin subrayado (es un menú en fila, §7 Enlace); la actual en `tiza` con una raya `tiza` de 3 px pegada al borde inferior del encabezado y `aria-current`. Cabe en una línea a 360 px; con la letra grande se desliza de lado (`overflow-x: auto`, sin barra visible) y la palabra cortada en el borde avisa que hay más (nada de degradados); al cargar, la actual se desliza a la vista. El encabezado no es fijo. Para que la primera fila de categorías de Inicio siga asomando a 390 × 844 y 360 × 780 (D-63), la barra de arriba baja a 52 px (los botones de 44 px con 4 px arriba y abajo) y el H1 de la portada del celular es `min(36px, 9,2vw)`: a 360 px mide 33 px y queda en tres líneas en vez de cuatro (desde 390 px sigue en 36 px).
  - **El menú (D-74)** es un `<dialog>` modal a pantalla completa sobre `plano`: arriba "Menú" (título expandido) y "Cerrar" (botón secundario con ×). Debajo, las **4 secciones** como filas de 64 px separadas por `linea`: el nombre en 21 px y 650 y la descripción en 15 px `grafito-suave`; la actual con la barra `tiza` de 4 px a la izquierda, fondo `papel` y la nota "Estás aquí" en 14 px `tiza` a la derecha. **Catálogo y A medida** llevan a la derecha un botón cuadrado de 44 px con un "+" `tiza` dibujado (el de las preguntas, §7) que gira a "×" al abrir; al tocarlo se despliega debajo, con sangría de 1 rem y una línea `linea` vertical a la izquierda (como una cota que baja), la lista de hijos en filas de 48 px: las categorías con su conteo en cifras condensadas a la derecha y "Ver todo el catálogo", o los cuatro proyectos a medida. Se abre con `grid-template-rows` de 0fr a 1fr en `--motion-base` (instantáneo con `prefers-reduced-motion`). Catálogo viene abierto si la página es del catálogo, con la categoría actual marcada. **Las acciones van aparte:** tras una línea `grafito` de 2 px, "¿Ya sabes qué quieres?" en 15 px `grafito-suave`, **"Cotizar mi mueble"** (botón `nogal` a lo ancho) y **"Escríbenos por WhatsApp"** (botón secundario a lo ancho, con el ícono blanco en un círculo `#128C7E` de 28 px). Crece desde el botón "Menú" y vuelve hacia él al cerrarse (§6.3, D-99; nada con `prefers-reduced-motion`).
  - La sección actual se marca en `tiza` y lleva `aria-current`. **"Cotizar" conserva el contexto (D-53):** en la ficha, el del encabezado y el del pie llevan el enlace de "Cotizar este mueble" (con su madera y tamaño), y en el celular de la ficha el del encabezado se oculta porque la barra fija ya lo tiene; en `/cotizar` se marca como página actual (`aria-current`, borde `nogal` de 2 px y texto `nogal` en vez de relleno). **Migas de la ficha (D-73):** empiezan con "Inicio".
- **Pie como cajetín de plano:** fondo `nogal`. A la izquierda, el logo grande y el menú; a la derecha (debajo en móvil), un **cajetín** con marco exterior grueso: "Desde 1988" en cifras condensadas, una celda dominante con el nombre, el taller (dirección de ejemplo) y el horario, y la celda del **aviso de taller ficticio** en `aserrin` para que se lea primero. Debajo, "Negocio ficticio con fines de demostración." y la **tarjeta de AndeanCode** (ver abajo), y el enlace a privacidad.
- **Precio de referencia (D-72):** una cifra y una línea, nada más. En la ficha, "Desde $3.650.000" en cifras condensadas 600 (30 px en el PC, 26 en el celular) `grafito`, con "Desde" en el texto normal de 17 px; debajo, una sola línea de 15 px `grafito-suave`: "Precio de referencia. El final depende de la madera, la medida y el acabado." Cambia con la madera elegida (`:has()`). En el paso 2 del cotizador, la cifra va a la derecha de cada madera en 16 px condensada `grafito` ("desde $3.650.000"); en "Tu pedido" y en la franja "Tu mueble", la fila "Precio de referencia". Sin tachados, sin "oferta", sin color propio: la jerarquía la da el tamaño de la cifra.
- **Tablilla de madera (RF-14, v2.3):** en la columna de datos, entre el precio y las maderas, una tabla cortada de la madera elegida con su veta real (proporción 22:7 en el celular, 4:1 en el escritorio, radio de 2 px, borde interior y un canto más oscuro abajo). Cambia con CSS `:has()`, sin JavaScript. **Desde el B8 (D-79)** es un botón con la lupa en su esquina (como la muestra grande, D-59), "Ver la veta del cedro de cerca", que abre la veta de la madera elegida en el visor ampliable. En el escritorio, solo la madera elegida muestra su descripción, para que la columna fija quepa en la pantalla.
- **Muestra de madera:** fila completa de 44 px o más (la muestra sola no llega al mínimo táctil): muestra de 44 × 28 px, nombre y descripción corta. Muestra con radio de 2 px y borde interior de 1 px; la seleccionada lleva un contorno `tiza` separado 3 px y el nombre en 650. **Textura:** si la madera tiene imagen de veta, se usa como fondo (imagen pequeña y optimizada); si no, el color de `CONTENIDO.md` §3. En listas compactas (catálogo) va solo la muestra de 28 × 18 con el nombre en el `title` y en texto oculto.
- **Muestras de tono (D-51):** tablillas de la madera elegida con el tono encima (proporción 5:2, radio de 2 px, borde interior y canto más oscuro abajo, como la tablilla de RF-14). La capa del tono se pinta en CSS: los tintes multiplican la veta y el blanco envejecido es un velo encima (`CONTENIDO.md` §4); "No sé, recomiéndenme" es una tablilla vacía con borde punteado. Siempre con "Es una simulación. Pide la muestra". **En la ficha**, "Así se ve cada acabado" va entre "El mueble" y la lámina: las 5 tablillas en fila en el escritorio (nombre en 650 y descripción debajo); siguen a la madera elegida arriba con `:has()` y la frase dice cuál es; debajo va "Lo eliges al cotizar." (D-54). **En el celular (D-83)**, una rejilla de 3 + 2 con el nombre bajo cada tablilla, y **la descripción del tono que se toque, debajo de la rejilla** ("Miel: dorado y cálido."), como las maderas: las tablillas son botones de radio que solo sirven para ver (la elegida con el contorno `tiza` separado 3 px y el nombre en 650, como la muestra de madera); empieza en Natural; sin JavaScript (`:has()`). No eligen el pedido: eso lo dice "Lo eliges al cotizar.". Antes, las 5 una debajo de otra con su descripción medían unos 650 px. Debajo, "Y encima, una protección" en celdas de rótulo y la regla del blanco. **En el cotizador**, "¿De qué color la quieres?" son celdas de rótulo con la tablilla: tres columnas desde 40 rem (la elegida con barra `tiza` de 4 px arriba y contorno `tiza` en la tablilla) y filas en el celular (tablilla a la izquierda, barra a la izquierda). "¿Cómo la protegemos?" usa las filas de siempre; con el blanco envejecido, "Aceite" queda desactivado con la razón, y si estaba elegido pasa a laca mate con un aviso (`aria-live`).
- **Galería:** una tira de fotos que se desliza con el dedo (`scroll-snap`), con miniaturas debajo (la actual con contorno `tiza`) y "1 de 3". Un script pequeño mueve la tira al tocar una miniatura y actualiza el contador; sin JavaScript se sigue deslizando (D-41).
- **Galería de trabajos (D-70):** para El taller, los trabajos de Inicio y A medida. **PC (≥ 64 rem):** grupos de tres en 12 columnas, una imagen grande (8 columnas, alta como las dos pequeñas juntas) y dos pequeñas apiladas (4 columnas); el lado de la grande alterna en cada grupo. **Tableta (48–64 rem):** dos columnas, la primera a lo ancho. **Celular:** carrusel horizontal con `scroll-snap`, cada imagen al 84 % del ancho para que asome la siguiente, y debajo "1 de 6" con dos **flechas pequeñas** (D-75): círculos de 36 px con borde `grafito` de 1,5 px y fondo `papel`, con el chevrón dibujado, en un área de 44 px; la que no lleva a nada queda con el borde `linea` y `aria-disabled` (sigue en su lugar y conserva el foco). Imágenes 3:2 sin radio (la grande del PC se recorta con su `object-position`). **Pie:** el nombre en 650, una línea con la muestra de la madera (28 × 18 px, la veta real) y su nombre, el lugar en `grafito-suave` si se sabe y la nota "De ejemplo, imagen generada con IA" (D-33: el origen se dice donde se ve la imagen; también en la ampliada). **Ampliar:** cada imagen es un botón con una lupa en un círculo `papel` en su esquina (como la muestra grande, D-59); abre un `<dialog>` a pantalla completa sobre `grafito`. **Desde D-75:** arriba, "3 de 6" en cifras condensadas blancas a la izquierda y "Cerrar" a la derecha; en el medio, una **tira con `scroll-snap`** con todas las imágenes enteras (`contain`), que se pasa deslizando el dedo (o con el panel táctil del PC) y con las flechas del teclado; a los lados, **flechas pequeñas**: círculos `papel` de 36 px al 90 % con el chevrón `grafito`, en un área de 44 px, centrados en vertical sobre la imagen (alternativa de un toque, WCAG 2.5.1); la que no lleva a nada se atenúa al 30 % con `aria-disabled` (no se oculta ni se desactiva, para que el foco del teclado no se pierda). Abajo, el pie en blanco. Se cierra con Escape, con Atrás del celular y con "Cerrar". Las imágenes grandes se descargan solo al abrir y al acercarse (`loading="lazy"` dentro de la tira); con `prefers-reduced-motion`, el paso con las flechas es instantáneo.
- **Pie de foto:** según el origen de la imagen (D-35): "Foto de ejemplo", "Imagen ilustrativa generada con IA" o "Ilustración provisional". Las fotos reales de El taller llevan "Foto de ejemplo" (D-81), y toda sección que muestra imágenes generadas lleva su nota (D-81).
- **Visor ampliable (D-79, B8):** el mismo para las fotos de la ficha, los trabajos (Inicio, El taller, A medida) y la veta de la tablilla. Hecho con PhotoSwipe, con el aspecto de la galería ampliada de D-75: fondo `grafito` al 96 %; arriba a la izquierda "2 de 5" en cifras condensadas blancas y a la derecha "Cerrar" (botón blanco con texto `grafito`, 44 px); a los lados, las flechas pequeñas (círculo `papel` de 36 px en un área de 44 px); abajo, el pie en blanco (nombre en 650, el detalle y la nota de origen al 85 %) y, a la derecha del pie, el grupo **− / + / "Tamaño normal"** (botones de 44 px con borde blanco de 1,5 px y radio de 6 px; el que no puede hacer nada queda atenuado con `aria-disabled`). **Cómo se usa:** en el PC, clic o rueda para ampliar en ese punto, arrastrar para moverse (cursor de mano), flechas del teclado para pasar de foto, `+` y `-` para ampliar y reducir, Escape para cerrar; en el celular, dos dedos o doble toque para ampliar y un dedo para moverse; sin ampliar, deslizar pasa de foto; ampliada, nunca. **Mini-plano:** solo mientras la imagen está ampliada, abajo a la derecha, sobre la imagen: la foto entera en 88 px de ancho (64 en el celular) con un marco blanco de 1 px y un rectángulo `tiza-clara` de 1,5 px que marca la parte que se ve, como el "detalle A" de un plano. Aparece y se va con un desvanecido de 150 ms (nada con `prefers-reduced-motion`). La foto de la página es un botón con `cursor: zoom-in` y la lupa en su esquina; al abrir, la imagen crece desde ella (sin animación con `prefers-reduced-motion`).
- **Plano de medidas (`MeasurePlan`), una lámina técnica:**
  - **Hoja:** fondo `papel`, marco exterior de 1,5 px `grafito` y marco interior fino a 8 px. A la derecha (debajo en móvil), su **rótulo**: el mueble, las medidas en cifras condensadas grandes en `grafito` ("ancho × fondo × alto" debajo; fuera del dibujo, así que no van en `tiza`, D-54), los tamaños como botones de radio, cada uno con su medida (es el único selector de tamaño de la ficha: en la columna de datos las medidas van en texto, con un enlace al plano; D-41).
  - **Dibujo:** la **silueta del tipo de mueble** (D-34) hecha de piezas con los tres lavados de §3; la **envolvente** (la caja que miden las cotas) en línea punteada fina.
  - **Jerarquía de trazos** (en px de pantalla, `vector-effect: non-scaling-stroke`): piezas 1,25 · cotas 1 en `tiza` · líneas auxiliares 0,75 · remates oblicuos de 2 px en los extremos de cada cota.
  - **Cota resaltada (D-55):** mientras se escribe una medida de "Otra medida", su cota lleva un trazo de 2 px y un fondo `aserrin` tras la cifra; las demás quedan igual.
  - **Al cambiar (D-55, D-98):** el dibujo se ajusta a las medidas nuevas (§6.3), sin destello, y el aviso "Dibujo actualizado: 220 × 100 × 76 cm" para lectores de pantalla; con `prefers-reduced-motion`, cambia de golpe y su fondo queda `aserrin` 1 s como señal sin movimiento.
  - **Letra de la lámina (D-55):** la instrucción del paso ("Toca una madera o un tamaño y mira cómo cambia tu mueble en el plano.") en 17 px `grafito`, los rótulos de las celdas en 16 px o más y el "cm" del dibujo en 12 px o más.
  - **Halo (D-60):** todas las cifras y los textos del dibujo llevan un halo `papel` de 3 px (trazo detrás del texto), porque pueden caer sobre la madera y la tiza sobre la madera no llega a 4,5:1.
  - **Cifras:** condensadas en peso 600 con "cm" más pequeño; unos 16 px en móvil y hasta ~30 px en escritorio (el dibujo escala, los trazos no).
  - **Escala humana:** una **escala gráfica** (0–50–100 cm, "escala del frente") siempre visible. La **puerta de 210 cm** es opcional: un interruptor apagado al inicio, porque achica los muebles anchos. **Va junto al dibujo (D-59)**, en su esquina de arriba a la derecha y dentro de la zona fija: ícono de puerta y "Comparar con una puerta" en 14 px, con un área para tocar de 44 px o más; sin dibujo no aparece, y con el teclado abierto se oculta.
  - Todos los tamaños de un mueble comparten escala (`fitTo`): el dibujo crece y se encoge de verdad.
  - **Nombres de las medidas según el mueble (D-56):** bajo las cifras del rótulo, "largo × ancho × alto" en el comedor y la mesa de centro, "ancho × largo × alto" en la cama y "ancho × fondo × alto" en el resto.
  - Accesible: `role="img"` con su descripción ("180 cm de largo, 90 de ancho y 76 de alto", con los nombres del mueble) y las medidas también en texto en el rótulo.
- **La lámina en la ficha (v2.3, D-44): dos vistas en una hoja.** La vista de frente y la planta **"Espacio que necesitas"**, con un solo rótulo. En el escritorio ancho (≥ 1280 px) las vistas van lado a lado y el rótulo corre a lo largo del borde inferior, como en una lámina real (Mueble · Medidas · Tamaño; D-59: sin madera, sin la puerta, que va junto al dibujo, y sin la nota de la escala, que pasa a las preguntas). En el PC la lámina cabe en la pantalla (D-61): con tres tamaños o más, "Tamaño" va en dos columnas en orden de lectura (sin cortar los nombres), y los dibujos conservan su tamaño; por debajo, las vistas una sobre otra con el rótulo a la derecha; en el celular, frente, rótulo y planta. El dibujo de frente se centra en su panel y ocupa casi todo su ancho.
  - **El mueble se pinta con la madera elegida (D-60):** la veta llevada al 70 % hacia el color de referencia de la madera, para que se vea en las superficies (tablero, frentes) y no solo en los bordes: el frente sin lavado, arriba con un lavado blanco del 15 % y los lados un 20 % más oscuros. La elige la selección de madera de arriba en la página (D-59: la lámina de la ficha ya no repite las muestras).
  - **"Espacio que necesitas":** título (24) y la frase "Para usarlo cómodo necesitas un espacio de **360 × 270 cm** (ancho × fondo), con 90 cm alrededor para correr las sillas y pasar." (la cifra en `grafito` y peso 650, D-54), con los metros después: "360 × 270 cm (3,6 × 2,7 m)" (D-56). **En los comedores, la planta dibuja las sillas (D-57):** rectángulos de 45 × 45 cm con el lavado de arriba, junto al borde de la mesa, dentro de la holgura (así se entiende para qué son los 90 cm); el comedor de tablón, con dos bancas de 35 cm de fondo a lo largo y una silla en cada cabecera. La planta muestra el mueble desde arriba, la pared del fondo (si va contra la pared), el espacio libre rayado en `tiza` con sus centímetros **escritos dentro** de cada zona y, desde cierto ancho del dibujo, para qué sirve ("para correr las sillas y pasar"); las cotas del total arriba y a la derecha. Sin leyenda aparte. Cambia con el tamaño elegido.
  - **Estilo de dibujo técnico:** cotas encadenadas (el total y, debajo, las partes del frente, como el ancho de cada puerta) y notas con línea de llamada ("puerta", "cajón", "entrepaño"). **En el celular solo lo esencial:** las cotas principales; las cotas encadenadas y las notas aparecen desde que el dibujo mide unos 26 rem.
- **Preguntas por mueble (v2.3):** al final de la ficha, `<details>` sin JavaScript, con una línea gruesa arriba y separadores `linea`; el "+" en `tiza` gira a "×" al abrir. Se generan desde los datos del mueble (`CONTENIDO.md` §7).
- **Categorías como dibujos (v2.3):** franja con un mueble por categoría (el destacado, o el más alto), dibujados con el mismo `measure-plan.ts` y a una sola escala, sobre una línea de piso; nombre y número de muebles debajo. "Todo" muestra el total en cifras condensadas grandes. La actual: fondo `papel`, dibujo y nombre en `tiza` y una línea `tiza` de 3 px abajo. Debajo, una escala gráfica de 1 m.
- **Cota de la tarjeta (v2.3):** bajo la foto, una línea `tiza` de borde a borde con remates oblicuos y el ancho del mueble en cifras condensadas ("180–220 cm" si tiene varios tamaños). Decorativa para los lectores de pantalla, que leen el ancho en texto. Es un dibujo, así que sigue en `tiza` (D-54). **Puestos (D-54):** bajo el nombre, en `grafito` y 16 px, "6 u 8 puestos" si los tamaños los dicen; no se repite si el nombre ya los nombra.
- **"¿Me cabe?" (hasta la v2.2; desde D-44 se replantea para A medida en el B6), una segunda lámina en planta:** el mismo papel y el mismo marco que el plano. El dibujo es la **vista desde arriba**: paredes como bandas gruesas `grafito` (como en un plano de arquitectura; sin fondo, las paredes laterales terminan en una línea de corte), el mueble con su silueta y el lavado de arriba, el **espacio libre recomendado** rayado en `tiza` con sus centímetros, y las cotas del espacio en `tiza`. Si no cabe, el mueble atraviesa la pared, lo que sobra va con rayado cruzado `grafito` y una cota `grafito` da la medida del mueble. El rótulo lleva el título, una frase de ayuda, los campos "Ancho del espacio" (con "De pared a pared, donde va el mueble") y "Fondo del espacio (opcional)" con "cm" dentro del campo, el botón "Comprobar" (borde `grafito`, fondo `papel`, porque la acción principal de la página sigue siendo cotizar) y el resultado. Antes de escribir, muestra el espacio que necesita el mueble en cifras grandes. **Los tres resultados se distinguen por la forma del ícono, no solo por el color:** círculo `tiza` lleno con ✓ (cabe con holgura), círculo `tiza` de contorno con una raya (cabe justo) y cuadrado `grafito` con ✕ (no cabe); no se agrega ningún color. En el celular, el formulario y el resultado van antes del dibujo.
- **Campos del formulario (v2.4, para todas las edades):** etiqueta encima en 18 px y peso 600 (nunca solo un *placeholder*); campo de 56 px de alto, texto de 19 px, borde de 1,5 px `grafito-suave` sobre `papel` y radio de 6 px; las medidas con cifras condensadas. **Medidas en metros o centímetros (D-56):** sin "cm" dentro del campo; el teclado decimal; encima de "Otra medida" y del espacio, "Escríbelas en metros (2,5) o en centímetros (250)."; al salir de un campo con metros, debajo, "Entendimos 2,5 m = 250 cm" en `grafito`. Los nombres de las medidas cambian según el mueble, con su aclaración en `grafito-suave` debajo de la etiqueta ("de punta a punta"). El espacio pregunta "Largo de la pared" y "Espacio al frente" (en comedores, "Largo del comedor" y "Ancho del comedor"). "(opcional)" en `grafito-suave` junto a la etiqueta. Las opciones son filas de 56 px dentro de un marco `grafito` (como las celdas de un rótulo), con un botón de radio de 22 px; la elegida lleva una barra `tiza` de 4 px a la izquierda.
- **Errores (D-46):** al tocar "Continuar", un cuadro arriba del paso ("Faltan 2 datos para continuar") con un enlace a cada campo, y bajo cada campo el mensaje en tiza roja con un cuadrado lleno con "!". El campo con error lleva borde de 2 px en tiza roja y `aria-invalid`. El texto dice qué hacer (`CONTENIDO.md` §9).
- **Diálogo de modo demo:** `<dialog>` centrado, radio de 10 px, marco `grafito`; título expandido, el texto en "usted" (`CONTENIDO.md` §9) y los botones "Abrir WhatsApp" y "Volver al pedido" a todo el ancho.
- **Nota "De ejemplo":** texto pequeño en `grafito-suave`, sin borde (D-82: el borde izquierdo `tiza` se repetía unas 15 veces y era adorno), en testimonios y trabajos.
- **WhatsApp flotante:** círculo `#128C7E` de 56 px con el ícono de Simple Icons y `aria-label`, abajo a la derecha respetando el área segura. La página reserva espacio al final para que nunca tape el último contenido. En la ficha del celular no flota: va dentro de la barra fija. En el cotizador no aparece (D-48).
- **Piezas de AndeanCode (D-76, D-77), con el aspecto de Musgo y la tipografía de Formón.** Todas sobre `andean-paramo`, con el texto en `andean-niebla`, los enlaces en `andean-ocre-claro` subrayados y el **símbolo** (las montañas en hueso con la cima dorada) a su izquierda. El foco del teclado es blanco sobre el verde.
  - **Franja:** arriba de todo, antes del encabezado, de 44 px de alto y 14 px de letra, en una sola línea. Celular: el símbolo (32 px), "Sitio demo", "Qué tiene este sitio" (botón con aspecto de enlace, en 600) y la X (44 × 44). Desde 48 rem: el texto largo con "Conversemos", "Privacidad", el botón del panel y la X. No es fija. Al cerrarla desaparece de inmediato y no vuelve durante la visita. **Con la letra grande** (cuando la franja mide menos de 12 rem; es una consulta de contenedor, cuyo rem crece con la letra, así que con la letra normal nunca pasa): la fila pasa a una rejilla, con el símbolo, "Sitio demo" y la X arriba (la X a la derecha) y "Qué tiene este sitio" debajo del texto. Antes, a 360 px con la letra al 200 %, la X se salía 11 px de la pantalla.
  - **Panel "Qué tiene este sitio":** popover nativo. En el celular, una hoja que sube desde abajo a todo el ancho, con las esquinas de arriba redondeadas (10 px); desde 48 rem, un recuadro centrado de 32 rem con radio de 10 px. El fondo de la página se oscurece con `andean-paramo` al 60 %. Título de 24 px expandido con el símbolo (40 px), la X arriba a la derecha, la entrada, la lista (cada punto con una raya `andean-niebla` al 20 % a la izquierda; los que llevan a una función, subrayados en `andean-ocre-claro`), "Hablemos de su sitio con AndeanCode" en 600 y "Aviso de privacidad" en 14 px.
  - **Crédito del pie:** "Negocio ficticio con fines de demostración." en 14 px sobre el `nogal`, y debajo la tarjeta `andean-paramo` con radio de 6 px, el símbolo (40 px) y "Sitio de demostración elaborado por AndeanCode · Estudio digital del Oriente. Conversemos".
  - **Nota del modo demo:** dentro del diálogo del cotizador, tras una línea `linea`, "¿Le gustaría algo así? Conversemos" en `tiza` (es un enlace dentro de un componente de Formón: no lleva el verde, §3).
  - **Aviso de privacidad:** la estructura de Musgo con la tipografía y los colores de Formón: el H1, la fecha en 14 px `grafito-suave`, la introducción en la entradilla; "En resumen" en un recuadro `papel` con borde `linea`; una fila por sección (título de 24 px a la izquierda en 4 columnas y el texto a la derecha en 8, desde 64 rem; una columna en el celular), con el texto en un máximo de 70 caracteres; "Sus derechos y preguntas" resaltado en `aserrin`.

## 8. Fotos

**Estilo:** luz natural cálida; madera maciza de tono medio; casas de finca y ambientes campestres; fondos claros y ordenados; el mueble ocupa la mayor parte del cuadro. Mismo tono en todas (si hace falta, una corrección suave igual para todas).
**Prohibido:** personas reconocibles, marcas o logos visibles, fotos de mueblerías reales, Unsplash+, marcas de agua.
**Fuentes (D-33):** imágenes **generadas con IA** para las tomas muy específicas (la portada y las vistas de un mismo mueble, para que sean coherentes entre sí) con una herramienta que permita el uso comercial; fotos de Unsplash y Pexels para lo demás; Wikimedia Commons para El Retiro. **Lo real no se genera:** el pueblo y el mapa son reales. Las imágenes generadas se revisan a tamaño completo (~2000 px), sus `alt` describen el mueble sin llamarlo foto y el sitio dice en un lugar visible que algunas imágenes son generadas con IA. Todo se registra en `CREDITOS.md` (las generadas, con la herramienta y la fecha).

| Uso | Cantidad |
|---|---|
| Portada (un comedor, de frente, con espacio para la cota) | 1 |
| Muebles: 1 por mueble + 2 extra en los 4 destacados | 24 |
| Taller (3 fotos reales) y trabajos realizados (3 generados con IA, D-70) | 6 |
| A medida (cocina, clóset, puerta), generadas con IA (D-70) | 3 |
| El Retiro (iglesia o calle, Wikimedia) | 1 |
| **Total** | **≈ 35** |

## 9. Revisión contra lo genérico (qué cambió de la v1.0 y por qué)

La skill frontend-design advierte que los diseños hechos por IA tienden a repetir ciertos patrones. La v1.0 caía en el más común:

| v1.0 | Problema | v2.0 |
|---|---|---|
| Fondo crema `#F7F2EA` + serif Fraunces + acento café-terracota | Es la combinación por defecto de las páginas generadas por IA | Fondo "papel de plano" casi neutro, una sola familia grotesca con eje de ancho y **azul tiza** como acento, sacado del oficio |
| Tarjetas con foto, sombra y radio iguales | El "kit de tarjetas SaaS" | Fotos a sangre sin cajas; radios según jerarquía |
| Muestras de madera en círculos | Genérico | Rectángulos, como las muestras reales |
| Sin un elemento propio | Nada para recordar | El **plano de medidas**, útil para comprar y único del nicho |
| Animaciones sin definir | Riesgo de "todo aparece al hacer scroll" | Un solo momento (la cota de la portada) + movimiento solo en respuesta a acciones |

**v2.17 (21-dic, dos secciones de Inicio; D-94).** "Lo que ofrece el taller" y "Así hacemos tu mueble" eran correctas pero genéricas: no usaban las dos fortalezas de Formón, las fotos y el dibujo técnico (§2).

| v2.16 | Problema | v2.17 |
|---|---|---|
| Lo que ofrece: tres columnas de solo texto | Sin el marco de antes quedó desnuda; mucho espacio vacío | La foto de los tablones secándose y los tres puntos a su lado |
| Proceso: cota de 1,5 px, remates pequeños, tiempos en condensada de 18 px | Tímida; la letra angosta no combinaba con el resto | Cota de 2 px con líneas de referencia; los tiempos como las cotas del plano, dentro de la línea en el PC |
| "Cotizar mi mueble" pegado bajo el paso 1 | Parecía solo de ese paso | El botón donde termina la cota |
| Proceso solo con texto | No contaba "del plano al mueble" | En el PC, un dibujo por paso: boceto, plano, piezas y mueble entregado |

**v2.16 (21-dic, pulido B9a; D-82 a D-84).** El sitio ya tenía todo, pero en el celular y en el PC se sentía sobrecargado, y en las pruebas las personas mayores se quedaban en la primera pantalla y no leían secciones largas:

| v2.15 | Problema | v2.16 |
|---|---|---|
| H2 de 32/48, casi como el H1 | Seis u ocho títulos gigantes por página: agresivo, sin jerarquía | H2 de 28/36; el H1 es el único momento fuerte |
| Bordes `tiza` a la izquierda en notas y celdas | Adorno repetido, señal típica de sitio hecho con IA | Sin borde; solo marcan selección, jerarquía o error |
| Ficha: el precio a ~900 px, dos "Cotizar" a la vista, la celda Acabados repetida, 5 tonos apilados | La primera pantalla no decía cuánto cuesta y todo competía | Precio junto al nombre, la barra se esconde mientras se ve el botón, tonos en 3 + 2 con su descripción al tocarlos |
| "Por qué comprar en Formón" en tres celdas; envíos en cajas; dos botones `nogal` seguidos | Plantilla, cajas que parecen botones, acciones que compiten | "Lo que ofrece el taller" sin marco; una frase; WhatsApp secundario |
| `overflow-wrap: anywhere` | Con la letra al 200 %, "Cotizar mi proyecto" se cortaba a la mitad | `break-word` y rejillas que pasan a una columna |

**v2.3 (12-dic, ronda de diseño del B4; D-44).** La revisión en el celular y en el PC mostró que el sitio funcionaba pero "se veía muy simple y no transmitía lo que el taller es capaz de hacer":

| v2.2 | Problema | v2.3 |
|---|---|---|
| El plano del taller solo dentro del plano | Catálogo y ficha genéricos | Categorías como dibujos a escala, cota bajo cada tarjeta, rótulos de grupo y de detalles |
| Muestras de madera de color liso | No vendían la madera | Tablilla y muestras con la veta real; el plano se pinta con la madera elegida |
| "¿Me cabe?" con campos en la ficha | Aporta poco con tamaños fijos | "Espacio que necesitas" fijo, con las medidas sobre el dibujo; la herramienta pasa a A medida, al revés |
| Descripción después del plano; hueco bajo la galería en el PC | No vendía en orden y se veía desordenado | Dos columnas: galería y "El mueble" a la izquierda, datos fijos (si caben) a la derecha; luego lámina y preguntas |
| Sin ancho máximo en la ficha; "El mueble" no alineado con la galería | En pantallas grandes la foto se estiraba y el contenido se descuadraba | Ficha en la columna de 1200 px, centrada; todo empieza en el mismo borde |

**v2.1 (6-dic, segunda ronda; D-36).** La muestra de la ficha completa mostró que el diseño era correcto pero tímido:

| v2.0 | Problema | v2.1 |
|---|---|---|
| Plano como caja lineal sobre fondo `aserrin` | Parecía un boceto, y el fondo beige, relleno; un prisma no se reconoce como mueble | Lámina técnica con rótulo, jerarquía de trazos, lavados, envolvente punteada y la silueta del mueble según su tipo |
| Puerta de referencia siempre visible | Achicaba los muebles anchos cerca del 40 % | Escala gráfica siempre; puerta opcional |
| Logo con la cota debajo | Correcto pero tímido | La palabra dentro de la cota: "Formón es la medida" |
| H1 60 / H2 36 | Poco contraste con el texto | H1 72 / H2 48 en escritorio, 44 / 32 en móvil, y más aire |
| Pie como lista de datos | Parecía un formulario | Cajetín de plano con jerarquía real |
| Menú hamburguesa | Esconde 3 enlaces que caben a la vista | Navegación visible, sin JavaScript |
