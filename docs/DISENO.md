# Diseño — Demo Formón

> **Este documento es el punto de partida, no un techo (D-30).** Si con frontend-design se ve una forma de que el diseño quede claramente mejor, se propone con argumentos antes de construirla y, si se aprueba, primero se actualiza este archivo. No se negocian: accesibilidad AA, Lighthouse móvil en verde y contenido honesto.
> Dirección visual del taller ficticio y cómo se ve cada página. Hecho con la skill **frontend-design** a partir del brief de `ALCANCE.md`. Claude Code debe usar esa skill **siguiendo este documento**: la skill aporta el criterio y este archivo, la marca.
> Versión 2.2 · 11-dic-2026 (B4: tarjetas 4:3, tamaños en el rótulo del plano y "¿Me cabe?", D-41 a D-43; la 2.1 fue la segunda ronda de diseño del B3, D-36; la 2.0 reemplazó a la 1.0: ver §9)

## 1. Brief

- **Tema:** un taller familiar de muebles en madera maciza de El Retiro, el pueblo de los ebanistas.
- **Público:** familias de Medellín y dueños de fincas y casas campestres de Llanogrande y el Oriente. Compran por celular, comparan, y quieren saber **si el mueble cabe y cuánto cuesta** antes de ir al pueblo.
- **Trabajo principal de la página:** llevar al visitante de "me gusta este comedor" a "le mandé el pedido por WhatsApp con mis medidas".

## 2. Concepto: el plano del taller

En un taller de El Retiro, todo mueble empieza en un **plano**: un dibujo a lápiz con sus **cotas** (las líneas con flechas que marcan las medidas), y en la madera se marca el corte con la **tiza azul** del hilo de marcar. Ese es el mundo visual de Formón:

- La foto muestra **el mueble terminado** (madera, calidez).
- El dibujo técnico muestra **que está hecho a la medida** (precisión, oficio).

**Lo memorable (solo una cosa):** el **plano de medidas**. Es una **lámina técnica**: la silueta del mueble según su tipo (mesa, gabinete, cama…; D-34) dibujada en proyección de gabinete (frente en verdadera forma, fondo a 30° y a la mitad), con su envolvente punteada y las cotas de ancho, fondo y alto en azul tiza. Detalle en §7. **Cambia en vivo** cuando el visitante elige un tamaño en la ficha o escribe sus medidas en el cotizador. Responde a algo que el cliente sí se pregunta ("¿me cabe?") y conecta la ficha con el cotizador. Todo lo demás es sobrio y le deja el protagonismo a las fotos y a ese dibujo.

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
- **WhatsApp:** `#128C7E` (el verde azulado oficial) con el ícono blanco: 4,1:1 con el ícono y 3,9:1 con `plano`. El verde claro `#25D366` no llega a 3:1 con el ícono blanco.

- **Muestras de madera:** la textura real de la veta cuando exista y, mientras tanto, los colores de `CONTENIDO.md` §3; en **rectángulos** como las muestras de madera de un showroom (no círculos), siempre con el nombre al lado.
- **Prohibido:** degradados, sombras genéricas, más acentos. El calor lo dan las fotos y las muestras de madera, no el fondo.
- La franja y el panel de **AndeanCode** usan los colores de la agencia (`ARQUITECTURA.md` §8.1). El verde de AndeanCode y el azul de Formón no se mezclan en un mismo componente.

## 4. Tipografía

**Una sola familia: Archivo** (variable, SIL OFL), aprovechando su **eje de ancho**. Así la tipografía es parte del dibujo técnico y no un relleno neutro.

| Rol | Ajuste | Uso |
|---|---|---|
| Títulos | Archivo, ancho **expandido (118)**, peso 650, interletra −2 % | H1 y H2: el carácter de la marca |
| Logo | Archivo, ancho **máximo (125)**, peso 700 | Solo la palabra "Formón" (§7) |
| Cotas y medidas | Archivo, ancho **condensado (72–75)**, peso 500–600, cifras tabulares | Cifras de las cotas (con "cm" más pequeño), tablas de medidas, precios |
| Texto | Archivo, ancho normal (100), peso 400; énfasis 600 | Párrafos, formularios, botones |

**Escala (px, de *The Elements of Typographic Style*):** 14 · 16 · 18 · 21 · 24 · 36 · 48 · 60 · 72, más 32 y 44 en el celular.
- Móvil: texto 17 (cuerpo) · H2 32 · H1 44. Escritorio: texto 18 · entradilla 21–24 · H2 48 · H1 72. El salto entre títulos y texto es parte del carácter: no se suaviza.
- Interlineado: 1,55 en texto; 1,1 en títulos. Línea de texto: **máximo 70 caracteres**.
- Cifras en precios y medidas con `font-variant-numeric: tabular-nums`.
- Se carga con la **Fonts API de Astro** (proveedor de Google con el eje `wdth`), descargada al construir y servida desde el sitio.

**Reglas de texto (para que no parezca hecho por IA):** nada de etiquetas en MAYÚSCULAS encima de los títulos; no resaltar una sola palabra del titular con otro color o en cursiva; nada de flechas "→" pegadas a botones y enlaces; nada de cadenas "A · B · C" en la interfaz; los números (1, 2, 3) **solo** donde hay una secuencia real (el proceso y los pasos del cotizador).

## 5. Composición

- **Alineación a la izquierda** en todo el sitio (como se lee un plano). Nada centrado salvo el botón flotante y los diálogos.
- **Retícula:** 4 columnas en móvil y 12 en escritorio. Margen lateral de 20 px en móvil; ancho máximo de 1200 px. Espaciado en múltiplos de 4 px.
- **Aire:** 128 px entre secciones en escritorio y 80 px en móvil. Un separador `linea` solo entre campos de un mismo grupo.
- **Nada tapa contenido:** lo fijo (la barra "Cotizar este mueble" y el botón de WhatsApp) deja siempre un espacio reservado al final de la página. En la ficha del celular, el botón de WhatsApp vive **dentro** de la barra fija y no flota encima del texto.
- **Fotos protagonistas:** a sangre (de borde a borde) en móvil, **sin bordes redondeados** (la madera se corta en escuadra). Proporción 4:3 en catálogo (las imágenes son horizontales; D-43), 3:2 en galerías.
- **Nada de tarjetas genéricas:** el catálogo no usa cajas con sombra. Cada mueble es foto + nombre + muestras + precio, separados por espacio en blanco.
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
│ hechos a mano en El Retiro.  │
│ Comedores, salas y alcobas a │
│ la medida de tu casa o finca.│
│ [ Cotizar mi mueble ]        │  ← nogal
│   Ver catálogo               │  ← enlace azul tiza
└──────────────────────────────┘
```

**Ficha** (se construye en el B4; los componentes, en el B3)
```
ESCRITORIO (1440)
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

**Catálogo**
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

**Cotizador:** pasos numerados (sí es una secuencia) con una línea de progreso que avanza como una cota. En el paso de medidas aparece el **mismo plano de medidas** y se redibuja al escribir. Antes de enviar, el mensaje se muestra como una **nota de pedido** sobre fondo `aserrin`.

## 6. Movimiento

- **Un solo momento orquestado:** al cargar la portada, la cota azul se dibuja de izquierda a derecha (≈ 900 ms) y aparece la medida. Nada más se anima solo.
- **Movimiento que responde a una acción:** el plano se redibuja al cambiar el tamaño (≈ 250 ms); los diálogos abren y cierran con una transición corta; el paso del cotizador avanza la línea de progreso.
- **Prohibido:** aparecer y subir cada sección al hacer scroll, efectos *hover* en todas las tarjetas, carruseles automáticos.
- Siempre se respeta **`prefers-reduced-motion`**: sin animación, la cota y el plano aparecen ya dibujados.
- **Sin GSAP en la v1** (D-22): CSS y SVG alcanzan para esto y no suman peso. GSAP queda para las landings "premium" de la agencia.

## 7. Componentes base

- **Botón principal:** `nogal`, texto blanco, alto mínimo 48 px. El texto dice exactamente lo que pasa ("Cotizar este mueble", "Enviar pedido por WhatsApp").
- **Enlace / botón secundario:** texto en `tiza`, subrayado al pasar el mouse.
- **Foco del teclado:** contorno de 2 px en `tiza` con 2 px de separación, en **todo** elemento interactivo.
- **Logo "La medida":** la palabra "Formón" va **dentro** de una cota, en el hueco donde un plano escribe la medida: líneas de referencia y remates oblicuos en `tiza`, palabra en `grafito` (en el pie, blanca con remates azul claro). Texto convertido a trazos en el SVG. **Favicon:** la F clara sobre `grafito`, entre dos líneas de referencia.
- **Encabezado:** sin menú hamburguesa. Escritorio: logo, Catálogo · A medida · El taller y el botón "Cotizar" a la derecha. Móvil: fila 1 con el logo y "Cotizar"; fila 2 con las tres secciones a la vista. La sección actual se subraya en `tiza` y lleva `aria-current`. No es fijo.
- **Pie como cajetín de plano:** fondo `nogal`. A la izquierda, el logo grande y el menú; a la derecha (debajo en móvil), un **cajetín** con marco exterior grueso: "Desde 1988" en cifras condensadas, una celda dominante con el nombre, el taller (dirección de ejemplo) y el horario, y la celda del **aviso de taller ficticio** en `aserrin` para que se lea primero. Debajo, el espacio de la tarjeta de AndeanCode (B7) y el enlace a privacidad.
- **Muestra de madera:** fila completa de 44 px o más (la muestra sola no llega al mínimo táctil): muestra de 44 × 28 px, nombre y descripción corta. Muestra con radio de 2 px y borde interior de 1 px; la seleccionada lleva un contorno `tiza` separado 3 px y el nombre en 650. **Textura:** si la madera tiene imagen de veta, se usa como fondo (imagen pequeña y optimizada); si no, el color de `CONTENIDO.md` §3. En listas compactas (catálogo) va solo la muestra de 28 × 18 con el nombre en el `title` y en texto oculto.
- **Galería:** una tira de fotos que se desliza con el dedo (`scroll-snap`), con miniaturas debajo (la actual con contorno `tiza`) y "1 de 3". Un script pequeño mueve la tira al tocar una miniatura y actualiza el contador; sin JavaScript se sigue deslizando (D-41).
- **Pie de foto:** según el origen de la imagen (D-35): "Foto de ejemplo", "Imagen ilustrativa generada con IA" o "Ilustración provisional".
- **Plano de medidas (`MeasurePlan`), una lámina técnica:**
  - **Hoja:** fondo `papel`, marco exterior de 1,5 px `grafito` y marco interior fino a 8 px. A la derecha (debajo en móvil), su **rótulo**: el mueble, las medidas en cifras condensadas grandes ("ancho × fondo × alto" debajo), el interruptor "Comparar con una puerta" y los tamaños como botones de radio, cada uno con su medida (es el único selector de tamaño de la ficha: en la columna de datos las medidas van en texto, con un enlace al plano; D-41).
  - **Dibujo:** la **silueta del tipo de mueble** (D-34) hecha de piezas con los tres lavados de §3; la **envolvente** (la caja que miden las cotas) en línea punteada fina.
  - **Jerarquía de trazos** (en px de pantalla, `vector-effect: non-scaling-stroke`): piezas 1,25 · cotas 1 en `tiza` · líneas auxiliares 0,75 · remates oblicuos de 2 px en los extremos de cada cota.
  - **Cifras:** condensadas en peso 600 con "cm" más pequeño; unos 16 px en móvil y hasta ~30 px en escritorio (el dibujo escala, los trazos no).
  - **Escala humana:** una **escala gráfica** (0–50–100 cm, "escala del frente") siempre visible. La **puerta de 210 cm** es opcional: un interruptor apagado al inicio, porque achica los muebles anchos.
  - Todos los tamaños de un mueble comparten escala (`fitTo`): el dibujo crece y se encoge de verdad.
  - Accesible: `role="img"` con su descripción ("180 cm de ancho, 90 de fondo y 76 de alto") y las medidas también en texto en el rótulo.
- **"¿Me cabe?" (RF-13), una segunda lámina en planta:** el mismo papel y el mismo marco que el plano. El dibujo es la **vista desde arriba**: paredes como bandas gruesas `grafito` (como en un plano de arquitectura; sin fondo, las paredes laterales terminan en una línea de corte), el mueble con su silueta y el lavado de arriba, el **espacio libre recomendado** rayado en `tiza` con sus centímetros, y las cotas del espacio en `tiza`. Si no cabe, el mueble atraviesa la pared, lo que sobra va con rayado cruzado `grafito` y una cota `grafito` da la medida del mueble. El rótulo lleva el título, una frase de ayuda, los campos "Ancho del espacio" (con "De pared a pared, donde va el mueble") y "Fondo del espacio (opcional)" con "cm" dentro del campo, el botón "Comprobar" (borde `grafito`, fondo `papel`, porque la acción principal de la página sigue siendo cotizar) y el resultado. Antes de escribir, muestra el espacio que necesita el mueble en cifras grandes. **Los tres resultados se distinguen por la forma del ícono, no solo por el color:** círculo `tiza` lleno con ✓ (cabe con holgura), círculo `tiza` de contorno con una raya (cabe justo) y cuadrado `grafito` con ✕ (no cabe); no se agrega ningún color. En el celular, el formulario y el resultado van antes del dibujo.
- **Nota "De ejemplo":** texto pequeño en `grafito-suave` con un borde izquierdo de 2 px en `tiza`, en testimonios y trabajos.
- **WhatsApp flotante:** círculo `#128C7E` de 56 px con el ícono de Simple Icons y `aria-label`, abajo a la derecha respetando el área segura. La página reserva espacio al final para que nunca tape el último contenido. En la ficha del celular no flota: va dentro de la barra fija.

## 8. Fotos

**Estilo:** luz natural cálida; madera maciza de tono medio; casas de finca y ambientes campestres; fondos claros y ordenados; el mueble ocupa la mayor parte del cuadro. Mismo tono en todas (si hace falta, una corrección suave igual para todas).
**Prohibido:** personas reconocibles, marcas o logos visibles, fotos de mueblerías reales, Unsplash+, marcas de agua.
**Fuentes (D-33):** imágenes **generadas con IA** para las tomas muy específicas (la portada y las vistas de un mismo mueble, para que sean coherentes entre sí) con una herramienta que permita el uso comercial; fotos de Unsplash y Pexels para lo demás; Wikimedia Commons para El Retiro. **Lo real no se genera:** el pueblo y el mapa son reales. Las imágenes generadas se revisan a tamaño completo (~2000 px), sus `alt` describen el mueble sin llamarlo foto y el sitio dice en un lugar visible que algunas imágenes son generadas con IA. Todo se registra en `CREDITOS.md` (las generadas, con la herramienta y la fecha).

| Uso | Cantidad |
|---|---|
| Portada (un comedor, de frente, con espacio para la cota) | 1 |
| Muebles: 1 por mueble + 2 extra en los 4 destacados | 24 |
| Taller y trabajos realizados | 6 |
| A medida (cocina, clóset, puerta) | 3 |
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

**v2.1 (6-dic, segunda ronda; D-36).** La muestra de la ficha completa mostró que el diseño era correcto pero tímido:

| v2.0 | Problema | v2.1 |
|---|---|---|
| Plano como caja lineal sobre fondo `aserrin` | Parecía un boceto, y el fondo beige, relleno; un prisma no se reconoce como mueble | Lámina técnica con rótulo, jerarquía de trazos, lavados, envolvente punteada y la silueta del mueble según su tipo |
| Puerta de referencia siempre visible | Achicaba los muebles anchos cerca del 40 % | Escala gráfica siempre; puerta opcional |
| Logo con la cota debajo | Correcto pero tímido | La palabra dentro de la cota: "Formón es la medida" |
| H1 60 / H2 36 | Poco contraste con el texto | H1 72 / H2 48 en escritorio, 44 / 32 en móvil, y más aire |
| Pie como lista de datos | Parecía un formulario | Cajetín de plano con jerarquía real |
| Menú hamburguesa | Esconde 3 enlaces que caben a la vista | Navegación visible, sin JavaScript |
