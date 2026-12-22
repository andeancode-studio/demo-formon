import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { settle } from './settle';

// Every page that exists in this block, plus one that does not (the 404).
const PAGES = [
  '/',
  '/privacidad',
  '/creditos',
  '/taller',
  '/catalogo',
  '/catalogo/comedores',
  '/catalogo/comedores/comedor-clasico',
  '/cotizar',
  '/no-existe',
];

for (const path of PAGES) {
  test(`${path} no tiene errores de accesibilidad (axe)`, async ({ page }) => {
    await page.goto(path);

    // No tag filter: every axe rule runs, best practices included.
    await settle(page);
    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });
}
