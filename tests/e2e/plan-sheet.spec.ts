import { expect, test, type Page } from '@playwright/test';

/**
 * The plan sheet on a phone (D-55) and the measures in meters (D-56): the
 * drawing stays in sight while its choices go by, the keyboard turns it
 * into a strip, Enter moves to the next measure and never to the next step,
 * and the dimension being written is marked.
 */

/** "Otra medida" of the classic dining table, in step 2 of the quote. */
async function openOtherSize(page: Page) {
  await page.goto('/cotizar?mueble=comedor-clasico&tamano=otra-medida');
  await expect(page.locator('astro-island').first()).not.toHaveAttribute('ssr');
  await expect(page.locator('.q-title')).toHaveText('Madera y tamaño');
}

/** The piece page, with its plan sheet awake (client:visible). */
async function openPiece(page: Page, slug: string) {
  await page.goto(`/catalogo/comedores/${slug}`);
  await page.locator('#plano').scrollIntoViewIfNeeded();
  await expect(page.locator('#plano astro-island')).not.toHaveAttribute('ssr');
}

const length = (page: Page) => page.getByLabel('Largo', { exact: true });
const width = (page: Page) => page.getByLabel('Ancho', { exact: true });
const height = (page: Page) => page.getByLabel('Alto', { exact: true });
// The basic and the full drawing are both there; one is shown.
const drawing = (page: Page) =>
  page.locator('.plan-view-front .plan-svg:visible');

/**
 * The keyboard opens: the visible height drops to `height` (as when the
 * keyboard covers the bottom of the screen). Returns how to close it.
 */
async function openKeyboard(page: Page, height: number) {
  const screen = page.viewportSize();
  if (!screen) throw new Error('no viewport');
  await page.setViewportSize({ width: screen.width, height });
  return () => page.setViewportSize(screen);
}

test.describe('la lámina y las medidas (D-55, D-56)', () => {
  test('anuncia el dibujo nuevo al cambiar el tamaño o la puerta (U8)', async ({
    page,
  }) => {
    await openPiece(page, 'comedor-clasico');
    const sheet = page.locator('#plano');
    await sheet.getByRole('radio', { name: /8 puestos/ }).check();
    const live = sheet.locator('p[aria-live="polite"]');
    await expect(live).toContainText('Dibujo actualizado: 220 × 100 × 76 cm');
    await sheet.getByLabel('Comparar con una puerta').check();
    await expect(live).toContainText('junto a una puerta');
  });

  test('acepta metros y dice cómo los entendió', async ({ page }) => {
    await openOtherSize(page);
    await length(page).fill('2,2');
    await length(page).blur();
    await expect(page.getByText('Entendimos 2,2 m = 220 cm')).toBeVisible();
    // Centimeters need no notice.
    await width(page).fill('100');
    await width(page).blur();
    await expect(page.getByText(/Entendimos .* = 100 cm/)).toHaveCount(0);
  });

  test('revisa la medida al salir del campo, sin abrir el resumen', async ({
    page,
  }) => {
    await openOtherSize(page);
    await length(page).fill('dos');
    await length(page).blur();
    await expect(
      page.getByText(
        'Escribe el largo con números: en metros (2,5) o en centímetros (250).',
      ),
    ).toBeVisible();
    await expect(length(page)).toHaveAttribute('aria-invalid', 'true');
    // The summary of errors only opens with "Siguiente" / "Continuar".
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('Enter pasa a la medida siguiente y en la última solo cierra el teclado', async ({
    page,
  }) => {
    await openOtherSize(page);
    await length(page).fill('220');
    await length(page).press('Enter');
    await expect(width(page)).toBeFocused();
    await width(page).fill('100');
    await width(page).press('Enter');
    await expect(height(page)).toBeFocused();
    await expect(height(page)).toHaveAttribute('enterkeyhint', 'done');
    await height(page).fill('76');
    await height(page).press('Enter');
    await expect(height(page)).not.toBeFocused();
    // Still in the same step: Enter never moves on.
    await expect(page.locator('.q-title')).toHaveText('Madera y tamaño');
    await expect(height(page)).toHaveValue('76');
  });

  test('marca la cota de la medida que se escribe', async ({ page }) => {
    await openOtherSize(page);
    await length(page).fill('220');
    await width(page).fill('100');
    await height(page).fill('76');
    const marked = drawing(page).locator('.plan-dimension-marked');
    await width(page).focus();
    await expect(marked).toHaveCount(1);
    await expect(marked.locator('.plan-dim-mark')).toHaveCount(1);
    await expect(marked).toContainText('100');
    await width(page).blur();
    await expect(marked).toHaveCount(0);
  });
});

test.describe('la lámina en el celular (D-55)', () => {
  test.skip(({ isMobile }) => !isMobile, 'Solo celular');

  test('el dibujo sigue a la vista al elegir un tamaño abajo', async ({
    page,
  }) => {
    await openPiece(page, 'comedor-clasico');
    const option = page.locator('#plano').getByRole('radio', {
      name: /8 puestos/,
    });
    await option.scrollIntoViewIfNeeded();
    await option.check();
    await expect(drawing(page)).toBeInViewport({ ratio: 1 });
    // At most 38 % of the screen.
    const box = await page.locator('.plan-view-front').boundingBox();
    const screen = page.viewportSize();
    if (!box || !screen) throw new Error('missing elements');
    expect(box.height).toBeLessThanOrEqual(screen.height * 0.38 + 1);
  });

  test('con el teclado, el dibujo es una franja y la barra se aparta', async ({
    page,
  }) => {
    await openOtherSize(page);
    const bar = page.locator('.q-nav-bar');
    await length(page).focus();
    const closeKeyboard = await openKeyboard(page, 470);
    await expect(bar).toBeHidden();
    await expect(length(page)).toBeInViewport();
    // A strip of 30 % of the visible height (141 px), 160 px at most.
    await expect
      .poll(
        async () =>
          (await page.locator('.plan-view-front').boundingBox())?.height,
      )
      .toBeLessThanOrEqual(142);
    // Android's back button closes the keyboard and keeps the focus: the
    // bar comes back all the same.
    await closeKeyboard();
    await expect(length(page)).toBeFocused();
    await expect(bar).toBeVisible();
  });

  test('con el teclado se oculta el interruptor, no la puerta dibujada', async ({
    page,
  }) => {
    await openOtherSize(page);
    await length(page).fill('220');
    await width(page).fill('100');
    await height(page).fill('76');
    await page.getByRole('switch', { name: 'Comparar con una puerta' }).check();
    await length(page).focus();
    await openKeyboard(page, 470);
    await expect(page.locator('.plan-door-switch')).toBeHidden();
    await expect(drawing(page).locator('.plan-door')).toBeVisible();
  });

  test('con poca altura visible, el dibujo vuelve a su lugar', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 340 });
    await openOtherSize(page);
    await length(page).focus();
    await expect(page.locator('html')).toHaveAttribute('data-plan-short', '');
    await expect(page.locator('.plan-view-front')).toHaveCSS(
      'position',
      'static',
    );
    await expect(length(page)).toBeInViewport();
  });

  test('en una pantalla baja, el dibujo no va fijo (D-55)', async ({
    page,
  }) => {
    // A phone on its side: 400 px visible, but lower than 30 rem (480 px).
    await page.setViewportSize({ width: 740, height: 400 });
    await openOtherSize(page);
    await expect(page.locator('html')).toHaveAttribute('data-plan-short', '');
    await expect(page.locator('.plan-view-front')).toHaveCSS(
      'position',
      'static',
    );
    // The whole drawing, the door with it.
    await length(page).fill('220');
    await width(page).fill('100');
    await height(page).fill('76');
    await height(page).blur();
    await expect(page.getByLabel('Comparar con una puerta')).toBeVisible();
    await expect(page.locator('.plan-view-front')).toHaveCSS(
      'position',
      'static',
    );
    // Upright again: on top once more.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('html')).not.toHaveAttribute('data-plan-short');
    await expect(page.locator('.plan-view-front')).toHaveCSS(
      'position',
      'sticky',
    );
  });
});

test.describe('la lámina se explica sola (D-59)', () => {
  test('la nota de la escala pasa a las preguntas de la ficha', async ({
    page,
  }) => {
    await openPiece(page, 'comedor-clasico');
    await expect(page.locator('#plano')).not.toContainText('escala real');
    const question = page.getByText('¿El dibujo está a escala?');
    await question.click();
    await expect(
      page.getByText('Lo que ves de frente está a escala.', { exact: false }),
    ).toBeVisible();
  });

  for (const where of ['ficha', 'cotizador'] as const) {
    test(`la puerta va junto al dibujo, con 44 px para el dedo (${where})`, async ({
      page,
    }) => {
      if (where === 'ficha') await openPiece(page, 'comedor-clasico');
      else {
        await page.goto('/cotizar?mueble=comedor-clasico');
        await expect(page.locator('astro-island').first()).not.toHaveAttribute(
          'ssr',
        );
      }
      const door = page.locator('.plan-view-front').getByRole('switch', {
        name: 'Comparar con una puerta',
      });
      await expect(door).toBeVisible();
      // In the middle of the screen, so there is room above the chip.
      await door.evaluate((element) =>
        element.scrollIntoView({ block: 'center' }),
      );
      const chip = await page.locator('.plan-door-switch').boundingBox();
      if (!chip) throw new Error('no door chip');
      // 5 px above the chip still turns it on: the target is 44 px high.
      expect(chip.height).toBeLessThan(44);
      await page.mouse.click(chip.x + chip.width / 2, chip.y - 5);
      await expect(door).toBeChecked();
    });
  }

  test('la ficha elige la madera arriba y la lámina la pinta', async ({
    page,
  }) => {
    await openPiece(page, 'comedor-clasico');
    const sheet = page.locator('#plano');
    await expect(sheet.getByText('Madera', { exact: true })).toHaveCount(0);
    await expect(sheet.getByRole('radio', { name: /Cedro/ })).toHaveCount(0);
    await page
      .getByRole('group', { name: 'Madera' })
      .getByText('Cedro', { exact: true })
      .click();
    await expect(
      drawing(page)
        .locator('.plan-part:not(.plan-reference) .plan-front')
        .first(),
    ).toHaveCSS('fill', /madera-cedro-frente/);
    await expect(sheet.locator('p[aria-live="polite"]')).toContainText(
      'en cedro',
    );
  });

  test('"A la medida de tu espacio" llega a los campos sin abrir el teclado', async ({
    page,
  }) => {
    await page.goto('/catalogo/comedores/comedor-clasico');
    await page
      .getByRole('link', {
        name: 'También lo hacemos a la medida de tu espacio',
      })
      .click();
    await expect(page).toHaveURL(/tamano=otra-medida/);
    await expect(page.locator('astro-island').first()).not.toHaveAttribute(
      'ssr',
    );
    await expect(length(page)).toBeInViewport();
    await expect(length(page)).not.toBeFocused();
  });

  test('sin medidas, un botón lleva al largo y no hay puerta', async ({
    page,
  }) => {
    await openOtherSize(page);
    const sheet = page.locator('.plan-sheet');
    await expect(sheet.getByText('Por escribir')).toBeVisible();
    await expect(sheet.getByLabel('Comparar con una puerta')).toHaveCount(0);
    await sheet.getByRole('button', { name: 'Escribir mis medidas' }).click();
    await expect(length(page)).toBeFocused();

    await length(page).fill('220');
    await width(page).fill('100');
    await height(page).fill('76');
    await expect(
      sheet.getByRole('button', { name: 'Escribir mis medidas' }),
    ).toHaveCount(0);
    await expect(sheet.getByLabel('Comparar con una puerta')).toHaveCount(1);
  });
});

test.describe('la madera se ve en el dibujo (D-60)', () => {
  test('las caras llevan el color de la madera y las cifras un halo', async ({
    page,
  }) => {
    await openPiece(page, 'comedor-clasico');
    // The front of cedro: its reference color over 70 % of the grain, and
    // no white wash on it.
    const front = page.locator('pattern#madera-cedro-frente rect');
    await expect(front).toHaveCount(1);
    await expect(front).toHaveAttribute('fill', '#B3704D');
    await expect(front).toHaveAttribute('opacity', '0.7');
    // Every figure keeps 4.5:1 over the wood with a papel halo.
    const figure = drawing(page).locator('.plan-figure').first();
    await expect(figure).toHaveCSS('paint-order', 'stroke');
    await expect(figure).toHaveCSS('stroke', 'rgb(252, 252, 250)');
  });
});

test.describe('el dibujo acompaña los controles en PC (D-61)', () => {
  test.skip(({ isMobile }) => isMobile, 'Solo escritorio');
  test.use({ viewport: { width: 1366, height: 768 } });

  test('en el cotizador, el dibujo sigue a la vista al bajar a los campos', async ({
    page,
  }) => {
    await openOtherSize(page);
    const sheet = page.locator('.plan-sheet');
    const front = page.locator('.plan-view-front');
    // Down to the last measure and to the way out under the fields: the
    // sheet has gone up past the top of the screen, the drawing has not.
    for (const target of [
      height(page),
      page.getByRole('button', { name: 'Cuéntanos tu proyecto a medida' }),
    ]) {
      await target.scrollIntoViewIfNeeded();
      await expect(front).toBeInViewport({ ratio: 1 });
      expect((await sheet.boundingBox())?.y ?? 0).toBeLessThan(0);
    }
    // The drawing and the fields side by side.
    const drawingBox = await front.boundingBox();
    const fieldBox = await height(page).boundingBox();
    expect(drawingBox && fieldBox && drawingBox.x < fieldBox.x).toBe(true);
  });

  test('en la ficha se ven juntos los dibujos y "Tamaño"', async ({ page }) => {
    // The bed has four sizes, the most of the catalog.
    for (const path of [
      '/catalogo/comedores/comedor-clasico',
      '/catalogo/alcobas/cama-cabecero-listones',
    ]) {
      await page.goto(path);
      // Awake first: the door chip comes with the island.
      await page.locator('#plano').scrollIntoViewIfNeeded();
      await expect(page.locator('#plano astro-island')).not.toHaveAttribute(
        'ssr',
      );
      const sheet = page.locator('#plano .plan-sheet');
      // 8 px above the sheet: the whole sheet fits a 768 px screen.
      await sheet.evaluate((element) =>
        window.scrollBy(0, element.getBoundingClientRect().top - 8),
      );
      await expect(sheet).toBeInViewport({ ratio: 1 });
      await expect(sheet.locator('.plan-view-space svg')).toBeInViewport();
      await expect(sheet.getByRole('group', { name: 'Tamaño' })).toBeInViewport(
        { ratio: 1 },
      );
    }
  });
});
