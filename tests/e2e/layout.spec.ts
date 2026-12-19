import { expect, test, type Page } from '@playwright/test';

const SECTIONS = ['Catálogo', 'A medida', 'El taller'];

test.describe('encabezado en el PC', () => {
  test.skip(({ isMobile }) => isMobile, 'En el celular, el menú (D-69)');

  test('muestra las tres secciones y "Cotizar" sin abrir ningún menú', async ({
    page,
  }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Principal' });

    for (const name of SECTIONS) {
      await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await expect(
      page
        .getByRole('banner')
        .getByRole('link', { name: 'Cotizar', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('banner').getByRole('button', { name: 'Menú' }),
    ).toBeHidden();
  });

  test('marca la sección actual con aria-current', async ({ page }) => {
    await page.goto('/catalogo');
    const nav = page.getByRole('navigation', { name: 'Principal' });

    await expect(nav.getByRole('link', { name: 'Catálogo' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(
      nav.getByRole('link', { name: 'A medida' }),
    ).not.toHaveAttribute('aria-current');
  });

  test('se recorre con el teclado, empezando por "Saltar al contenido"', async ({
    page,
  }) => {
    await page.goto('/');

    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Saltar al contenido' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();

    const order = ['Formón, inicio', ...SECTIONS, 'Cotizar'];
    for (const name of order) {
      await page.keyboard.press('Tab');
      await expect(
        page.getByRole('banner').getByRole('link', { name, exact: true }),
      ).toBeFocused();
    }
  });

  test('"Saltar al contenido" lleva el foco al contenido principal', async ({
    page,
  }) => {
    await page.goto('/');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    await expect(page.locator('main')).toBeFocused();
  });
});

test.describe('encabezado en el celular (D-69)', () => {
  test.skip(({ isMobile }) => !isMobile, 'Solo celular');

  const menuButton = (page: Page) =>
    page.getByRole('banner').getByRole('button', { name: 'Menú' });

  test('muestra el logo, "Cotizar" y "Menú", y el menú tiene todo', async ({
    page,
  }) => {
    await page.goto('/');
    const banner = page.getByRole('banner');
    await expect(
      banner.getByRole('link', { name: 'Cotizar', exact: true }),
    ).toBeVisible();
    await expect(
      banner.getByRole('navigation', { name: 'Principal' }),
    ).toBeHidden();

    const button = menuButton(page);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    const menu = page.getByRole('dialog', { name: 'Menú' });
    await expect(menu).toBeVisible();
    for (const name of [
      /^Comedores/,
      /^Salas/,
      /^Alcobas/,
      /^Auxiliares/,
      /^A medida/,
      /^El taller/,
      /^Cotizar$/,
      /^Escríbenos por WhatsApp$/,
    ]) {
      await expect(menu.getByRole('link', { name })).toBeVisible();
    }
  });

  test('se cierra con Escape y con "Cerrar", y el foco vuelve a "Menú"', async ({
    page,
  }) => {
    await page.goto('/');
    const button = menuButton(page);
    const menu = page.getByRole('dialog', { name: 'Menú' });

    await button.click();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await button.click();
    await menu.getByRole('button', { name: 'Cerrar' }).click();
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
  });

  test('el foco no sale del menú abierto', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).click();
    const menu = page.getByRole('dialog', { name: 'Menú' });

    for (let i = 0; i < 14; i += 1) {
      await page.keyboard.press('Tab');
      const inside = await menu.evaluate((element) =>
        element.contains(document.activeElement),
      );
      // The browser's own bar may take one Tab; the page behind never does.
      const onPage = await page.evaluate(
        () => document.activeElement !== document.body,
      );
      if (onPage) expect(inside).toBe(true);
    }
  });

  test('marca la página actual en el menú', async ({ page }) => {
    await page.goto('/catalogo/salas');
    await menuButton(page).click();
    const menu = page.getByRole('dialog', { name: 'Menú' });

    await expect(menu.getByRole('link', { name: /^Salas/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(
      menu.getByRole('link', { name: /^Comedores/ }),
    ).not.toHaveAttribute('aria-current');
  });
});

test.describe('pie de página', () => {
  test('dice que el taller es ficticio y enlaza la privacidad', async ({
    page,
  }) => {
    await page.goto('/');
    const footer = page.getByRole('contentinfo');

    await expect(footer).toContainText('Formón es un taller ficticio');
    await footer.getByRole('link', { name: 'Privacidad' }).click();
    await expect(page).toHaveURL(/\/privacidad$/);
  });
});

test.describe('botón de WhatsApp', () => {
  test('abre wa.me con el mensaje genérico codificado (RF-09)', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('link', { name: 'Escribir por WhatsApp' }),
    ).toHaveAttribute(
      'href',
      'https://wa.me/?text=Hola%2C%20vi%20su%20p%C3%A1gina%20y%20quiero%20informaci%C3%B3n',
    );
  });

  test('no tapa el final de la página', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    const fab = await page
      .getByRole('link', { name: 'Escribir por WhatsApp' })
      .boundingBox();
    const privacy = await page
      .getByRole('contentinfo')
      .getByRole('link', { name: 'Privacidad' })
      .boundingBox();
    if (!fab || !privacy) throw new Error('missing elements');

    const overlaps =
      fab.x < privacy.x + privacy.width &&
      privacy.x < fab.x + fab.width &&
      fab.y < privacy.y + privacy.height &&
      privacy.y < fab.y + fab.height;
    expect(overlaps).toBe(false);
  });
});

test.describe('página no encontrada', () => {
  test('responde 404 y ofrece volver al inicio o ir al catálogo', async ({
    page,
  }) => {
    const response = await page.goto('/esta-pagina-no-existe');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Esta página no está en el plano',
    );
    const main = page.getByRole('main');
    await expect(
      main.getByRole('link', { name: 'Volver al inicio' }),
    ).toHaveAttribute('href', '/');
    await expect(
      main.getByRole('link', { name: 'Ver el catálogo' }),
    ).toHaveAttribute('href', '/catalogo');
  });
});

test.describe('solo producción y solo desarrollo', () => {
  test('el build local no carga la analítica de Cloudflare', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.locator('script[src*="cloudflareinsights"]')).toHaveCount(
      0,
    );
  });

  test('el laboratorio de diseño no existe en el build', async ({ page }) => {
    const response = await page.goto('/_lab');

    expect(response?.status()).toBe(404);
  });
});
