import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const SITE = 'https://demo-formon.andeancode.workers.dev';

/** The title of the step on screen (each step has one h2). */
const stepTitle = (page: Page) => page.locator('.q-title');

/** Waits until the island is awake (Astro removes `ssr` once it is). */
async function openQuote(page: Page, url = '/cotizar') {
  await page.goto(url);
  await expect(page.locator('astro-island')).not.toHaveAttribute('ssr');
}

const next = (page: Page, label: string) =>
  page.getByRole('button', { name: label }).click();

/** Step 4 with a known place and a name, then the review. */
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

    const link = page.getByRole('link', { name: 'Cotizar este mueble' });
    await expect(link).toHaveAttribute(
      'href',
      '/cotizar?mueble=comedor-clasico&madera=cedro&tamano=8+puestos',
    );
    await link.click();

    await expect(page).toHaveURL(/\/cotizar\?mueble=comedor-clasico/);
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
    await next(page, 'Continuar con el acabado');

    await page.getByRole('radio', { name: /^Laca catalizada mate/ }).check();
    await page.getByRole('button', { name: 'Agregar una unidad' }).click();
    await expect(page.getByLabel('Cantidad')).toHaveValue('2');
    await next(page, 'Continuar con la entrega');

    await finishDelivery(page, 'Llanogrande', 'Laura Restrepo');
    await expect(
      page.getByRole('article', { name: 'Nota de pedido' }),
    ).toContainText('Comedor clásico');

    const message = await sentMessage(page);
    expect(message).toContain(
      'Hola, Formón. Quiero cotizar este mueble de su página:',
    );
    expect(message).toContain(
      'Tamaño: 6 puestos, 180 × 90 × 76 cm (ancho × fondo × alto)',
    );
    expect(message).toContain('Madera: Nogal cafetero');
    expect(message).toContain('Acabado: Laca catalizada mate');
    expect(message).toContain('Cantidad: 2');
    expect(message).toContain('Entrega en: Llanogrande');
    expect(message).toContain('Nombre: Laura Restrepo');
    // The link to the piece, so the workshop sees which one (D-45).
    expect(message.endsWith(`${SITE}/catalogo/comedores/comedor-clasico`)).toBe(
      true,
    );

    await page.getByRole('button', { name: 'Volver al pedido' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('un proyecto a medida deja madera, acabado y medidas por definir', async ({
    page,
  }) => {
    await openQuote(page);
    await page.getByRole('radio', { name: /^Un proyecto a medida/ }).check();
    await page
      .getByLabel('Cuéntanos qué necesitas')
      .fill('Clóset de tres cuerpos para la alcoba principal.');
    await next(page, 'Continuar con la madera');

    await expect(stepTitle(page)).toHaveText('Madera y medidas');
    await next(page, 'Continuar con el acabado');
    await expect(
      page.getByRole('radio', { name: /^Por definir/ }),
    ).toBeChecked();
    await next(page, 'Continuar con la entrega');

    await page
      .getByRole('radio', { name: 'Otro municipio del Oriente' })
      .check();
    await page.getByLabel('¿En qué municipio del Oriente?').fill('Guarne');
    await finishDelivery(page, 'Otro municipio del Oriente', 'Andrés');

    const message = await sentMessage(page);
    expect(message).toContain('Quiero cotizar un *proyecto a medida*:');
    expect(message).toContain(
      'Clóset de tres cuerpos para la alcoba principal.',
    );
    expect(message).toContain('Medidas: Por definir');
    expect(message).toContain('Madera: Por definir');
    expect(message).toContain('Acabado: Por definir');
    expect(message).toContain('Entrega en: Guarne (Oriente)');
  });

  test('un sofá pide la tela y el espacio llega desde la URL', async ({
    page,
  }) => {
    await openQuote(
      page,
      '/cotizar?mueble=sofa-madera&espacio-ancho=320&espacio-fondo=400',
    );
    const space = page.getByRole('group', { name: /^Medidas de tu espacio/ });
    await expect(space.getByLabel('Ancho')).toHaveValue('320');
    await expect(space.getByLabel('Fondo')).toHaveValue('400');
    await next(page, 'Continuar con el acabado');

    await page.getByRole('radio', { name: /^Natural al aceite/ }).check();
    await page
      .getByRole('group', { name: 'Tela de los cojines' })
      .getByRole('radio', { name: /^Antifluido/ })
      .check();
    await next(page, 'Continuar con la entrega');
    await finishDelivery(page, 'El Retiro', 'Marta');

    const message = await sentMessage(page);
    expect(message).toContain('Tela: Antifluido');
    expect(message).toContain(
      'Espacio disponible: 320 × 400 cm (ancho × fondo)',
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
    await page.getByRole('radio', { name: /^Natural al aceite/ }).check();
    await next(page, 'Continuar con la entrega');
    await page.getByLabel('Tu nombre').fill('Laura');

    await page.goBack();
    await expect(stepTitle(page)).toHaveText('Acabado y cantidad');
    await expect(
      page.getByRole('radio', { name: /^Natural al aceite/ }),
    ).toBeChecked();

    // A reload keeps the draft too (sessionStorage).
    await page.reload();
    await next(page, 'Continuar con la entrega');
    await expect(page.getByLabel('Tu nombre')).toHaveValue('Laura');

    // "Volver al paso anterior" does the same as Atrás.
    await page.getByRole('button', { name: 'Volver al paso anterior' }).click();
    await expect(stepTitle(page)).toHaveText('Acabado y cantidad');
  });

  test('la revisión, con errores y con el aviso, pasa axe', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?mueble=comedor-clasico');
    await next(page, 'Continuar con el acabado');
    await next(page, 'Continuar con la entrega');
    await expect(page.getByRole('alert')).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    // Still on step 3: the finish is missing.
    await page.getByRole('radio', { name: /^Natural al aceite/ }).check();
    await next(page, 'Continuar con la entrega');
    await finishDelivery(page, 'Medellín', 'Laura');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await sentMessage(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('no muestra el botón flotante de WhatsApp (D-48)', async ({ page }) => {
    await openQuote(page);
    await expect(
      page.getByRole('link', { name: 'Escribir por WhatsApp' }),
    ).toHaveCount(0);
  });
});
