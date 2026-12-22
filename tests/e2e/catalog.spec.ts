import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './settle';

/** The cards on screen (the filter hides the others with CSS). */
const visibleCards = (page: Page) => page.locator('[data-woods]:visible');

/** The price line of a card, found by the name of its piece (D-72). */
const cardPrice = (page: Page, name: string) =>
  page
    .locator('[data-woods]')
    .filter({ has: page.getByRole('link', { name }) })
    .getByText(/^Desde \$/)
    .filter({ visible: true });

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

    await expect(page).toHaveURL('/catalogo/comedores#categorias');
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

  test('al tocar una categoría se ve el resultado sin desplazarse (D-58, D-61)', async ({
    page,
  }) => {
    await page.goto('/catalogo');
    const categories = page.getByRole('navigation', { name: 'Categorías' });
    await categories.getByRole('link', { name: 'Auxiliares' }).click();
    await expect(page).toHaveURL('/catalogo/auxiliares#categorias');

    const current = categories.getByRole('link', { name: 'Auxiliares' });
    const results = page.locator('[data-filter-status]');
    await expect(results).toHaveText('Auxiliares: 4 muebles');
    // The strip opens at the top (on the phone it slides to the chosen
    // category); the results line and the first piece are on the same
    // screen, on the phone and on the desktop.
    await expect(current).toBeInViewport({ ratio: 1 });
    await expect(results).toBeInViewport();
    await expect(visibleCards(page).first()).toBeInViewport();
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
    await expect(page.locator('[data-filter-status]')).toHaveText(
      'Todo el catálogo en cedro: 11 muebles',
    );
    await expect(page).toHaveURL('/catalogo?madera=cedro');
    // The title block of each category counts what it shows.
    await expect(
      page.locator('[data-category="comedores"] [data-group-count]'),
    ).toHaveText('3 muebles');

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
    await expect(page).toHaveURL(
      '/catalogo/auxiliares?madera=cedro#categorias',
    );
    await expect(page.locator('[data-filter-status]')).toHaveText(
      'Auxiliares en cedro: 1 mueble',
    );
    await expect(visibleCards(page)).toHaveCount(1);
    await expect(
      page.getByRole('link', { name: 'Consola de pasillo' }),
    ).toBeVisible();
  });

  test('la tarjeta dice el precio desde, y el de la madera filtrada (D-72)', async ({
    page,
  }) => {
    await page.goto('/catalogo');
    // Without a wood, the lowest price of the piece.
    await expect(cardPrice(page, 'Comedor clásico')).toHaveText(
      'Desde $3.650.000',
    );
    await expect(cardPrice(page, 'Comedor compacto 4 puestos')).toHaveText(
      'Desde $1.850.000',
    );

    await chooseWood(page, 'Cedro');
    await expect(cardPrice(page, 'Comedor clásico')).toHaveText(
      'Desde $3.990.000',
    );
    await chooseWood(page, 'Pino pátula inmunizado');
    await expect(cardPrice(page, 'Nochero de dos cajones')).toHaveText(
      'Desde $590.000',
    );
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('el filtro sigue funcionando con solo CSS', async ({ page }) => {
      await page.goto('/catalogo');
      await chooseWood(page, 'Cedro');

      await expect(visibleCards(page)).toHaveCount(11);
      // The price of the chosen wood, also without JavaScript (D-72).
      await expect(cardPrice(page, 'Poltrona de descanso')).toHaveText(
        'Desde $1.900.000',
      );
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
    // Desktop: under the price. Phone: in the page and in the bar (D-53).
    const links = page.getByRole('link', { name: 'Cotizar este mueble' });
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute(
        'href',
        /^\/cotizar\?mueble=aparador(&|$)/,
      );
    }
  });

  test('las migas de la ficha empiezan en Inicio (D-73)', async ({ page }) => {
    await page.goto('/catalogo/comedores/aparador');
    const crumbs = page.getByRole('navigation', { name: 'Ruta' });
    await expect(crumbs.getByRole('link')).toHaveText([
      'Inicio',
      'Catálogo',
      'Comedores',
    ]);
  });

  test('toda la tarjeta lleva a la ficha y dice los puestos (D-54)', async ({
    page,
  }) => {
    await page.goto('/catalogo/comedores');
    const card = page.locator('[data-woods]', {
      has: page.getByRole('link', { name: /^Comedor clásico/ }),
    });
    await expect(card).toContainText('6 u 8 puestos');
    // The picture, not the name: the link covers the whole card.
    await card.click({ position: { x: 24, y: 24 } });
    await expect(page).toHaveURL('/catalogo/comedores/comedor-clasico');
  });

  test('"Cotizar" del encabezado y del pie lleva el mueble (D-53)', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/catalogo/comedores/comedor-clasico');
    await chooseWood(page, 'Cedro');
    const href = /^\/cotizar\?mueble=comedor-clasico&madera=cedro(&|$)/;
    await expect(
      page
        .getByRole('contentinfo')
        .getByRole('link', { name: 'Cotizar', exact: true }),
    ).toHaveAttribute('href', href);

    const header = page
      .getByRole('banner')
      .getByRole('link', { name: 'Cotizar', exact: true });
    // On the phone the fixed bar already has it.
    if (isMobile) await expect(header).toBeHidden();
    else await expect(header).toHaveAttribute('href', href);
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

test.describe('madera y preguntas de la ficha', () => {
  const URL = '/catalogo/comedores/comedor-clasico';

  test('abre con la madera que se ve en la imagen principal', async ({
    page,
  }) => {
    const woods = page.getByRole('group', { name: 'Madera' });
    await page.goto('/catalogo/comedores/aparador');
    await expect(woods.getByRole('radio', { name: 'Cedro' })).toBeChecked();
    await page.goto(URL);
    await expect(
      woods.getByRole('radio', { name: 'Nogal cafetero' }),
    ).toBeChecked();
  });

  test('el catálogo dice una vez que los precios llevan IVA (D-90)', async ({
    page,
  }) => {
    for (const path of ['/catalogo', '/catalogo/comedores']) {
      await page.goto(path);
      await expect(
        page.getByText('Precios de referencia con IVA incluido.'),
      ).toHaveCount(1);
    }
  });

  test('el precio cambia con la madera y dice que es de referencia (D-72)', async ({
    page,
  }) => {
    await page.goto(URL);
    // The prices share one cell and cross-fade (D-97): innerText leaves out
    // the hidden ones, so this is the figure that shows.
    const price = page.locator('.price-block .price');
    const shows = (text: string) =>
      expect(price).toHaveText(text, { useInnerText: true });
    // It opens with the wood of the cover picture: nogal cafetero.
    await shows('Desde $3.800.000');
    await expect(
      page.getByText(
        'Precio de referencia con IVA incluido. El final depende de la madera, la medida y el acabado.',
      ),
    ).toBeVisible();

    await chooseWood(page, 'Cedro');
    await shows('Desde $3.990.000');
    await chooseWood(page, 'Flor morado (roble)');
    await shows('Desde $3.650.000');
  });

  test('"Así se ve cada acabado" sigue a la madera elegida (D-51)', async ({
    page,
  }) => {
    await page.goto(URL);
    const finishes = page.getByRole('region', {
      name: 'Así se ve cada acabado',
    });
    const board = finishes.locator('.tone-board').first();
    const texture = () =>
      board.evaluate((element) => getComputedStyle(element).backgroundImage);

    await expect(finishes.getByText('nogal cafetero')).toBeVisible();
    await expect(finishes.getByText('Es una simulación.')).toBeVisible();
    const before = await texture();

    await chooseWood(page, 'Cedro');

    await expect(finishes.getByText('cedro', { exact: true })).toBeVisible();
    await expect(finishes.getByText('nogal cafetero')).toBeHidden();
    expect(await texture()).not.toBe(before);
    await settle(page);
    expect(
      (await new AxeBuilder({ page }).include('#acabados').analyze())
        .violations,
    ).toEqual([]);
  });

  test('las preguntas se abren y responden con los datos del mueble', async ({
    page,
  }) => {
    await page.goto(URL);
    const faq = page.getByRole('region', {
      name: 'Preguntas sobre este mueble',
    });
    const question = faq.getByText('¿Cuánto tarda en estar listo?');

    await question.click();

    await expect(faq.getByText(/^De 4 a 6 semanas, desde que/)).toBeVisible();
  });

  test.describe('en un portátil de 1366 × 768', () => {
    test.use({ viewport: { width: 1366, height: 768 } });
    test.skip(({ isMobile }) => isMobile, 'Solo escritorio');

    test('"Cotizar este mueble" se ve sin desplazarse', async ({ page }) => {
      await page.goto(URL);
      await expect(
        page.getByRole('link', { name: 'Cotizar este mueble' }),
      ).toBeInViewport({ ratio: 1 });
    });
  });
});

test.describe('espacio que necesitas (RF-13)', () => {
  const URL = '/catalogo/comedores/comedor-clasico';

  test('dice el espacio total y cambia con el tamaño', async ({ page }) => {
    await openPlan(page, URL);
    const block = page.getByRole('region', { name: 'Espacio que necesitas' });

    await expect(block).toContainText(
      'Para usarlo cómodo necesitas un espacio de 360 × 270 cm',
    );
    await expect(
      block.getByRole('img', { name: /^Vista desde arriba/ }),
    ).toHaveAttribute('aria-label', /360 × 270 cm/);

    // 8 puestos: 220 × 100 cm, with 90 cm all around.
    await page
      .locator('#plano')
      .getByRole('radio', { name: /^8 puestos/ })
      .check();
    await expect(block).toContainText('400 × 280 cm');
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('se ve igual, con el tamaño de entrada', async ({ page }) => {
      await page.goto(URL);
      await expect(
        page.getByRole('region', { name: 'Espacio que necesitas' }),
      ).toContainText('360 × 270 cm');
    });
  });
});
