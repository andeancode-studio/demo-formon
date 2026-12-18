import { expect, test } from '@playwright/test';

test.describe('el taller', () => {
  test('cuenta la historia y la madera legal', async ({ page }) => {
    await page.goto('/taller');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'El taller',
    );
    await expect(page.getByText(/empezó en 1988/)).toBeVisible();
    await expect(page.getByText(/especie protegida/)).toBeVisible();
  });

  test('marca los trabajos como de ejemplo', async ({ page }) => {
    await page.goto('/taller');
    const gallery = page.getByRole('region', { name: 'Trabajos del taller' });

    await expect(gallery.getByRole('img')).toHaveCount(5);
    await expect(gallery.getByText('De ejemplo')).toHaveCount(5);
  });

  test('muestra el mapa con su crédito y los enlaces para llegar', async ({
    page,
  }) => {
    await page.goto('/taller');
    const visit = page.getByRole('region', { name: 'Visítanos' });

    await expect(
      visit.getByRole('img', { name: /Mapa del centro de El Retiro/ }),
    ).toBeVisible();
    await expect(
      visit.getByRole('link', { name: 'colaboradores de OpenStreetMap' }),
    ).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright');
    await expect(
      visit.getByRole('link', { name: 'Cómo llegar' }),
    ).toHaveAttribute('href', /google\.com\/maps\/dir\/.*6\.05735,-75\.50265/);
    await expect(
      visit.getByRole('link', { name: 'Abrir en Waze' }),
    ).toBeVisible();
    await expect(visit).toContainText('El taller es ficticio');
  });

  test('"Cómo llegar al taller" de Inicio abre en Visítanos', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Cómo llegar al taller' }).click();

    await expect(page).toHaveURL(/\/taller#visitanos$/);
  });
});
