# Diseño — Demo Formón

> **Este documento es el punto de partida, no un techo (D-30).** Si con frontend-design se ve una forma de que el diseño quede claramente mejor, se propone con argumentos antes de construirla y, si se aprueba, primero se actualiza este archivo. No se negocian: accesibilidad AA, Lighthouse móvil en verde y contenido honesto.
> Dirección visual del taller ficticio y cómo se ve cada página. Hecho con la skill **frontend-design** a partir del brief de `ALCANCE.md`. Claude Code debe usar esa skill **siguiendo este documento**: la skill aporta el criterio y este archivo, la marca.
> Versión 2.0 · 30-nov-2026 (reemplaza la 1.0: ver §9)

## 1. Brief

- **Tema:** un taller familiar de muebles en madera maciza de El Retiro, el pueblo de los ebanistas.
- **Público:** familias de Medellín y dueños de fincas y casas campestres de Llanogrande y el Oriente. Compran por celular, comparan, y quieren saber **si el mueble cabe y cuánto cuesta** antes de ir al pueblo.
- **Trabajo principal de la página:** llevar al visitante de "me gusta este comedor" a "le mandé el pedido por WhatsApp con mis medidas".

## 2. Concepto: el plano del taller

En un taller de El Retiro, todo mueble empieza en un **plano**: un dibujo a lápiz con sus **cotas** (las líneas con flechas que marcan las medidas), y en la madera se marca el corte con la **tiza azul** del hilo de marcar. Ese es el mundo visual de Formón:

- La foto muestra **el mueble terminado** (madera, calidez).
- El dibujo técnico muestra **que está hecho a la medida** (precisión, oficio).

**Lo memorable (solo una cosa):** el **plano de medidas**. Es un dibujo lineal en azul tiza de la pieza como una caja en proyección de gabinete (frente en verdadera forma, fondo a 30° y a la mitad), con sus cotas de ancho, fondo y alto. **Cambia en vivo** cuando el visitante elige un tamaño en la ficha o escribe sus medidas en el cotizador. Responde a algo que el cliente sí se pregunta ("¿me cabe?") y conecta la ficha con el cotizador. Todo lo demás es sobrio y le deja el protagonismo a las fotos y a ese dibujo.

## 3. Paleta

Cinco colores con nombre de taller. Contrastes verificados con la fórmula WCAG; todos cumplen AA.

| Token | Hex | Qué es | Uso | Contraste |
|---|---|---|---|---|
| `plano` | `#F7F7F4` | El papel del plano | Fondo general (gris claro casi neutro, **no** crema) | — |
| `grafito` | `#24272B` | El lápiz de carpintero | Texto principal, iconos | 14,0:1 sobre `plano` |
| `grafito-suave` | `#585E64` | Lápiz suave | Texto secundario, notas | 6,1:1 sobre `plano`; 5,2:1 sobre `aserrin` |
| `tiza` | `#2B5A8C` | La tiza azul de marcar | Cotas, enlaces, foco del teclado, selección activa | 6,7:1 sobre `plano`; texto blanco 7,1:1 |
| `aserrin` | `#ECE3D4` | El aserrín | Franjas de fondo para alternar secciones, el área del plano | `grafito` 11,8:1 |
| `nogal` | `#4B2F1D` | La madera oscura | Botón principal, pie de página | Texto blanco 12,2:1; `aserrin` 9,6:1 |

- **Muestras de madera:** los colores de `CONTENIDO.md` §3, en **rectángulos** como las muestras de madera de un showroom (no círculos), siempre con el nombre al lado.
- **Prohibido:** degradados, sombras genéricas, más acentos. El calor lo dan las fotos y las muestras de madera, no el fondo.
- La franja y el panel de **AndeanCode** usan los colores de la agencia (`ARQUITECTURA.md` §8.1). El verde de AndeanCode y el azul de Formón no se mezclan en un mismo componente.

## 4. Tipografía

**Una sola familia: Archivo** (variable, SIL OFL), aprovechando su **eje de ancho**. Así la tipografía es parte del dibujo técnico y no un relleno neutro.

| Rol | Ajuste | Uso |
|---|---|---|
| Títulos | Archivo, ancho **expandido (≈ 112)**, peso 650, interletra −1 % | H1 y H2: el carácter de la marca |
| Cotas y medidas | Archivo, ancho **condensado (≈ 75)**, peso 500, cifras tabulares | "180 cm" sobre las líneas de cota, tablas de medidas, precios |
| Texto | Archivo, ancho normal (100), peso 400; énfasis 600 | Párrafos, formularios, botones |

**Escala (px, de *The Elements of Typographic Style*):** 14 · 16 · 18 · 21 · 24 · 36 · 48 · 60.
- Móvil: texto 17 (cuerpo) · H2 24 · H1 36. Escritorio: texto 18 · H2 36 · H1 60.
- Interlineado: 1,55 en texto; 1,1 en títulos. Línea de texto: **máximo 70 caracteres**.
- Cifras en precios y medidas con `font-variant-numeric: tabular-nums`.
- Se carga con la **Fonts API de Astro**, servida desde el sitio. Si la API no expone el eje de ancho, se usa `@font-face` local con `font-stretch`.

**Reglas de texto (para que no parezca hecho por IA):** nada de etiquetas en MAYÚSCULAS encima de los títulos; no resaltar una sola palabra del titular con otro color o en cursiva; nada de flechas "→" pegadas a botones y enlaces; nada de cadenas "A · B · C" en la interfaz; los números (1, 2, 3) **solo** donde hay una secuencia real (el proceso y los pasos del cotizador).

## 5. Composición

- **Alineación a la izquierda** en todo el sitio (como se lee un plano). Nada centrado salvo el botón flotante y los diálogos.
- **Retícula:** 4 columnas en móvil y 12 en escritorio. Margen lateral de 20 px en móvil; ancho máximo de 1200 px. Espaciado en múltiplos de 4 px.
- **Fotos protagonistas:** a sangre (de borde a borde) en móvil, **sin bordes redondeados** (la madera se corta en escuadra). Proporción 4:5 en catálogo, 3:2 en galerías.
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

**Ficha**
```
┌──────────────────────────────┐
│ Catálogo / Comedores         │
│ [foto 4:5, deslizable 1/3]   │
│ Comedor clásico              │
│ desde $X                     │  ← cifras condensadas
│ en flor morado               │
│ Madera                       │
│ [▬][▬][▬]  Flor morado       │  ← muestras rectangulares
│ Tamaño                       │
│ (6 puestos) (8 puestos)      │
│┌── Plano de medidas ────────┐│  ← fondo aserrín
││      ╱‾‾‾‾‾‾‾‾‾‾‾╱│        ││
││     ╱___________╱ │ 76 cm  ││  ← caja en proyección de gabinete, cotas en tiza,
││     │           │╱ 90 cm   ││     cambia al elegir el tamaño
││     |◄─ 180 cm ─►|         ││
│└────────────────────────────┘│
│ Acabados                     │
│ Fabricación: 3 a 5 semanas   │
│▓ Cotizar este mueble        ▓│  ← fijo abajo
└──────────────────────────────┘
```

**Catálogo**
```
│ Catálogo                      │
│ Comedores  Salas  Alcobas  Aux│  ← pestañas de texto, activa subrayada en tiza
│ Madera: [todas][pino][flor]…  │
│ ┌──────────┐ ┌──────────┐     │
│ │ foto 4:5 │ │ foto 4:5 │     │  ← 2 columnas, sin cajas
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
- **Muestra de madera:** rectángulo de 28 × 18 px con borde de 1 px `grafito-suave`; la seleccionada lleva un contorno `tiza`.
- **Plano de medidas (`MeasurePlan`):** SVG generado a partir de ancho, fondo y alto, con proporciones reales. Cotas en `tiza` y cifras condensadas. Tiene `<title>` y `<desc>` accesibles ("Medidas: 180 cm de ancho, 90 de fondo y 76 de alto") y las medidas también se dan en texto.
- **Nota "De ejemplo":** texto pequeño en `grafito-suave` con un borde izquierdo de 2 px en `tiza`, en testimonios y trabajos.
- **WhatsApp flotante:** círculo verde de WhatsApp con su ícono y `aria-label`; no tapa el botón fijo de la ficha (se apilan).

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
