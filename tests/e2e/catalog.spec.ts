import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** The cards on screen (the filter hides the others with CSS). */
const visibleCards = (page: Page) => page.locator('[data-woods]:visible');

/** The wood options are radios inside labels; the label is what gets clicked. */
const chooseWood = (page: Page, name: string) =>
  page
    .getByRole('group', { name: 'Madera' })
    .getByText(name, { exact: true })
    .click();

/**
 * Opens a piece page and waits until the plan island is awake: it loads
 * when it scrolls into view (client:visible), and Astro removes the `ssr`
 * attribute once Preact has taken over.
 */
async function openPlan(page: Page, url: string) {
  await page.goto(url);
  await page.locator('#plano').scrollIntoViewIfNeeded();
  await expect(page.locator('#plano astro-island')).not.toHaveAttribute('ssr');
}

// A piece with several images (the gallery) and one with a single image.
for (const path of [
  '/catalogo',
  '/catalogo/comedores/comedor-clasico',
  '/catalogo/comedores/aparador',
]) {
  test(`${path} no es más ancha que la pantalla`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test.describe('catálogo (RF-01)', () => {
  test('/catalogo muestra los 16 muebles agrupados por categoría', async ({
    page,
  }) => {
    await page.goto('/catalogo');

    await expect(
      page.getByRole('heading', { level: 1, name: 'Catálogo' }),
    ).toBeVisible();
    await expect(visibleCards(page)).toHaveCount(16);
    for (const name of ['Comedores', 'Salas', 'Alcobas', 'Auxiliares']) {
      await expect(
        page.getByRole('heading', { level: 2, name, exact: true }),
      ).toBeVisible();
    }
  });

  test('una categoría muestra solo sus muebles', async ({ page }) => {
    await page.goto('/catalogo');
    await page
      .getByRole('navigation', { name: 'Categorías' })
      .getByRole('link', { name: 'Comedores' })
      .click();

    await expect(page).toHaveURL('/catalogo/comedores');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Comedores' }),
    ).toBeVisible();
    await expect(
      page
        .getByRole('navigation', { name: 'Categorías' })
        .getByRole('link', { name: 'Comedores' }),
    ).toHaveAttribute('aria-current', 'page');
    await expect(visibleCards(page)).toHaveCount(4);
    await expect(
      page.getByRole('link', { name: 'Poltrona de descanso' }),
    ).toHaveCount(0);
  });
});

test.describe('filtro por madera (RF-02)', () => {
  test('oculta los muebles que no se hacen en esa madera y lo anuncia', async ({
    page,
  }) => {
    await page.goto('/catalogo');
    await chooseWood(page, 'Cedro');

    await expect(visibleCards(page)).toHaveCount(11);
    await expect(
      page.getByRole('link', { name: 'Comedor compacto 4 puestos' }),
    ).toBeHidden();
    await expect(page.getByText('Se ven 11 muebles en Cedro.')).toBeVisible();
    await expect(page).toHaveURL('/catalogo?madera=cedro');

    await chooseWood(page, 'Todas');
    await expect(visibleCards(page)).toHaveCount(16);
    await expect(page).toHaveURL('/catalogo');
  });

  test('llega elegido desde ?madera= y lo conserva al cambiar de categoría', async ({
    page,
  }) => {
    await page.goto('/catalogo?madera=cedro');

    await expect(
      page.getByRole('radio', { name: 'Cedro', exact: true }),
    ).toBeChecked();
    await expect(visibleCards(page)).toHaveCount(11);

    await page
      .getByRole('navigation', { name: 'Categorías' })
      .getByRole('link', { name: 'Auxiliares' })
      .click();
    await expect(page).toHaveURL('/catalogo/auxiliares?madera=cedro');
    await expect(visibleCards(page)).toHaveCount(1);
    await expect(
      page.getByRole('link', { name: 'Consola de pasillo' }),
    ).toBeVisible();
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('el filtro sigue funcionando con solo CSS', async ({ page }) => {
      await page.goto('/catalogo');
      await chooseWood(page, 'Cedro');

      await expect(visibleCards(page)).toHaveCount(11);
    });
  });
});

test.describe('ficha del mueble (RF-03, RF-04)', () => {
  test('de la tarjeta a la ficha, y de la ficha al cotizador', async ({
    page,
  }) => {
    await page.goto('/catalogo');
    await page.getByRole('link', { name: 'Aparador' }).click();

    await expect(page).toHaveURL('/catalogo/comedores/aparador');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Aparador' }),
    ).toBeVisible();
    // The desktop button or the phone bar: only one of them is shown.
    await expect(
      page.getByRole('link', { name: 'Cotizar este mueble' }),
    ).toHaveAttribute('href', '/cotizar?mueble=aparador');
  });

  test('publica los datos del producto en JSON-LD', async ({ page }) => {
    await page.goto('/catalogo/comedores/aparador');

    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const product = blocks
      .map((text) => JSON.parse(text) as { '@type'?: string; sku?: string })
      .find((data) => data['@type'] === 'Product');
    expect(product?.sku).toBe('aparador');
  });

  test('las miniaturas cambian la imagen de la galería', async ({ page }) => {
    await page.goto('/catalogo/comedores/comedor-clasico');

    const second = page.getByRole('link', { name: 'Ver la imagen 2 de 3' });
    await second.focus();
    await page.keyboard.press('Enter');

    await expect(second).toHaveAttribute('aria-current', 'true');
    await expect(
      page.getByRole('link', { name: 'Ver la imagen 1 de 3' }),
    ).not.toHaveAttribute('aria-current');
  });

  test('el selector de tamaño redibuja el plano', async ({ page }) => {
    await openPlan(page, '/catalogo/comedores/comedor-clasico');
    const plan = page.locator('#plano');

    await expect(plan.getByRole('img', { name: /^Plano de/ })).toHaveAttribute(
      'aria-label',
      /180/,
    );
    await plan.getByRole('radio', { name: /^8 puestos/ }).check();
    await expect(plan.getByRole('img', { name: /^Plano de/ })).toHaveAttribute(
      'aria-label',
      /220/,
    );
  });
});

test.describe('¿Me cabe? (RF-13)', () => {
  const URL = '/catalogo/comedores/comedor-clasico';

  test('con el teclado: escribe el espacio, Enter y lee el resultado', async ({
    page,
  }) => {
    await openPlan(page, URL);
    const tool = page.getByRole('region', { name: '¿Me cabe?' });

    await tool.getByLabel('Ancho del espacio').fill('400');
    await tool.getByLabel('Fondo del espacio').fill('300');
    await tool.getByLabel('Fondo del espacio').press('Enter');

    await expect(tool.getByText('Cabe con holgura')).toBeVisible();
  });

  test('si no cabe, dice cuánto falta y sugiere otro tamaño', async ({
    page,
  }) => {
    await openPlan(page, URL);
    const tool = page.getByRole('region', { name: '¿Me cabe?' });
    await page
      .locator('#plano')
      .getByRole('radio', { name: /^8 puestos/ })
      .check();

    // 8 puestos is 220 cm wide: it does not go in; 6 puestos (180) does,
    // with less free space than recommended.
    await tool.getByLabel('Ancho del espacio').fill('200');
    await tool.getByRole('button', { name: 'Comprobar' }).click();

    await expect(tool.getByText('No cabe', { exact: true })).toBeVisible();
    await expect(tool.getByText('Al espacio le faltan 20 cm')).toBeVisible();
    await expect(
      tool.getByText('El tamaño «6 puestos» cabe justo.'),
    ).toBeVisible();
    await expect(
      tool.getByRole('link', { name: 'Cotizar a la medida' }),
    ).toHaveAttribute('href', '/cotizar?mueble=comedor-clasico');

    await tool.getByRole('button', { name: 'Ver ese tamaño' }).click();
    await expect(
      page.locator('#plano').getByRole('radio', { name: /^6 puestos/ }),
    ).toBeChecked();
  });

  test('un ancho fuera de rango muestra el error y lleva el foco al campo', async ({
    page,
  }) => {
    await openPlan(page, URL);
    const tool = page.getByRole('region', { name: '¿Me cabe?' });
    const width = tool.getByLabel('Ancho del espacio');

    await width.fill('30');
    await tool.getByRole('button', { name: 'Comprobar' }).click();

    await expect(width).toHaveAttribute('aria-invalid', 'true');
    await expect(width).toBeFocused();
    await expect(
      tool.getByText('un número entero entre 50 y 1000', { exact: false }),
    ).toBeVisible();
  });

  test('el resultado no tiene errores de accesibilidad (axe)', async ({
    page,
  }) => {
    await openPlan(page, URL);
    const tool = page.getByRole('region', { name: '¿Me cabe?' });
    await tool.getByLabel('Ancho del espacio').fill('150');
    await tool.getByRole('button', { name: 'Comprobar' }).click();
    await expect(tool.getByText('No cabe', { exact: true })).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('se oculta la herramienta y queda el plano', async ({ page }) => {
      await page.goto(URL);

      await expect(
        page.getByRole('region', { name: '¿Me cabe?' }),
      ).toBeHidden();
      await expect(
        page.locator('#plano').getByRole('img', { name: /^Plano de/ }),
      ).toBeVisible();
    });
  });
});
