import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('página temporal', () => {
  test('carga con su título y encabezado', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Formón — en construcción');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Formón — en construcción',
    );
  });

  test('no tiene errores de accesibilidad (axe)', async ({ page }) => {
    await page.goto('/');

    // No tag filter: every axe rule runs, best practices included.
    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });
});
