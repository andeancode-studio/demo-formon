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

    await expect(gallery.getByRole('img')).toHaveCount(6);
    await expect(
      gallery.locator('figcaption').getByText('De ejemplo'),
    ).toHaveCount(6);
  });

  test('amplía un trabajo y lo cierra con Escape y con Atrás (D-70)', async ({
    page,
  }) => {
    await page.goto('/taller');
    const gallery = page.getByRole('region', { name: 'Trabajos del taller' });
    const open = gallery.getByRole('button', {
      name: 'Ver en grande: Aparador moderno',
    });
    await open.scrollIntoViewIfNeeded();
    await open.click();

    const dialog = page.getByRole('dialog', { name: 'Aparador moderno' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('2 de 6');
    await expect(dialog.getByRole('img')).toHaveAttribute(
      'alt',
      /^Aparador largo de madera/,
    );
    await page.keyboard.press('ArrowRight');
    await expect(
      page.getByRole('dialog', { name: 'Escalera flotante' }),
    ).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(open).toBeFocused();

    // The phone's back button closes it and stays on the page.
    await open.click();
    await expect(dialog).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/\/taller\/?$/);
  });

  test('el pin abre el horario y Cómo llegar; la escala cambia (D-71)', async ({
    page,
  }) => {
    await page.goto('/taller');
    const visit = page.getByRole('region', { name: 'Visítanos' });
    const pin = visit.getByRole('button', { name: /ver el horario/ });

    await pin.click();
    await expect(pin).toHaveAttribute('aria-expanded', 'true');
    await expect(visit.getByText('Lunes a viernes')).toHaveCount(2);
    await page.keyboard.press('Escape');
    await expect(pin).toHaveAttribute('aria-expanded', 'false');
    await expect(pin).toBeFocused();

    const scale = visit.locator('[data-scale-text]');
    await expect(scale).toHaveText('100 m');
    await visit.getByRole('button', { name: 'Acercar' }).click();
    await expect(scale).toHaveText('50 m');
    await expect(visit.getByRole('button', { name: 'Acercar' })).toBeDisabled();
    await visit.getByRole('button', { name: 'Alejar' }).click();
    await visit.getByRole('button', { name: 'Alejar' }).click();
    await expect(scale).toHaveText('200 m');

    const church = visit.getByRole('button', {
      name: 'Iglesia Nuestra Señora del Rosario',
    });
    await church.click();
    await expect(church).toHaveAttribute('aria-expanded', 'true');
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
