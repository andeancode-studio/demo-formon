# AGENCIA-TEXTOS — Lo de AndeanCode dentro de Formón

Fuente para el **B7**, igual que `CONTENIDO.md`. Los textos vienen de la demo de Juan Camilo (Musgo Glamping): Samuel los copió el 2-dic-2026 y el 19-dic-2026 llegó el paquete actualizado de Juan Camilo (`marca/musgo-para-socio`, con el aviso de privacidad del 15-dic-2026). **Donde este documento y el paquete no coincidan, manda el paquete.** Actualizado el 19-dic-2026 con lo construido en el B7 (D-76 a D-78).

**Regla (D-76, reemplaza D-11):** las piezas de la agencia **se ven iguales en todas las demos**, porque son la marca de AndeanCode: la franja, el panel, el crédito del pie, la nota del modo demo y el aviso de privacidad reutilizan la estructura, el comportamiento, los textos y el aspecto de Musgo (los colores `andean-*`, el símbolo, la forma). Cada demo las adapta a lo suyo: Formón está solo en español, usa su tipografía (Archivo) y escribe los componentes en `src/agency/` con lo que ya tiene.

**Voz:** la de AndeanCode habla de **"usted"**. La de Formón habla de "tú". No se mezclan: todo lo que está en este documento va en "usted".

Leyenda:
- **[igual]** se copia tal cual.
- **[adaptar]** cambia lo propio de Formón; el resto queda igual.
- **[pendiente]** falta acordarlo con Juan Camilo.

---

## 1. Franja superior (`src/agency/DemoBanner.astro`)

**[igual]**, salvo el asunto del correo.

| Uso | Texto |
|---|---|
| Etiqueta accesible | Aviso de sitio de demostración |
| Texto corto (celular) | Sitio demo |
| Texto largo (desde 48 rem) | Sitio de demostración elaborado por AndeanCode. ¿Le gustaría uno así para su negocio? **Conversemos** |
| Enlace (desde 48 rem) | Privacidad → `/privacidad` |
| Botón del panel | Qué tiene este sitio (es un `<button>` con `popovertarget` y `aria-expanded`, no un enlace) |
| X | Cerrar aviso de demostración |

### 1.1 Comportamiento de la X

- Al cerrarla, la franja **no vuelve a aparecer al cambiar de página** (portada → ficha → privacidad), y **sí vuelve** en una pestaña nueva o al cerrar y abrir la pestaña.
- Se guarda en `sessionStorage` con la clave `agency.bannerClosed` (no cookies). El aviso de privacidad lo menciona.
- La X nace oculta (`hidden`) y el script la muestra: sin JavaScript no hay una X que no funcione.
- Un script mínimo en `<head>` marca `<html data-agency-banner-closed>` antes de pintar, y el CSS oculta la franja: al cambiar de página no hay parpadeo ni salto.
- La franja es discreta: una sola línea de 44 px en 14 px. Con ella, la primera fila de categorías de Inicio sigue asomando a 390 × 844 y 360 × 780 (D-63, D-77).

## 2. "Conversemos" (correo prellenado)

**[adaptar]** el asunto. Se arma en un solo lugar: `agencyCtaHref()` en `src/agency/texts.ts`, con `encodeURIComponent`.

- **Para:** `andeancode.estudio@gmail.com`
- **Asunto en Musgo:** `Un sitio como la demo de glamping de AndeanCode`
- **Asunto en Formón:** `Un sitio como la demo de taller de muebles de AndeanCode`
- **Cuerpo:** vacío, como en Musgo.

```
mailto:andeancode.estudio@gmail.com?subject=Un%20sitio%20como%20la%20demo%20de%20taller%20de%20muebles%20de%20AndeanCode
```

**[pendiente]** Samuel recordaba un cuerpo prellenado. Si se decide usar uno, debe ser igual en las dos demos.

## 3. Panel "Qué tiene este sitio" (`src/agency/DemoPanel.astro`)

Un popover nativo que se abre desde la franja: una hoja que sube desde abajo en el celular y un recuadro centrado en el PC. Se cierra con la X, con `Esc` y al tocar fuera. El foco entra al panel al abrirlo (`autofocus` en la X) y vuelve al botón al cerrarlo. Un enlace del panel lo cierra al tocarlo.

- **Título [igual]:** Qué tiene este sitio (con el símbolo de AndeanCode al lado)
- **Entrada [igual]:** Lo que este sitio de demostración podría hacer por su negocio.
- **Botón principal [igual]:** Hablemos de su sitio con AndeanCode → el mismo `mailto:` de §2.
- **Enlace secundario [igual]:** Aviso de privacidad → `/privacidad`.

### 3.1 Lista en Musgo (referencia)

En Musgo, los puntos subrayados en dorado **son enlaces** que llevan a la función en el sitio. Los demás son texto.

| Punto | ¿Enlace? |
|---|---|
| Lo principal aparece en 1,4 segundos en su celular (con la nota de cómo se midió) | No |
| Sus huéspedes reservan por WhatsApp con un mensaje listo | Sí |
| Calendario que puede conectarse con Airbnb y Booking | Sí |
| En español e inglés para turistas extranjeros | Sí |
| Recorrido 360° de sus espacios | Sí |
| Se ve bien al compartirlo en WhatsApp y redes | No |
| Accesible para todas las personas | No |
| Sin cookies ni rastreadores invasivos | Sí (a privacidad) |

### 3.2 Lista de Formón — **[adaptar]** (construida en el B7, D-77)

Regla de honestidad: **solo se lista lo que Formón v1.0 hace de verdad.** Máximo 8 puntos.

| Punto | Lleva a |
|---|---|
| Carga rápida en su celular | — (ver abajo) |
| Sus clientes cotizan por WhatsApp con un mensaje listo | `/cotizar?mueble=comedor-clasico` |
| Cada mueble con el plano de sus medidas | El plano de la ficha del comedor clásico |
| Precios de referencia a la vista en cada mueble | `/catalogo` |
| Un asistente para pedir cocinas, clósets y puertas a medida | `/cotizar?proyecto=cocina` |
| Se ve bien al compartirlo en WhatsApp y redes | — |
| Se usa con teclado y con lector de pantalla (D-89, como Musgo desde su D-278) | — |
| Sin cookies ni rastreadores invasivos | `/privacidad` |

**La cifra de velocidad** se midió en el B9 el 21-dic: **1,4 s** (`demoSpeed` en `src/agency/config.ts`; cómo se midió, en D-92). Con la medición, el punto pasa a "Lo principal aparece en {segundos} segundos en su celular" con la nota de Musgo: "Mediana de PageSpeed Insights (Google) en un celular de gama media emulado, con 4G lenta, en tres páginas del sitio. Medido el {fecha}."

**[pendiente]** "Cómo se administra" y el paquete con su precio "desde" (§7). No se escribe nada que prometa un panel de administración que Formón no tiene.

## 4. Pie de página (`src/agency/AgencyCredit.astro`)

**[igual]** salvo el asunto del `mailto:`.

Encima de la tarjeta, fuera de ella:

> Negocio ficticio con fines de demostración.

Tarjeta (fondo `andean-paramo`, con el símbolo):

> Sitio de demostración elaborado por AndeanCode. **Conversemos**

Sin el lema (D-89): igual que Musgo; el lema ya está en la página de la agencia.

## 5. Nota del modo demo en el cotizador (`src/agency/QuoteDemoNote.astro`)

Es el equivalente de la nota de la ventana de reserva de Musgo (`BookingDialogNote`). Entra a la isla del cotizador como un *slot*, así la isla no importa nada de la agencia.

- **Título [adaptar]:** Así le llega el pedido al taller
- **Texto [adaptar]:** En el sitio de su negocio, este botón abriría su WhatsApp con este mensaje. Aquí puede enviárselo a usted mismo para ver cómo llega.
- **Botones:** "Abrir WhatsApp" y "Volver al pedido".
- **Debajo, tras una línea fina [igual]:** ¿Le gustaría algo así? **Conversemos** → el `mailto:` de §2.

## 6. Aviso de privacidad (`/privacidad`, `src/agency/PrivacyNotice.astro`)

Base: el aviso de Musgo del **15-dic-2026** (`marca/musgo-para-socio/2-privacidad/aviso-privacidad-es.md`), con su estructura y su aspecto: la fecha bajo el título, un resumen en un recuadro, una fila por sección (título a la izquierda y texto a la derecha desde 64 rem) y el cierre resaltado. *No es asesoría legal.*

### 6.1 Qué cambia en Formón — **[adaptar]** (D-77)

El aviso de Formón **describe solo lo que Formón hace.**

1. **Introducción:** "Este es un sitio de demostración elaborado por AndeanCode. Formón · Taller de muebles es un negocio ficticio: aquí no se hacen pedidos ni pagos reales. Este aviso explica qué información usa el sitio y qué no recoge."
2. **En resumen:** "Sin cookies." · "Lo que escribe en el cotizador no sale de su navegador, salvo en el mensaje que usted envíe por WhatsApp. La analítica de Cloudflare se explica más abajo." · "El cotizador le pide su nombre para el mensaje; no le pedimos correo ni teléfono."
3. **Responsable:** igual.
4. **Sin registro de visitas en la v1.0:** se quitan "Qué se registra y para qué", "Enlaces personalizados" y "Global Privacy Control y «Do Not Track»". **Si Juan Camilo confirma que Formón lleva el registro** (§7), esas tres secciones vuelven en el orden de Musgo (después de "Responsable"; el componente marca el lugar), con la lista de eventos de Formón: la página que abre y el dominio desde el que llegó; las secciones de la portada que quedan a la vista al menos un segundo; el tiempo a la vista, redondeado a 5 s; los pasos del cotizador (mueble, tamaño, madera, acabado y cantidad; **nunca** el nombre ni los comentarios); el espacio de la casa que filtra en el catálogo; si pulsa "Enviar por WhatsApp", con el mueble y la cantidad; si pulsa un enlace para contactar a AndeanCode, y desde dónde; si abre el panel. Antes hay que poner `tracking.endpoint` y cambiar los textos: la guarda del build lo exige.
5. **Lo que pide el cotizador y Qué no se recoge (D-88: dos secciones):**
   - **Lo que pide el cotizador:**
     > El cotizador le pide su nombre, el lugar de entrega y, si usted quiere, cómo es la entrada, para cuándo lo necesita y sus comentarios. No los envía a ningún servidor: con ellos arma un mensaje en su navegador, y ese mensaje solo sale si usted lo envía desde su WhatsApp. A partir de ahí aplica la política de privacidad de WhatsApp.
   - **Qué no se recoge:**
     > El sitio no tiene cuentas ni le pide correo, teléfono o dirección exacta, y no guarda ni envía a ningún servidor lo que usted escribe.
6. **Sin cookies:** "El sitio no usa cookies. Usa el almacenamiento de sesión de su navegador (sessionStorage) para dos datos: si usted cerró el aviso de demostración y el borrador del cotizador, para que no pierda lo escrito si recarga la página. El borrador se borra al abrir WhatsApp con el pedido. Para que el botón «Atrás» vuelva al paso anterior, el cotizador también guarda sus pasos en el historial de esa pestaña. Todo se borra al cerrar la pestaña." La lista sale de `SESSION_STORAGE_KEYS` (`src/agency/privacy.ts`), la misma que revisa la prueba e2e.
7. **Alojamiento del sitio:** igual.
8. **Analítica de Cloudflare:** igual, redactada como "El sitio publicado usa…", porque Formón carga Web Analytics solo en producción. Se muestra siempre. Termina con la frase de GPC y DNT (D-87, como Musgo en su D-270): "Si su navegador envía la señal Global Privacy Control o «Do Not Track», el sitio no carga este script."
9. **Política de tratamiento:** responsables, procedimiento y cambios iguales. Finalidad (D-88): "Hoy el sitio no guarda ni envía a ningún servidor los datos que usted escribe. Si nos escribe al correo, usamos su nombre y su correo solo para responderle."
10. **Sus derechos y preguntas:** la ley igual; "Como lo que escribe en el cotizador no sale de su navegador, hoy AndeanCode no guarda datos suyos. Para ejercer estos derechos o hacer preguntas sobre este aviso, puede escribir a andeancode.estudio@gmail.com."
11. **Última actualización:** 21 de diciembre de 2026 (D-87, D-88).

**Guardas (D-77):** el build falla si `tracking.endpoint` deja de ser `null`, y `tests/unit/privacy-guard.test.ts` falla si aparece un envío de datos en `src/`. Así el aviso y el código nunca dicen cosas distintas.

## 7. Logo de AndeanCode

Original: PNG de 1024 × 1024. Es un trazo de montañas en hueso con la cima en dorado, sobre fondo verde.

Se redibujó como **SVG** a partir del PNG (difiere en menos del 0,1 % de los píxeles, solo en el suavizado de bordes). Ocupa 430 bytes frente a 22 KB del PNG y se ve nítido a cualquier tamaño. En Formón está en `src/agency/AndeanSymbol.astro`, dibujado en línea (no en `public/`).

Colores (iguales a los de la agencia): verde `#1F3D2E` (`andean-paramo`), hueso `#E9EDE6` (`andean-niebla`), dorado `#D9A54A` (`andean-ocre-claro`).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="208 320 608 380" role="img" aria-labelledby="andeancode-titulo">
  <title id="andeancode-titulo">AndeanCode</title>
  <g fill="none" stroke-width="41" stroke-linejoin="round">
    <polyline points="231,678 385,435 474,551 575,346 679,513 729,448 793,678" stroke="#E9EDE6" stroke-linecap="round"/>
    <polyline points="537.6,422 575,346 622.3,422" stroke="#D9A54A"/>
  </g>
</svg>
```

- Va siempre junto al texto "AndeanCode" o "Qué tiene este sitio", así que es decorativo: `aria-hidden="true"` y sin `<title>`.
- Sobre un fondo claro, el hueso no tiene contraste: por eso la franja, el panel y la tarjeta van sobre `andean-paramo`.

## 8. Pendientes con Juan Camilo

1. Contrato del rastreo `?r=` (formato del código y si Formón lo implementa). Decide §6.1.4.
2. "Cómo se administra" y el paquete en el panel (§3.2).
3. Cuerpo del `mailto:`: ¿vacío a propósito? (§2).
4. Nombre de la demo en las anotaciones (propuesta: `demo-formon`).

Cuando se resuelvan, actualizar este documento y `ARQUITECTURA.md` §8.
