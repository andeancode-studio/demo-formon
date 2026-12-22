# Alcance — Demo Formón

> Qué hace la demo, qué no hace y cuándo está terminada. Si algo cambia, primero se cambia aquí (y se registra en `DECISIONES.md`) y después en el código.
> Versión 1.8 · 21-dic-2026 · Responsable: Samuel Giraldo Villada

## 1. Objetivo

Mostrarle a una mueblería real de El Retiro, La Ceja o Llanogrande **cómo se vería su negocio en internet**, con un sitio de un taller ficticio, **Formón**, que:

1. Muestra el catálogo con fotos, maderas, acabados, medidas y precio "desde".
2. Convierte una visita en un **pedido escrito por WhatsApp** (el cotizador).
3. Carga rápido en celular y aparece bien en Google y al compartirse por WhatsApp.

Demuestra el tipo de sitio que AndeanCode le ofrece a un negocio con catálogo. El paquete y su precio están en la hoja de precios privada de los socios: no van en este repositorio, que es público (D-89).

## 2. Para quién

| Usuario | Qué necesita | Dónde lo resuelve la demo |
|---|---|---|
| **Comprador** (Medellín, Llanogrande, Oriente; fincas y casas campestres) | Ver los muebles antes de ir a El Retiro, saber el precio aproximado y pedir una cotización sin llamar | Catálogo, ficha, cotizador, "A medida" |
| **Prospecto** (dueño de una mueblería real) | Entender qué le venderíamos y cómo le llegarían los pedidos | Franja y panel "Qué tiene este sitio", aviso del cotizador |

## 3. Páginas

| Ruta | Página | Qué muestra |
|---|---|---|
| `/` | Inicio | Foto principal con la cota animada, frase ("Muebles en madera maciza, hechos en El Retiro"), botones **Cotizar** y **Ver catálogo** (en el celular, "Cotizar" está en el encabezado y "Ver todo el catálogo" bajo las categorías; D-63); las 4 categorías como tarjetas; los muebles destacados; 3 diferenciales; el proceso en 4 pasos; 3 trabajos; 2 testimonios marcados "de ejemplo"; franja de ubicación con llamado a la acción |
| `/catalogo` | Catálogo | Las 4 categorías y todos los muebles, con filtro por madera |
| `/catalogo/[categoria]` | Categoría | Los muebles de esa categoría, con filtro por madera |
| `/catalogo/[categoria]/[mueble]` | Ficha | 1–3 fotos, descripción, maderas (muestras de color) con su precio "desde", acabados ("Así se ve cada acabado", D-51), medidas estándar con el **plano de medidas**, tiempo de fabricación y el botón **Cotizar este mueble** |
| `/cotizar` | Cotizador | Formulario por pasos que termina en WhatsApp. Acepta `?mueble=slug` (y la madera y el tamaño) para llegar con el mueble ya elegido, y las medidas del espacio (D-45). Con `?proyecto=` (cocina, clóset, puerta u otro) abre el asistente del proyecto a medida (D-67) |
| `/a-medida` | Hecho a medida | Cocinas, clósets y puertas con su galería (las imágenes se amplían al tocarlas) y un botón que abre el asistente de cada proyecto; más trabajos a medida; el proceso con tiempos; una guía corta de maderas; preguntas frecuentes (D-68) |
| `/taller` | El taller | Historia; madera legal; galería de trabajos (D-70); horario, mapa del pueblo con datos de OpenStreetMap que se puede tocar (D-65, D-71), cómo llegar y zonas de envío |
| `/privacidad` | Aviso de privacidad | El aviso de AndeanCode (Ley 1581), adaptado del de Musgo del 15-dic (D-77): sin cookies, lo que pide el cotizador y que no sale del navegador, lo que guarda `sessionStorage`, el alojamiento y la analítica de Cloudflare (que no se carga con Global Privacy Control o «Do Not Track», D-87), y la política de tratamiento (D-88) |
| `/creditos` | Créditos y licencias | Las fotos de stock con su autor y licencia, las imágenes generadas con IA, los datos de OpenStreetMap (ODbL), la fuente Archivo (SIL OFL), el ícono de WhatsApp y PhotoSwipe (MIT, con su aviso de copyright) (D-91) |
| `/404` | No encontrada | Mensaje y enlaces al inicio y al catálogo |

En todas las páginas: encabezado con menú (en el celular, el botón "☰ Menú"; D-69), **botón flotante de WhatsApp**, pie de página con "negocio ficticio, fotos de ejemplo" y los enlaces a Privacidad y Créditos, **franja de AndeanCode** y **panel "Qué tiene este sitio"**.

## 4. Requisitos funcionales

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| RF-01 | Catálogo por categoría | Las 4 categorías tienen URL propia y muestran solo sus muebles |
| RF-02 | Filtro por madera | Al elegir una madera se ocultan los muebles que no la ofrecen; sin JavaScript, se ven todos |
| RF-03 | Ficha del mueble | Muestra todos los datos de `CONTENIDO.md`; si el precio es `null` dice "A cotizar" |
| RF-03b | Plano de medidas | En la ficha y en el paso de medidas del cotizador se ve un dibujo con el ancho, el fondo y el alto, en proporción real, que cambia al elegir un tamaño o escribir medidas propias. Las medidas también están en texto |
| RF-03c | Silueta del mueble | El plano dibuja la silueta del tipo de mueble (mesa, gabinete, cajonera, cama, sofá, banca o biblioteca) con su envolvente punteada, para cualquier medida entre 20 y 400 cm (D-34) |
| RF-04 | Cotizar desde la ficha | El botón lleva a `/cotizar?mueble=slug` con ese mueble ya elegido |
| RF-05 | Cotizador | Pide: mueble o "proyecto a medida" (cocina, clóset, puerta u otro mueble, con el asistente guiado de D-67), madera, tono y protección (D-51), tela (solo en los muebles tapizados, opcional; D-47), medidas (estándar o propias, dentro del rango de cada mueble; D-49), medidas del espacio (opcionales; D-48), cantidad, municipio de entrega, cómo es la entrada y el piso (opcionales, D-78), para cuándo (opcional, D-78), nombre y comentarios. Valida lo obligatorio con mensajes claros. Llega con el mueble, la madera y el tamaño elegidos en la ficha, y con las medidas del espacio desde A medida (D-45) |
| RF-06 | Vista previa del mensaje | Antes de enviar, muestra el texto exacto que llegará por WhatsApp: por secciones, en primera persona, separando lo que el cliente eligió de lo que quiere que le recomienden (D-78) |
| RF-07 | Envío por WhatsApp | Abre `wa.me` con el mensaje codificado. Sin número configurado, usa `https://wa.me/?text=` (el visitante elige el chat) |
| RF-08 | Aviso de modo demo | Antes de abrir WhatsApp, un diálogo le explica al dueño del negocio, en "usted" (D-48, D-76): "En el sitio de su negocio, este botón abriría su WhatsApp con este mensaje. Aquí puede enviárselo a usted mismo para ver cómo llega", con "¿Le gustaría algo así? Conversemos" (el correo de AndeanCode) |
| RF-09 | WhatsApp flotante | Visible en todas las páginas salvo el cotizador, que ya termina en WhatsApp (D-48); abre un mensaje genérico ("Hola, vi su página y quiero información") |
| RF-10 | Franja AndeanCode | Visible en todas las páginas (D-76): el texto corto en el celular, "Conversemos" (correo a AndeanCode), "Privacidad" y "Qué tiene este sitio"; la X la oculta por el resto de la visita (`sessionStorage`), sin parpadeo al cambiar de página. La primera fila de categorías de Inicio sigue asomando a 390 × 844 y 360 × 780 |
| RF-11 | Panel "Qué tiene este sitio" | Se abre desde la franja; explica en hasta 8 puntos lo que Formón hace, con enlaces a cada función donde se puede (`AGENCIA-TEXTOS.md` §3.2), y el contacto; se cierra con botón, con `Esc` y al tocar fuera; el foco entra al abrirlo y vuelve al botón. "Cómo se administra" y el paquete, cuando la agencia los acuerde (P-02) |
| RF-12 | Código de prospecto | **Fuera de la v1.0** (D-77, pendiente P-02): si la URL trae `?r=CODIGO`, se guardaría durante la visita y se reportaría con los eventos de `ARQUITECTURA.md` §8.3, con el aviso de privacidad actualizado antes |
| RF-13 | Espacio que necesitas y "¿Qué tamaño me cabe?" (D-44) | **En la ficha:** un bloque fijo con la vista en planta del mueble y el espacio libre recomendado alrededor (`CONTENIDO.md` §10), con las medidas escritas sobre el dibujo y la frase "Para usarlo cómodo necesitas un espacio de 360 × 270 cm". Cambia con el tamaño elegido y se ve sin JavaScript. **En A medida (pasa a la `v1.2.0`, D-93; la parte de la ficha se cumple en la `v1.0.0`):** el cliente elige el tipo de mueble y escribe el ancho (y, si quiere, el fondo) de su espacio en cm; la página dibuja el espacio y le dice el tamaño máximo que le cabe con sus holguras, con un enlace al cotizador. Con valores fuera de 50–1000 cm muestra un error claro |
| RF-14 | Tablilla de madera | Al tocar una madera se ve su textura real en grande (B4, D-44) y se puede ampliar en un diálogo que se cierra con botón y con `Esc` (B8). Si la madera aún no tiene textura, se muestra su color |
| RF-15 | Zoom de fotos | Las fotos del mueble se pueden ampliar sin perder nitidez (las galerías de trabajos y de A medida ya lo hacen desde el B6b, D-70). La versión grande se descarga **solo al ampliar** (el rendimiento en el celular no cambia); se cierra con botón y con `Esc` |

## 5. Requisitos no funcionales

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| RNF-01 | Celular primero | Todo se usa bien a 360 px de ancho; los botones miden al menos 44 × 44 px |
| RNF-02 | Rendimiento | Lighthouse móvil ≥ 90 en Rendimiento en la URL publicada (Inicio, Catálogo, Ficha y Cotizador) |
| RNF-03 | Accesibilidad | Lighthouse ≥ 95; 0 errores de axe; se navega con teclado; foco visible; textos alternativos en todas las fotos; contraste AA |
| RNF-04 | SEO local y vista previa | Título y descripción por página; datos estructurados `FurnitureStore` (LocalBusiness) y `Product`; `sitemap.xml`; imagen Open Graph por página. **Negocio ficticio: no se deja indexar** (`noindex` en la meta y en `X-Robots-Tag`; `robots.txt` solo deja pasar a los rastreadores de vista previa, Googlebot y Bingbot; D-86). Lighthouse SEO ≥ 95 sin la auditoría `is-crawlable`, que falla a propósito |
| RNF-05 | Privacidad y seguridad | Sin cookies; Cloudflare Web Analytics, cargada después del LCP y nunca con Global Privacy Control o «Do Not Track» (D-87); sin mapas ni fuentes cargados de terceros: la única petición a otro dominio es la analítica; CSP y encabezados de seguridad sin violaciones en la consola (D-85) |
| RNF-06 | Costo | $0 en hosting y herramientas |
| RNF-07 | Calidad de código | TypeScript estricto; lint, formato, pruebas y build en verde en CI; cobertura de la capa `domain/` ≥ 90 % |
| RNF-08 | Contenido honesto | "Negocio ficticio" visible; cada testimonio y cada trabajo marcados "de ejemplo"; precios de referencia con "IVA incluido" (Ley 1480, D-90); todas las fotos registradas en `CREDITOS.md` y las licencias en `/creditos` (D-91) |

## 6. Fuera del alcance (extras vendibles)

Carrito y pagos · inventario · **panel para editar el catálogo** · cálculo automático de precios · cotizar varios muebles a la vez · versión en inglés · blog · cuenta de usuario · Google Maps embebido · redes sociales del taller.

**Si sobra tiempo** (en este orden): 1) cotizar varios muebles en un mensaje; 2) conectar un CMS basado en Git (Pages CMS) para mostrarlo en ventas.

## 7. Contenido mínimo

4 categorías × 4 muebles = **16 muebles** (detalle en `CONTENIDO.md`) · unas **35 imágenes** (fotos con licencia libre y, para tomas específicas, imágenes generadas con IA; D-33) · 4 maderas · 5 tonos y 2 protecciones (D-51).

## 8. Criterio de terminado (versión `v1.0.0`)

- [x] Todos los RF y RNF cumplen su criterio de aceptación (RF-12 queda fuera por D-77 y la parte de A medida de RF-13 pasa a la `v1.2.0`).
- [x] El cotizador genera bien el mensaje desde la ficha y desde `/cotizar` (prueba e2e en verde).
- [x] La franja y el panel funcionan, y el aviso de privacidad dice exactamente lo que hace el sitio (D-77). El `?r=` queda para cuando la agencia lo acuerde.
- [x] Lighthouse móvil en verde en la URL publicada (RNF-02 a RNF-04): Inicio, Catálogo, Ficha y Cotizador, 21-dic (D-92).
- [x] `CREDITOS.md` completo y sin fotos de relleno en el sitio publicado.
- [x] README con capturas y enlace a la demo.
- [ ] Revisión cruzada final con Juan Camilo según `ARQUITECTURA.md` §8.4 (después de terminar).
