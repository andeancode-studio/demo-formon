import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './settle';

/**
 * The image viewer (D-79, RF-14, RF-15): nothing of it comes with the page,
 * it zooms with buttons, clicks, keys and a double tap, shows the mini-plan
 * only while enlarged and gives the focus back when it closes.
 */

const PIECE = '/catalogo/comedores/comedor-clasico';

async function openFirstPhoto(page: Page) {
  const open = page.getByRole('button', { name: /^Ver en grande:/ }).first();
  await open.click();
  const viewer = page.getByRole('dialog', {
    name: 'Imágenes de Comedor clásico, ampliadas',
  });
  await expect(viewer).toHaveAttribute('data-ready', 'true');
  return { open, viewer };
}

test.describe('visor ampliable (D-79)', () => {
  test('no descarga nada del visor con la página', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (request) => requested.push(request.url()));
    await page.goto(PIECE);
    await page.waitForLoadState('networkidle');

    // The large versions, as the viewer would ask for them.
    const large = await page
      .locator('script[data-viewer]')
      .evaluateAll((scripts) =>
        scripts.flatMap((script) => {
          const data = JSON.parse(script.textContent ?? '{}') as {
            items: { srcset: string }[];
          };
          return data.items.flatMap((item) =>
            item.srcset.split(',').map((part) => part.trim().split(' ')[0]),
          );
        }),
      );
    expect(large.length).toBeGreaterThan(0);
    const paths = requested.map((url) => new URL(url).pathname);
    for (const src of large) expect(paths).not.toContain(src);
    expect(paths.some((path) => /open-viewer|photoswipe/.test(path))).toBe(
      false,
    );
  });

  test('amplía con los botones y muestra el mini-plano solo ampliada', async ({
    page,
  }) => {
    await page.goto(PIECE);
    const { open, viewer } = await openFirstPhoto(page);

    await expect(viewer.locator('.fv-caption-title')).toHaveText(
      /^Comedor clásico, en /,
    );
    await expect(viewer.locator('.fv-caption-note')).toHaveText(
      'Imagen ilustrativa generada con IA',
    );
    await expect(viewer.locator('.fv-counter')).toHaveText('1 de 3');

    const zoomIn = viewer.getByRole('button', { name: 'Ampliar' });
    const zoomOut = viewer.getByRole('button', { name: 'Reducir' });
    const reset = viewer.getByRole('button', { name: 'Tamaño normal' });
    const map = viewer.locator('.fv-map');
    await expect(zoomOut).toHaveAttribute('aria-disabled', 'true');
    await expect(reset).toHaveAttribute('aria-disabled', 'true');
    await expect(map).not.toHaveClass(/is-visible/);

    await zoomIn.click();
    await expect(zoomOut).not.toHaveAttribute('aria-disabled');
    await expect(map).toHaveClass(/is-visible/);
    await expect(viewer.locator('.fv-live')).toHaveText(/^Ampliada al \d+ %$/);

    await reset.click();
    await expect(map).not.toHaveClass(/is-visible/);
    await expect(reset).toHaveAttribute('aria-disabled', 'true');

    // The keyboard: + enlarges, the arrows change the photo, Escape closes.
    await page.keyboard.press('+');
    await expect(map).toHaveClass(/is-visible/);
    await page.keyboard.press('ArrowRight');
    await expect(viewer.locator('.fv-counter')).toHaveText('2 de 3');
    await expect(map).not.toHaveClass(/is-visible/);
    await page.keyboard.press('Escape');
    await expect(viewer).toBeHidden();
    await expect(open).toBeFocused();
  });

  test('no tiene errores de accesibilidad abierto (axe)', async ({ page }) => {
    await page.goto(PIECE);
    await openFirstPhoto(page);
    await settle(page);
    const results = await new AxeBuilder({ page }).include('.pswp').analyze();
    expect(results.violations).toEqual([]);
  });

  test('la tablilla abre la veta de la madera elegida (RF-14)', async ({
    page,
  }) => {
    await page.goto(PIECE);
    const board = page.getByRole('button', {
      name: /^Ver la veta del .+ de cerca$/,
    });
    const name = (await board.getAttribute('aria-label')) ?? '';
    const wood = /^Ver la veta del (.+) de cerca$/.exec(name)?.[1] ?? '';
    await board.click();
    const viewer = page.getByRole('dialog', {
      name: 'La veta de la madera, de cerca',
    });
    await expect(viewer).toHaveAttribute('data-ready', 'true');
    await expect(viewer.locator('.fv-caption-title')).toHaveText(
      `La veta del ${wood}, de cerca`,
    );
    await page.keyboard.press('Escape');
    await expect(viewer).toBeHidden();
    await expect(board).toBeFocused();
  });

  test.describe('en el PC', () => {
    test.skip(({ isMobile }) => isMobile, 'El clic es del mouse');

    test('un clic en la imagen la amplía y otro la reduce', async ({
      page,
    }) => {
      await page.goto(PIECE);
      const { viewer } = await openFirstPhoto(page);
      const image = viewer.locator('.pswp__img:not(.pswp__img--placeholder)');
      const map = viewer.locator('.fv-map');
      await image.first().click();
      await expect(map).toHaveClass(/is-visible/);
      await image.first().click();
      await expect(map).not.toHaveClass(/is-visible/);
    });
  });

  test.describe('en el celular', () => {
    test.skip(({ isMobile }) => !isMobile, 'Atrás es del celular');

    // The double tap and the pinch are PhotoSwipe's gestures: they are
    // checked by hand on a real phone (the emulated touches of Chromium do
    // not reach its tap detection reliably).
    test('amplía con el botón y Atrás cierra', async ({ page }) => {
      await page.goto(PIECE);
      const { viewer } = await openFirstPhoto(page);
      await viewer.getByRole('button', { name: 'Ampliar' }).tap();
      await expect(viewer.locator('.fv-map')).toHaveClass(/is-visible/);

      await page.goBack();
      await expect(viewer).toBeHidden();
      await expect(page).toHaveURL(/comedor-clasico\/?$/);
    });
  });
});
