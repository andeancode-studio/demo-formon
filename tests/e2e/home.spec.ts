import { expect, test } from '@playwright/test';

test.describe('inicio', () => {
  for (const { width, height } of [
    { width: 390, height: 844 },
    { width: 360, height: 780 },
  ]) {
    test(`dice qué es Formón y asoman las categorías a ${width} × ${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Muebles en madera maciza, hechos en El Retiro.',
      );
      // The first row of category cards peeks into the first screen, with
      // the row of sections above it (D-63, D-73): a good part of its photo.
      const comedores = page.getByRole('link', { name: 'Comedores' }).first();
      const box = await comedores.boundingBox();
      expect((box?.y ?? Infinity) + 80).toBeLessThan(height);
    });
  }

  test('cada categoría lleva a su página, abierta en la franja', async ({
    page,
  }) => {
    await page.goto('/');
    const cards = page.getByRole('region', { name: '¿Qué mueble buscas?' });

    await cards.getByRole('link', { name: 'Alcobas' }).click();
    await expect(page).toHaveURL(/\/catalogo\/alcobas#categorias$/);
  });

  test('muestra los destacados con sus puestos y enlace a la ficha', async ({
    page,
  }) => {
    await page.goto('/');
    const featured = page.getByRole('region', { name: 'Muebles destacados' });

    await expect(featured.getByRole('listitem')).toHaveCount(4);
    await expect(featured).toContainText('6 u 8 puestos');
    await featured.getByRole('link', { name: /Comedor clásico/ }).click();
    await expect(page).toHaveURL(/\/catalogo\/comedores\/comedor-clasico$/);
  });

  test('la nota de la portada lleva a la ficha del comedor', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('link', { name: 'Comedor clásico, 6 puestos' }),
    ).toHaveAttribute('href', '/catalogo/comedores/comedor-clasico');
    await expect(
      page.getByText('Imagen ilustrativa generada con IA').first(),
    ).toBeVisible();
  });

  test('marca los trabajos y los testimonios como de ejemplo', async ({
    page,
  }) => {
    await page.goto('/');

    const work = page.getByRole('region', {
      name: 'Lo que no está en el catálogo, lo hacemos a medida',
    });
    await expect(
      work.locator('figcaption').getByText('De ejemplo'),
    ).toHaveCount(3);
    const quotes = page.getByRole('region', {
      name: 'Lo que dicen nuestros clientes',
    });
    await expect(quotes.getByText('De ejemplo')).toHaveCount(2);
  });

  test('en el PC, la portada tiene "Cotizar mi mueble" y "Ver catálogo"', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/');
    const hero = page.getByRole('region', {
      name: 'Muebles en madera maciza, hechos en El Retiro.',
    });

    await expect(
      hero.getByRole('link', { name: 'Cotizar mi mueble' }),
    ).toBeVisible();
    await expect(
      hero.getByRole('link', { name: 'Ver catálogo' }),
    ).toBeVisible();
  });
});
