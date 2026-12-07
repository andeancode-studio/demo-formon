import { expect, test } from '@playwright/test';

test.describe('página temporal de inicio', () => {
  test('carga con su título y encabezado', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Formón — en construcción');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Formón — en construcción',
    );
  });
});
