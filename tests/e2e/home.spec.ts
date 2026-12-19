import { expect, test } from '@playwright/test';

test.describe('inicio', () => {
  test('dice qué es Formón y muestra las categorías en la primera pantalla del celular', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Muebles en madera maciza, hechos en El Retiro.',
    );
    // The first category card starts inside the first screen (D-63).
    const comedores = page.getByRole('link', { name: 'Comedores' }).first();
    const box = await comedores.boundingBox();
    expect(box?.y ?? Infinity).toBeLessThan(844);
  });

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
