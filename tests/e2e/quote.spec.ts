import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { agencyCtaHref } from '../../src/agency/texts';

const SITE = 'https://demo-formon.andeancode.workers.dev';

/** The title of the step on screen (each step has one h2). */
const stepTitle = (page: Page) => page.locator('.q-title');

/**
 * axe on the page once what is entering has entered: mid-fade (the step,
 * D-101; the dialog, D-99) the text is half transparent, and axe would
 * measure that contrast.
 */
async function axeViolations(page: Page) {
  await expect(page.locator('.q-step-body')).toHaveCSS('opacity', '1');
  const dialog = page.locator('dialog.q-dialog[open]');
  if (await dialog.count()) await expect(dialog).toHaveCSS('opacity', '1');
  return (await new AxeBuilder({ page }).analyze()).violations;
}

/** Waits until the island is awake (Astro removes `ssr` once it is). */
async function openQuote(page: Page, url = '/cotizar') {
  await page.goto(url);
  await expect(page.locator('astro-island')).not.toHaveAttribute('ssr');
}

/**
 * The main button of the step. On desktop it says what comes next
 * ("Continuar con el acabado"); on the phone it is the bar's "Siguiente"
 * with the next step under it (D-52), tested on its own below.
 */
const next = (page: Page, label: string) =>
  page
    .getByRole('button', { name: new RegExp(`^(${label}|Siguiente\\s*Paso)`) })
    .click();

/** "Volver al paso anterior" on desktop, "Paso anterior" on the phone. */
const back = (page: Page) =>
  page
    .getByRole('button', { name: /^(Volver al paso anterior|Paso anterior)$/ })
    .click();

/** Step 4 with a known place and a name, then the review. */
/** A radio of "¿De qué color la quieres?" or "¿Cómo la protegemos?" (D-51). */
const tone = (page: Page, name: RegExp) =>
  page
    .getByRole('group', { name: '¿De qué color la quieres?' })
    .getByRole('radio', { name });
const protection = (page: Page, name: RegExp) =>
  page
    .getByRole('group', { name: '¿Cómo la protegemos?' })
    .getByRole('radio', { name });

async function finishDelivery(page: Page, place: string, name: string) {
  await page.getByRole('radio', { name: place }).check();
  await page.getByLabel('Tu nombre').fill(name);
  await next(page, 'Revisar el pedido');
  await expect(stepTitle(page)).toHaveText('Revisar y enviar');
}

/** Opens the demo notice and reads the message of the wa.me link. */
async function sentMessage(page: Page): Promise<string> {
  await page
    .getByRole('button', { name: 'Enviar pedido por WhatsApp' })
    .click();
  const dialog = page.getByRole('dialog', {
    name: 'Así le llega el pedido al taller',
  });
  await expect(dialog).toBeVisible();
  // Let it finish fading in (axe would measure the colors halfway).
  await dialog.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  );
  const href = await dialog
    .getByRole('link', { name: 'Abrir WhatsApp' })
    .getAttribute('href');
  const url = new URL(href ?? '');
  // No number: in the demo the visitor chooses the chat (D-12).
  expect(url.origin + url.pathname).toBe('https://wa.me/');
  return url.searchParams.get('text') ?? '';
}

test.describe('cotizador (RF-05 a RF-08)', () => {
  test('de la ficha llega con la madera y el tamaño elegidos', async ({
    page,
  }) => {
    await page.goto('/catalogo/comedores/comedor-clasico');
    await page
      .getByRole('group', { name: 'Madera' })
      .getByText('Cedro', { exact: true })
      .click();
    await page.locator('#plano').scrollIntoViewIfNeeded();
    await expect(page.locator('#plano astro-island')).not.toHaveAttribute(
      'ssr',
    );
    await page
      .locator('#plano')
      .getByRole('radio', { name: /^8 puestos/ })
      .check();

    // The phone has it twice (in the page and in the bar), both alike.
    const link = page
      .getByRole('link', { name: 'Cotizar este mueble' })
      .first();
    await expect(link).toHaveAttribute(
      'href',
      '/cotizar?mueble=comedor-clasico&madera=cedro&tamano=8+puestos',
    );
    await link.click();

    await expect(page).toHaveURL(/\/cotizar\?mueble=comedor-clasico/);
    // The server renders step 1; the island moves to step 2 once awake.
    await expect(page.locator('astro-island')).not.toHaveAttribute('ssr');
    await expect(stepTitle(page)).toHaveText('Madera y tamaño');
    await expect(page.getByRole('radio', { name: 'Cedro' })).toBeChecked();
    await expect(page.getByRole('radio', { name: /^8 puestos/ })).toBeChecked();
  });

  test('arma el pedido paso a paso y lo abre en wa.me', async ({ page }) => {
    await openQuote(page);
    await expect(stepTitle(page)).toHaveText('El mueble');
    await page.getByRole('radio', { name: 'Comedor clásico' }).check();
    await next(page, 'Continuar con la madera');

    // The wood of the cover picture comes chosen, and the first size.
    await expect(stepTitle(page)).toHaveText('Madera y tamaño');
    await expect(
      page.getByRole('radio', { name: 'Nogal cafetero' }),
    ).toBeChecked();
    // Each wood says its "from", to compare (D-72).
    await expect(
      page.getByRole('radio', { name: 'Cedro desde $3.990.000' }),
    ).toBeVisible();
    await next(page, 'Continuar con el acabado');

    await tone(page, /^Miel/).check();
    await protection(page, /^Laca mate/).check();
    await page.getByRole('button', { name: 'Agregar una unidad' }).click();
    await expect(page.getByLabel('Cantidad')).toHaveValue('2');
    await next(page, 'Continuar con la entrega');

    await finishDelivery(page, 'Llanogrande', 'Laura Restrepo');
    await expect(
      page.getByRole('article', { name: 'Nota de pedido' }),
    ).toContainText('Comedor clásico');
    // Where the data goes, next to the button (D-88).
    await expect(
      page.getByText('El mensaje sale desde tu WhatsApp', { exact: false }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Aviso de privacidad' }),
    ).toHaveAttribute('href', '/privacidad');
    // The piece on screen carries the reference price of the order (D-72).
    await expect(page.locator('.q-strip')).toContainText(
      'Desde $3.800.000 cada uno, IVA incluido',
    );

    const message = await sentMessage(page);
    expect(
      message.startsWith(
        'Hola, Formón. Soy Laura Restrepo y quiero cotizar este mueble de su página:\n\n*Comedor clásico*\n' +
          `${SITE}/catalogo/comedores/comedor-clasico\n\n*Lo que elegí*\n`,
      ),
    ).toBe(true);
    expect(message).toContain(
      'Tamaño: 6 puestos\nMedidas: 180 cm de largo, 90 de ancho y 76 de alto',
    );
    expect(message).toContain('Madera: Nogal cafetero');
    expect(message).toContain('Tono: Miel\nProtección: Laca mate');
    expect(message).toContain('Cantidad: 2');
    expect(message).toContain(
      'Precio de referencia: desde $3.800.000 cada uno',
    );
    expect(message).toContain(
      '*Entrega e instalación*\nEntrega en: Llanogrande',
    );
    // Everything was decided: nothing to recommend.
    expect(message).not.toContain('*Quiero que me recomienden*');

    // The agency's call to action, under the actions (AGENCIA-TEXTOS.md §5).
    await expect(
      page
        .getByRole('dialog')
        .getByRole('link', { name: '¿Le gustaría algo así? Conversemos' }),
    ).toHaveAttribute('href', agencyCtaHref());

    await page.getByRole('button', { name: 'Volver al pedido' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('pregunta cómo es la entrada y para cuándo (D-78)', async ({ page }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await next(page, 'Continuar con el acabado');
    await tone(page, /^Natural/).check();
    await next(page, 'Continuar con la entrega');

    await page.getByRole('radio', { name: 'Llanogrande' }).check();
    const access = page.getByRole('group', { name: /^¿Cómo es la entrada\?/ });
    await expect(page.getByLabel('¿En qué piso?')).toBeHidden();
    await access.getByRole('radio', { name: /^Con ascensor/ }).check();
    await page.getByLabel('¿En qué piso?').fill('5');
    await page.getByRole('radio', { name: 'En uno o dos meses' }).check();
    await page.getByLabel('Tu nombre').fill('Laura');
    await next(page, 'Revisar el pedido');

    const message = await sentMessage(page);
    expect(message).toContain(
      'Entrada: piso 5, con ascensor\nPara cuándo: en uno o dos meses',
    );
  });

  test('al recoger en el taller no pregunta por la entrada', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await next(page, 'Continuar con el acabado');
    await tone(page, /^Natural/).check();
    await next(page, 'Continuar con la entrega');

    await page.getByRole('radio', { name: 'Recojo en el taller' }).check();
    await expect(
      page.getByRole('group', { name: /^¿Cómo es la entrada\?/ }),
    ).toBeHidden();
    await page.getByLabel('Tu nombre').fill('Laura');
    await next(page, 'Revisar el pedido');

    const message = await sentMessage(page);
    expect(message).toContain('*Entrega*\nLo recojo en el taller.');
    expect(message).not.toContain('Entrada:');
  });

  test('otro mueble a medida deja madera y medidas por definir', async ({
    page,
  }) => {
    await openQuote(page);
    await page.getByRole('radio', { name: /^Otro mueble/ }).check();
    await page
      .getByLabel('¿Qué mueble necesitas?')
      .fill('Biblioteca de pared a pared para el estudio.');
    await next(page, 'Continuar con el lugar');

    await expect(stepTitle(page)).toHaveText('Dónde va');
    await next(page, 'Continuar con el estilo');
    await expect(stepTitle(page)).toHaveText('Cómo lo imaginas');
    await next(page, 'Continuar con la fecha');

    await page
      .getByRole('radio', { name: 'Otro municipio del Oriente' })
      .check();
    await page.getByLabel('¿En qué municipio del Oriente?').fill('Guarne');
    await finishDelivery(page, 'Otro municipio del Oriente', 'Andrés');

    const message = await sentMessage(page);
    expect(message).toContain(
      'Soy Andrés y quiero cotizar un mueble a medida.\n\n*El mueble*\n' +
        'Biblioteca de pared a pared para el estudio.',
    );
    expect(message).toContain('Medidas: todavía no las tengo');
    expect(message).toMatch(
      /\*Quiero que me recomienden\*\n(- .+\n)*- La madera/,
    );
    expect(message).toContain('Entrega en: Guarne (Oriente)');
    expect(message).toContain('Puedo mandarles fotos del espacio');
    // A project is quoted on its own: no price in the message (D-72).
    expect(message).not.toContain('Precio');
  });

  test.describe('en el PC', () => {
    test.skip(({ isMobile }) => isMobile, '"Tu pedido" es solo del PC');

    test('"Tu pedido" dice el precio de referencia (D-72)', async ({
      page,
    }) => {
      await openQuote(
        page,
        '/cotizar?mueble=comedor-clasico&madera=cedro&tamano=otra-medida',
      );
      const summary = page.getByRole('complementary', { name: 'Tu pedido' });
      await expect(summary).toContainText('Precio de referencia, IVA incluido');
      await expect(summary).toContainText(
        'Desde $3.990.000 en el tamaño estándar',
      );
    });

    test('el proyecto a medida queda "a cotizar" (D-72)', async ({ page }) => {
      await openQuote(page, '/cotizar?proyecto=cocina');
      await expect(
        page.getByRole('complementary', { name: 'Tu proyecto' }),
      ).toContainText('A cotizar: lo calculamos con tus medidas');
    });
  });

  test('el blanco envejecido pasa el aceite a laca mate (D-51)', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await next(page, 'Continuar con el acabado');
    await protection(page, /^Aceite/).check();
    await tone(page, /^Blanco envejecido/).check();

    await expect(protection(page, /^Laca mate/)).toBeChecked();
    await expect(protection(page, /^Aceite/)).toBeDisabled();
    await expect(
      page.getByText(
        'Cambiamos a laca mate: el blanco envejecido solo se hace con laca.',
      ),
    ).toBeVisible();

    await next(page, 'Continuar con la entrega');
    await finishDelivery(page, 'Medellín', 'Laura');
    expect(await sentMessage(page)).toContain(
      'Tono: Blanco envejecido\nProtección: Laca mate',
    );
  });

  test('un sofá pide la tela y el espacio llega desde la URL', async ({
    page,
  }) => {
    await openQuote(
      page,
      '/cotizar?mueble=sofa-madera&espacio-ancho=320&espacio-fondo=400',
    );
    const space = page.getByRole('group', { name: /^Medidas de tu espacio/ });
    await expect(space.getByLabel('Largo de la pared')).toHaveValue('320');
    await expect(space.getByLabel('Espacio al frente')).toHaveValue('400');
    await next(page, 'Continuar con el acabado');

    await tone(page, /^Natural/).check();
    await page
      .getByRole('group', { name: 'Tela de los cojines' })
      .getByRole('radio', { name: /^Antifluido/ })
      .check();
    await next(page, 'Continuar con la entrega');
    await finishDelivery(page, 'El Retiro', 'Marta');

    const message = await sentMessage(page);
    expect(message).toContain('Tela: Antifluido');
    expect(message).toContain(
      '*Mi espacio*\nLargo de la pared: 320 cm (3,2 m)\nEspacio al frente: 400 cm (4 m)',
    );
  });

  test('dice qué falta y lleva el foco al campo', async ({ page }) => {
    await openQuote(page);
    await next(page, 'Continuar con la madera');

    const alert = page.getByRole('alert');
    await expect(alert).toContainText('Revisa 1 dato para continuar');
    await expect(alert).toBeFocused();
    await alert
      .getByRole('link', { name: 'Elige un mueble del catálogo.' })
      .click();
    await expect(page.getByRole('radio').first()).toBeFocused();

    // Choosing one clears the error.
    await page.getByRole('radio', { name: 'Comedor clásico' }).check();
    await expect(alert).toBeHidden();
  });

  test('el botón Atrás vuelve un paso sin perder lo escrito', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await next(page, 'Continuar con el acabado');
    await tone(page, /^Natural/).check();
    await next(page, 'Continuar con la entrega');
    await page.getByLabel('Tu nombre').fill('Laura');

    await page.goBack();
    await expect(stepTitle(page)).toHaveText('Acabado y cantidad');
    await expect(tone(page, /^Natural/)).toBeChecked();

    // A reload keeps the draft too (sessionStorage).
    await page.reload();
    await next(page, 'Continuar con la entrega');
    await expect(page.getByLabel('Tu nombre')).toHaveValue('Laura');

    // "Volver al paso anterior" does the same as Atrás.
    await back(page);
    await expect(stepTitle(page)).toHaveText('Acabado y cantidad');
  });

  test('la revisión, con errores y con el aviso, pasa axe', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await next(page, 'Continuar con el acabado');
    await page.getByLabel('Cantidad').fill('');
    await next(page, 'Continuar con la entrega');
    await expect(page.getByRole('alert')).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);

    // Still on step 3: the quantity is missing.
    await page.getByLabel('Cantidad').fill('1');
    await next(page, 'Continuar con la entrega');
    await finishDelivery(page, 'Medellín', 'Laura');
    expect(await axeViolations(page)).toEqual([]);

    await sentMessage(page);
    expect(await axeViolations(page)).toEqual([]);
  });

  test('Otra medida: sugiere otro mueble que la cubre (D-49)', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico&tamano=otra-medida');
    await expect(
      page.getByRole('radio', { name: /^Otra medida/ }),
    ).toBeChecked();
    await expect(page.getByText('Entre 110 y 310')).toBeVisible();
    await page.getByLabel('Largo', { exact: true }).fill('340');
    await page.getByLabel('Ancho', { exact: true }).fill('100');
    await page.getByLabel('Alto', { exact: true }).fill('76');

    await expect(page.getByText('Para esa medida te sirve el')).toContainText(
      'Comedor de tablón con bancas',
    );
    await next(page, 'Continuar con el acabado');
    await expect(page.getByRole('alert')).toContainText(
      'Escribe el largo entre 110 y 310 cm. Para 340 cm te sirve el Comedor de tablón con bancas.',
    );
    await page
      .getByRole('button', {
        name: 'Cotizar el Comedor de tablón con bancas con estas medidas',
      })
      .click();
    await expect(page.getByLabel('Largo', { exact: true })).toHaveValue('340');
    await next(page, 'Continuar con el acabado');
    await expect(stepTitle(page)).toHaveText('Acabado y cantidad');
  });

  test('Otra medida sin otro mueble lleva al proyecto a medida', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico&tamano=otra-medida');
    await page.getByLabel('Largo', { exact: true }).fill('180');
    await page.getByLabel('Ancho', { exact: true }).fill('90');
    await page.getByLabel('Alto', { exact: true }).fill('110');
    await next(page, 'Continuar con el acabado');
    await expect(page.getByRole('alert')).toContainText(
      'Escribe el alto entre 70 y 80 cm. Si necesitas otra medida, cuéntanos tu proyecto a medida.',
    );

    await page
      .getByRole('button', { name: 'Cuéntanos tu proyecto a medida' })
      .click();
    await expect(stepTitle(page)).toHaveText('El mueble');
    await expect(
      page.getByRole('radio', { name: /^Otro mueble/ }),
    ).toBeChecked();
    await expect(page.getByLabel('¿Qué mueble necesitas?')).toHaveValue(
      'Comedor clásico de 180 × 90 × 110 cm (largo × ancho × alto).',
    );
  });

  test('el proyecto a medida llega a su recuadro, ya elegido (D-62)', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico&tamano=otra-medida');
    await page.getByLabel('Largo', { exact: true }).fill('180');
    await page
      .getByRole('button', { name: 'Cuéntanos tu proyecto a medida' })
      .click();
    await expect(stepTitle(page)).toHaveText('El mueble');

    const option = page.getByRole('radio', { name: /^Otro mueble/ });
    const notice = page.getByText(
      'Elegiste un proyecto a medida. Revisa lo que escribimos y agrega lo que falte.',
    );
    const box = page.getByLabel('¿Qué mueble necesitas?');
    await expect(option).toBeChecked();
    await expect(option).toBeInViewport();
    await expect(notice).toBeInViewport();
    await expect(box).toBeInViewport();
    // The focus goes to the notice, not to the box (no keyboard unasked).
    await expect(notice).toBeFocused();
    await expect(box).not.toBeFocused();
  });

  test('Atrás devuelve el comedor después del proyecto a medida (D-62)', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico&tamano=otra-medida');
    await page.getByRole('radio', { name: 'Cedro' }).check();
    await page.getByLabel('Largo', { exact: true }).fill('180');
    await page.getByLabel('Ancho', { exact: true }).fill('90');
    await page.getByLabel('Alto', { exact: true }).fill('110');
    await page
      .getByRole('button', { name: 'Cuéntanos tu proyecto a medida' })
      .click();
    await expect(
      page.getByRole('radio', { name: /^Otro mueble/ }),
    ).toBeChecked();

    // The phone's back button: exactly where the customer was.
    await page.goBack();
    await expect(stepTitle(page)).toHaveText('Madera y tamaño');
    await expect(page.locator('.plan-name')).toHaveText('Comedor clásico');
    await expect(page.getByRole('radio', { name: 'Cedro' })).toBeChecked();
    await expect(
      page.getByRole('radio', { name: /^Otra medida/ }),
    ).toBeChecked();
    await expect(page.getByLabel('Largo', { exact: true })).toHaveValue('180');
    await expect(page.getByLabel('Alto', { exact: true })).toHaveValue('110');

    // And forward again, the project as it was left.
    await page.goForward();
    await expect(stepTitle(page)).toHaveText('El mueble');
    await expect(page.getByLabel('¿Qué mueble necesitas?')).toHaveValue(
      'Comedor clásico de 180 × 90 × 110 cm (largo × ancho × alto).',
    );
  });

  test('la casilla de asesoría agrega su línea al mensaje (D-49)', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico&tamano=otra-medida');
    await page.getByLabel('Largo', { exact: true }).fill('200');
    await page.getByLabel('Ancho', { exact: true }).fill('95');
    await page.getByLabel('Alto', { exact: true }).fill('76');
    await page
      .getByRole('checkbox', { name: 'Quiero que me asesoren con las medidas' })
      .check();
    await next(page, 'Continuar con el acabado');
    await tone(page, /^Natural/).check();
    await next(page, 'Continuar con la entrega');
    await finishDelivery(page, 'Medellín', 'Laura');

    const message = await sentMessage(page);
    expect(message).toContain(
      'Tamaño: a mi medida\nMedidas: 200 cm de largo, 95 de ancho y 76 de alto\n',
    );
    expect(message).toContain(
      '*Quiero que me recomienden*\n- Las medidas exactas',
    );
  });

  test('con asesoría deja seguir sin medidas (D-50)', async ({ page }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico&tamano=otra-medida');
    await page
      .getByRole('checkbox', { name: 'Quiero que me asesoren con las medidas' })
      .check();
    await expect(
      page.getByText(
        'Dibujo de referencia: la medida final la definimos contigo.',
      ),
    ).toBeVisible();
    await expect(
      page.getByText('te recomendamos la medida exacta', { exact: false }),
    ).toBeVisible();
    await page
      .getByRole('group', { name: /^Medidas de tu espacio/ })
      .getByLabel('Largo del comedor')
      .fill('320');

    await next(page, 'Continuar con el acabado');
    await tone(page, /^Natural/).check();
    await next(page, 'Continuar con la entrega');
    await finishDelivery(page, 'Medellín', 'Laura');

    const message = await sentMessage(page);
    // No measure written: no "Medidas" line, they go under "recomienden".
    expect(message).toContain('Tamaño: a mi medida\nMadera:');
    expect(message).toContain('- Las medidas exactas');
    expect(message).toContain(
      '*Mi espacio*\nLargo del comedor: 320 cm (3,2 m)',
    );
  });

  test('la ficha lleva a Otra medida con la madera elegida', async ({
    page,
  }) => {
    await page.goto('/catalogo/comedores/comedor-clasico');
    await page
      .getByRole('group', { name: 'Madera' })
      .getByText('Cedro', { exact: true })
      .click();
    const link = page.getByRole('link', {
      name: 'También lo hacemos a la medida de tu espacio',
    });
    await expect(link).toHaveAttribute(
      'href',
      '/cotizar?mueble=comedor-clasico&madera=cedro&tamano=otra-medida',
    );
    await link.click();
    await expect(
      page.getByRole('radio', { name: /^Otra medida/ }),
    ).toBeChecked();
    await expect(page.getByRole('radio', { name: 'Cedro' })).toBeChecked();
  });

  test('muestra el mueble y la madera de cerca (D-49)', async ({
    page,
  }, testInfo) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    // The phone shows the strip; the desktop, the photo in "Tu pedido".
    const piece =
      testInfo.project.name === 'celular'
        ? page.locator('.q-strip')
        : page.locator('.q-summary-photo');
    await expect(piece).toBeVisible();

    // The board of the chosen wood opens the close-up (D-59).
    await page
      .getByRole('button', { name: 'Ver la veta del nogal cafetero de cerca' })
      .click();
    const dialog = page.getByRole('dialog', {
      name: 'Nogal cafetero, de cerca',
    });
    await expect(dialog.getByRole('img')).toBeVisible();
    await dialog.getByRole('button', { name: 'Cerrar' }).click();
    await expect(dialog).toBeHidden();
  });

  test('cambiar de madera no abre el zoom (D-59)', async ({ page }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await page.getByRole('radio', { name: 'Cedro' }).check();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByText('Tócala para verla de cerca.')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Ver la veta del cedro de cerca' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Ver la madera de cerca/ }),
    ).toHaveCount(0);
  });

  test('Enter pasa al campo siguiente y nunca avanza de paso (D-62)', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await next(page, 'Continuar con el acabado');

    // "Cantidad", the only typed field of step 3: Enter closes the keyboard.
    await tone(page, /^Miel/).check();
    await protection(page, /^Laca mate/).check();
    const quantity = page.getByLabel('Cantidad');
    await expect(quantity).toHaveAttribute('enterkeyhint', 'done');
    await quantity.fill('3');
    await quantity.press('Enter');
    await expect(quantity).not.toBeFocused();
    await expect(quantity).toHaveValue('3');
    await expect(stepTitle(page)).toHaveText('Acabado y cantidad');
    await next(page, 'Continuar con la entrega');

    // Step 4: the town goes on to the name, the name closes the keyboard.
    await page
      .getByRole('radio', { name: 'Otro municipio del Oriente' })
      .check();
    const town = page.getByLabel('¿En qué municipio del Oriente?');
    const name = page.getByLabel('Tu nombre');
    await expect(town).toHaveAttribute('enterkeyhint', 'next');
    await town.fill('Guarne');
    await town.press('Enter');
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute('enterkeyhint', 'done');
    await name.fill('Andrés');
    await name.press('Enter');
    await expect(name).not.toBeFocused();
    await expect(stepTitle(page)).toHaveText('Entrega y tus datos');

    // "Comentarios" has several lines: its Enter is a new line.
    const comments = page.getByLabel('Comentarios');
    await comments.fill('Para diciembre.');
    await comments.press('Enter');
    await comments.pressSequentially('Con seis sillas.');
    await expect(comments).toHaveValue('Para diciembre.\nCon seis sillas.');
    await expect(stepTitle(page)).toHaveText('Entrega y tus datos');
  });

  test('no muestra el botón flotante de WhatsApp (D-48)', async ({ page }) => {
    await openQuote(page);
    await expect(
      page.getByRole('link', { name: 'Escribir por WhatsApp' }),
    ).toHaveCount(0);
  });
});

test.describe('recorrido del cotizador (D-52, D-53)', () => {
  test('desde la ficha abre en el paso 2 aunque el borrador esté en el 1', async ({
    page,
  }) => {
    await openQuote(page);
    await page.getByRole('radio', { name: 'Comedor clásico' }).check();
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await expect(stepTitle(page)).toHaveText('Madera y tamaño');
  });

  test('las medidas del espacio empiezan plegadas', async ({ page }) => {
    await openQuote(page, '/cotizar?mueble=sofa-madera');
    const space = page.getByRole('group', { name: /^Medidas de tu espacio/ });
    await expect(space).toHaveCount(0);

    await page
      .getByRole('button', {
        name: '¿Ya mediste el lugar? Agrégalo (opcional)',
      })
      .click();
    await expect(space.getByLabel('Largo de la pared')).toBeFocused();
  });

  test('"Cotizar" del encabezado se marca como la página actual', async ({
    page,
  }) => {
    await openQuote(page);
    await expect(
      page
        .getByRole('banner')
        .getByRole('link', { name: 'Cotizar', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('cotizador en el celular (D-52)', () => {
  test.skip(({ isMobile }) => !isMobile, 'Solo celular');

  test('la barra dice qué paso sigue y se ve sin desplazarse', async ({
    page,
  }) => {
    await openQuote(page);
    const bar = page.getByRole('button', { name: /^Siguiente/ });
    await expect(bar).toContainText('Paso 2: madera y tamaño');
    await expect(bar).toBeInViewport({ ratio: 1 });

    await page.getByRole('radio', { name: 'Comedor clásico' }).check();
    await bar.click();
    await expect(stepTitle(page)).toHaveText('Madera y tamaño');
    await expect(page.getByText('Paso 2 de 5: madera y tamaño')).toBeVisible();
    await expect(bar).toContainText('Paso 3: acabado y cantidad');
    // The introduction gives way to the step from step 2 on.
    await expect(page.locator('.q-intro')).toBeHidden();

    await page
      .getByRole('button', { name: 'Paso anterior', exact: true })
      .click();
    await expect(stepTitle(page)).toHaveText('El mueble');
  });

  test('la barra no tapa el campo que se escribe', async ({ page }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await next(page, 'Continuar con el acabado');
    await next(page, 'Continuar con la entrega');
    await expect(stepTitle(page)).toHaveText('Entrega y tus datos');

    const bar = page.locator('.q-nav-bar');
    const field = page.getByLabel('Tu nombre');
    const clearOfBar = async () => {
      const barBox = await bar.boundingBox();
      const fieldBox = await field.boundingBox();
      if (!barBox || !fieldBox) throw new Error('missing elements');
      expect(fieldBox.y + fieldBox.height).toBeLessThanOrEqual(barBox.y);
    };
    // While the keyboard is open the bar steps aside (D-55): the keyboard
    // takes the bottom of the screen, here as a shorter viewport…
    await page.evaluate(() => window.scrollTo(0, 0));
    await field.focus();
    await expect(bar).toBeVisible();
    const screen = page.viewportSize();
    if (!screen) throw new Error('no viewport');
    await page.setViewportSize({ width: screen.width, height: 470 });
    await expect(bar).toBeHidden();
    await expect(field).toBeInViewport();
    // …and comes back when the keyboard closes, never over the field, even
    // at the end of the page (WCAG 2.4.11).
    await page.setViewportSize(screen);
    await field.blur();
    await expect(bar).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await clearOfBar();
  });
});
