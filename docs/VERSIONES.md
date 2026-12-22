# Versiones — Demo Formón

> Notas de cada versión publicada, de la más nueva a la más vieja. Son las mismas del Release de GitHub con su etiqueta. Lo que viene después está en `PLAN.md`, [Lo siguiente](PLAN.md#lo-siguiente).

## v1.1.0 · 22-dic-2026

El movimiento de la demo (B9c, D-95 a D-101): pocas animaciones, cortas y con un motivo, para que el sitio se sienta hecho con cuidado. Sin cambios de textos, del orden de las páginas ni del recorrido del cotizador.

**Sitio:** https://demo-formon.andeancode.workers.dev

### Qué incluye
- **Un sistema de movimiento:** tres duraciones (120, 220 y 320 ms) y tres curvas, las mismas en el CSS y en el código, con una prueba que rechaza cualquier otra.
- **Transiciones entre páginas** nativas del navegador: la página se funde, lo que no cambia (la franja, el encabezado y el botón de WhatsApp) se queda quieto, **la foto de la tarjeta viaja** a la ficha del mueble y la **raya de la sección y de la categoría** se desliza a la nueva. Un toque o una tecla la cancelan.
- **Precarga** del HTML de la página que se va a abrir (al pasar el ratón o al empezar a tocar).
- **Tarjetas del catálogo:** al pasar el ratón o con el teclado, la foto se acerca y se dibuja la cota.
- **El plano se ajusta** a las medidas nuevas en lugar de saltar.
- **El precio y la tabla de la madera** cambian con un fundido, sin mover nada alrededor.
- **El menú del celular y el panel** crecen desde su botón y vuelven a él; en el celular, el panel sube desde abajo. Desde 48 rem, el fondo del panel y del aviso del cotizador se desenfoca.
- **Respuesta al presionar** en botones, muestras, flechas, miniaturas, tarjetas y filas de opción.
- **Las imágenes muestran su color** (y, las grandes, una versión borrosa) mientras cargan, calculado al compilar.
- **El paso del cotizador** entra desde el lado del que viene.
- **Sin movimiento** para quien lo pide en su sistema: todo aparece en su lugar, el plano marca el cambio con un color por un segundo y no se pierde información.

### Calidad
- 773 pruebas unitarias y 343 pruebas e2e en un PC y en un celular emulado, con axe en todas las páginas y pruebas del movimiento con y sin `prefers-reduced-motion`.
- PageSpeed Insights se mide en el sitio publicado con el método de D-92 antes de crear la etiqueta.

## v1.0.0 · 21-dic-2026

Primera versión publicada de la demo de Formón, un taller de muebles ficticio de El Retiro, hecha por AndeanCode para mostrarles a mueblerías reales cómo se vería su negocio en internet.

**Sitio:** https://demo-formon.andeancode.workers.dev

### Qué incluye
- **Catálogo** de 16 muebles en 4 categorías, con filtro por madera (también sin JavaScript) y precios de referencia por madera, con IVA incluido.
- **Ficha de cada mueble:** galería con zoom, tablilla con la veta real, tonos de acabado, tiempo de fabricación, preguntas frecuentes y la lámina "Medidas y espacio" con el plano en proporción real.
- **Cotizador por pasos** que llega desde la ficha con el mueble, la madera y el tamaño elegidos, acepta medidas propias en centímetros o metros, no pierde el borrador y arma el pedido para WhatsApp, con el aviso del modo demo para el dueño del negocio.
- **Asistente de proyectos a medida** para cocinas, clósets y puertas.
- **Inicio, A medida y El taller**, con el mapa del pueblo hecho con datos de OpenStreetMap.
- **Piezas de AndeanCode:** la franja de sitio de demostración, el panel "Qué tiene este sitio" (lo principal aparece en 1,4 s en el celular, D-92), el crédito del pie y el aviso de privacidad.
- **Vista previa al compartir** en cada página y la página de **créditos y licencias**.

### Calidad
- 748 pruebas unitarias, con 100 % de líneas de `domain/` cubiertas, y 291 pruebas e2e en un PC y en un celular emulado, con axe en todas las páginas.
- PageSpeed Insights en el sitio publicado (móvil): 100 en rendimiento, accesibilidad y prácticas recomendadas en Inicio, el catálogo, la ficha y el cotizador (3 corridas en cada una).
- CSP y encabezados de seguridad, sin cookies, sin indexación en buscadores y con la analítica cargada después del LCP, que respeta Global Privacy Control y «Do Not Track».

### Lo que no incluye
El registro de visitas con `?r=` (RF-12), que llega cuando la agencia lo acuerde, y "¿Qué tamaño te cabe?" en A medida, previsto para la `v1.2.0`.
