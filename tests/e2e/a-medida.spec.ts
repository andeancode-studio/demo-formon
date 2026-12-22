import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './settle';

/** Waits until the island is awake (Astro removes `ssr` once it is). */
async function openQuote(page: Page, url: string) {
  await page.goto(url);
  await expect(page.locator('astro-island')).not.toHaveAttribute('ssr');
}

/** The main button of the step: its PC label, or the phone's "Siguiente". */
const next = (page: Page, label: string) =>
  page
    .getByRole('button', { name: new RegExp(`^(${label}|Siguiente\\s*Paso)`) })
    .click();

const stepTitle = (page: Page) => page.locator('.q-title');

test.describe('A medida (D-68)', () => {
  test('muestra los proyectos y cada botón abre su asistente', async ({
    page,
  }) => {
    await page.goto('/a-medida');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'A medida',
    );
    await expect(
      page.getByText(/también hacemos diseños modernos/),
    ).toBeVisible();

    const projects = page.getByRole('region', { name: '¿Qué quieres hacer?' });
    for (const [name, project] of [
      ['Cotizar mi cocina', 'cocina'],
      ['Cotizar mi clóset', 'closet'],
      ['Cotizar mi puerta', 'puerta'],
      ['Cuéntanos tu proyecto', 'otro'],
    ] as const) {
      await expect(projects.getByRole('link', { name })).toHaveAttribute(
        'href',
        `/cotizar?proyecto=${project}`,
      );
    }
    await expect(
      projects.locator('figcaption').getByText('De ejemplo'),
    ).toHaveCount(3);
  });

  test('tiene el proceso, las maderas y las preguntas', async ({ page }) => {
    await page.goto('/a-medida');

    const process = page.getByRole('region', {
      name: 'Así hacemos tu proyecto',
    });
    await expect(process).toContainText('2–8 semanas');
    // Only the line here: no button, the page closes with its own (D-94).
    await expect(process.getByRole('link')).toHaveCount(0);
    const woods = page.getByRole('region', { name: '¿Qué madera elegir?' });
    await expect(woods.getByRole('heading', { level: 3 })).toHaveCount(4);
    await expect(
      woods.getByRole('link', { name: 'Así compramos la madera' }),
    ).toHaveAttribute('href', '/taller#madera-legal');

    const faq = page.getByRole('region', { name: 'Preguntas frecuentes' });
    await faq.getByText('¿Necesito tener las medidas?').click();
    await expect(faq.getByText(/Mándanos fotos del espacio/)).toBeVisible();
  });

  test('no repite ningún id (las galerías tienen el suyo)', async ({
    page,
  }) => {
    await page.goto('/a-medida');
    const repeated = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      return ids.filter((id, index) => ids.indexOf(id) !== index);
    });
    expect(repeated).toEqual([]);
  });

  test('pasa las reglas de accesibilidad de axe', async ({ page }) => {
    await page.goto('/a-medida');
    await settle(page);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('asistente del proyecto a medida (D-67)', () => {
  test('una cocina en L: medidas con el dibujo, estilo y mensaje', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?proyecto=cocina');
    await expect(stepTitle(page)).toHaveText('Dónde va');

    await page.getByRole('radio', { name: /^En L/ }).check();
    const guide = page.getByRole('img', { name: /^Dibujo de cómo medir/ });
    await expect(guide).toContainText('Pared 2');
    await page.getByLabel('Pared 1', { exact: true }).fill('3,2');
    await page.getByLabel('Pared 2', { exact: true }).fill('240');
    await page.getByLabel('Alto hasta el techo', { exact: true }).fill('2.4');
    await page.getByLabel('Alto hasta el techo', { exact: true }).blur();
    // The figures typed appear on their lines of the drawing.
    await expect(guide).toContainText('3,2 m');
    await expect(guide).toContainText('2,4 m');
    await next(page, 'Continuar con el estilo');

    await expect(stepTitle(page)).toHaveText('Cómo lo imaginas');
    await page.getByRole('radio', { name: /^Moderno/ }).check();
    await page.getByRole('radio', { name: /^Puertas lisas/ }).check();
    await page.getByRole('radio', { name: /^Flor morado/ }).check();
    await next(page, 'Continuar con la fecha');

    await expect(stepTitle(page)).toHaveText('Para cuándo y tus datos');
    await page.getByRole('radio', { name: 'En uno o dos meses' }).check();
    await page.getByRole('radio', { name: 'Medellín' }).check();
    await page.getByLabel('Tu nombre').fill('Marta');
    await next(page, 'Revisar el pedido');

    await expect(stepTitle(page)).toHaveText('Revisar y enviar');
    const note = page.getByRole('article', { name: 'Nota de pedido' });
    await expect(note).toContainText('una cocina');
    await expect(note).toContainText('Forma: en L');
    await expect(note).toContainText('Pared 1: 320 cm (3,2 m)');
    await expect(note).toContainText('Diseño: puertas lisas');
    await expect(note).toContainText('Puedo mandarles fotos del espacio');
    await expect(
      page.getByText('Después de enviarlo, mándanos fotos del espacio'),
    ).toBeVisible();
  });

  test('una medida fuera de rango dice qué escribir', async ({ page }) => {
    await openQuote(page, '/cotizar?proyecto=puerta');
    await page.getByLabel('Ancho del hueco', { exact: true }).fill('20');
    await next(page, 'Continuar con el estilo');

    await expect(page.getByRole('alert')).toContainText(
      'Escribe el ancho del hueco entre 50 y 300 cm',
    );
  });

  test('desde A medida abre en el grupo "A medida", sin elegir', async ({
    page,
  }) => {
    await openQuote(page, '/cotizar?proyecto=a-medida');
    await expect(stepTitle(page)).toHaveText('El mueble');
    await expect(
      page.getByRole('radio', { name: /^Una cocina/ }),
    ).toBeInViewport();
    await expect(
      page.getByRole('radio', { name: /^Una cocina/ }),
    ).not.toBeChecked();
  });

  test('Enter en la última medida no pasa de paso (D-62)', async ({ page }) => {
    await openQuote(page, '/cotizar?proyecto=closet');
    await page.getByLabel('Largo de la pared', { exact: true }).fill('2,8');
    await page.getByLabel('Largo de la pared', { exact: true }).press('Enter');
    await expect(
      page.getByLabel('Alto hasta el techo', { exact: true }),
    ).toBeFocused();
    await page.getByLabel('Alto hasta el techo', { exact: true }).fill('2,4');
    await page
      .getByLabel('Alto hasta el techo', { exact: true })
      .press('Enter');
    await expect(stepTitle(page)).toHaveText('Dónde va');
  });

  test('los pasos del proyecto pasan axe', async ({ page }) => {
    await openQuote(page, '/cotizar?proyecto=cocina');
    await settle(page);
    let results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);

    await next(page, 'Continuar con el estilo');
    await expect(stepTitle(page)).toHaveText('Cómo lo imaginas');
    await settle(page);
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
