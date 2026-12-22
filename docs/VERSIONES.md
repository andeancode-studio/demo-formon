# Versiones — Demo Formón

> Notas de cada versión publicada, de la más nueva a la más vieja. Son las mismas del Release de GitHub con su etiqueta. Lo que viene después está en `PLAN.md`, [Lo siguiente](PLAN.md#lo-siguiente).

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
