import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { settle } from './settle';
import { SESSION_STORAGE_KEYS } from '../../src/agency/privacy';
import { agencyCtaHref } from '../../src/agency/texts';

/** AndeanCode's pieces in Formón (B7, D-76, D-77). */

const banner = (page: Page) =>
  page.getByRole('region', { name: 'Aviso de sitio de demostración' });
const closeBanner = (page: Page) =>
  page.getByRole('button', { name: 'Cerrar aviso de demostración' });
const panelButton = (page: Page) =>
  banner(page).getByRole('button', { name: 'Qué tiene este sitio' });
const panel = (page: Page) =>
  page.getByRole('dialog', { name: 'Qué tiene este sitio' });

/** Waits until the element finished fading in or out. */
const settled = (locator: Locator) =>
  locator.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  );

/** The page's Cumulative Layout Shift so far (Chromium). */
const layoutShift = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const shifts = list.getEntries() as (PerformanceEntry & {
            value: number;
          })[];
          resolve(shifts.reduce((sum, shift) => sum + shift.value, 0));
        }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => resolve(0), 500);
      }),
  );

test.describe('franja de demostración', () => {
  test('la X la cierra y no vuelve durante la visita', async ({ page }) => {
    await page.goto('/');
    await expect(banner(page)).toBeVisible();

    await closeBanner(page).click();
    await expect(banner(page)).toBeHidden();
    // The focus does not get lost with the banner: it goes to the header.
    await expect(page.locator('header a:focus')).toHaveCount(1);

    // Another page of the visit: hidden before paint, nothing moves.
    await page.goto('/catalogo');
    await expect(page.locator('html')).toHaveAttribute(
      'data-agency-banner-closed',
      '',
    );
    await expect(banner(page)).toBeHidden();
    expect(await layoutShift(page)).toBe(0);
  });

  test('vuelve en una pestaña nueva', async ({ page, context }) => {
    await page.goto('/');
    await closeBanner(page).click();
    await expect(banner(page)).toBeHidden();

    const other = await context.newPage();
    await other.goto('/');
    await expect(banner(other)).toBeVisible();
  });

  test('"Conversemos" lleva al correo de AndeanCode', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'En el celular la franja lleva el texto corto');
    await page.goto('/');
    await expect(
      banner(page).getByRole('link', { name: 'Conversemos' }),
    ).toHaveAttribute('href', agencyCtaHref());
  });
});

test.describe('almacenamiento', () => {
  test('el navegador guarda solo lo que dice el aviso de privacidad', async ({
    page,
  }) => {
    await page.goto('/');
    await closeBanner(page).click();

    // Part of a quote, so the draft is saved too.
    await page.goto('/cotizar');
    await expect(page.locator('astro-island')).not.toHaveAttribute('ssr');
    await page.getByRole('radio', { name: 'Comedor clásico' }).check();

    await expect
      .poll(() => page.evaluate(() => Object.keys(sessionStorage).sort()))
      .toEqual([...SESSION_STORAGE_KEYS].sort());
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
    expect(await page.evaluate(() => document.cookie)).toBe('');
    expect(await page.context().cookies()).toEqual([]);
  });
});

test.describe('panel «Qué tiene este sitio»', () => {
  test('se abre, recibe el foco y se cierra con Escape', async ({ page }) => {
    await page.goto('/');
    const button = panelButton(page);
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await button.click();
    await expect(panel(page)).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(
      panel(page).getByRole('button', { name: 'Cerrar' }),
    ).toBeFocused();
    await expect(panel(page).getByRole('listitem')).toHaveCount(8);

    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('se abre con el teclado y lo cierra la X', async ({ page }) => {
    await page.goto('/');
    await panelButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeVisible();

    await page.keyboard.press('Enter'); // on "Cerrar", which has the focus
    await expect(panel(page)).toBeHidden();
    await expect(panelButton(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('un punto con enlace lleva a la función y cierra el panel', async ({
    page,
  }) => {
    await page.goto('/');
    await panelButton(page).click();
    await panel(page)
      .getByRole('link', { name: 'Cada mueble con el plano de sus medidas' })
      .click();

    await expect(page).toHaveURL('/catalogo/comedores/comedor-clasico#plano');
    await expect(panel(page)).toBeHidden();
  });

  test('dice lo que se puede comprobar de la accesibilidad (D-89)', async ({
    page,
  }) => {
    await page.goto('/');
    await panelButton(page).click();
    await expect(panel(page)).toContainText(
      'Se usa con teclado y con lector de pantalla',
    );
    await expect(panel(page)).not.toContainText('Accesible para todas');
  });

  test('muestra la velocidad medida con su herramienta y fecha (D-92)', async ({
    page,
  }) => {
    await page.goto('/');
    await panelButton(page).click();
    await expect(panel(page)).toContainText(
      'Lo principal aparece en 1,4 segundos en su celular',
    );
    await expect(panel(page)).toContainText(
      'Mediana de PageSpeed Insights (Google)',
    );
    await expect(panel(page)).toContainText(
      'Medido el 21 de diciembre de 2026.',
    );
    await expect(panel(page)).not.toContainText('Carga rápida');
  });

  test('ofrece hablar con AndeanCode y el aviso de privacidad', async ({
    page,
  }) => {
    await page.goto('/');
    await panelButton(page).click();
    await expect(
      panel(page).getByRole('link', {
        name: 'Hablemos de su sitio con AndeanCode',
      }),
    ).toHaveAttribute('href', agencyCtaHref());
    await expect(
      panel(page).getByRole('link', { name: 'Aviso de privacidad' }),
    ).toHaveAttribute('href', '/privacidad');
  });

  test('abierto no tiene errores de accesibilidad (axe)', async ({ page }) => {
    await page.goto('/');
    await panelButton(page).click();
    await expect(panel(page)).toBeVisible();
    await settled(panel(page));

    await settle(page);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('crédito del pie', () => {
  test('dice que el negocio es ficticio y enlaza a AndeanCode', async ({
    page,
  }) => {
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    await expect(footer).toContainText(
      'Negocio ficticio con fines de demostración.',
    );
    const credit = footer.getByRole('complementary', {
      name: 'Crédito de la agencia',
    });
    // The same line as Musgo, without the tagline (D-89).
    await expect(credit).toHaveText(
      'Sitio de demostración elaborado por AndeanCode. Conversemos',
    );
    await expect(
      credit.getByRole('link', { name: 'Conversemos' }),
    ).toHaveAttribute('href', agencyCtaHref());
  });
});

test.describe('aviso de privacidad', () => {
  test('dice qué guarda el navegador y no habla de rastreo', async ({
    page,
  }) => {
    await page.goto('/privacidad');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Aviso de privacidad' }),
    ).toBeVisible();
    const storage = page.locator('[data-privacy-storage]');
    await expect(storage).toContainText('para dos datos');
    await expect(storage).toContainText('si usted cerró el aviso');
    await expect(storage).toContainText('el borrador del cotizador');
    // No tracking in v1.0 (D-77): those sections are not there.
    await expect(page.locator('main')).not.toContainText('?r=');
    await expect(
      page.getByRole('heading', {
        name: /Enlaces personalizados|Qué se registra/,
      }),
    ).toHaveCount(0);
    // What the quote form asks and what is not collected, apart (D-88).
    await expect(
      page.getByRole('heading', { level: 2, name: 'Lo que pide el cotizador' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Qué no se recoge' }),
    ).toBeVisible();
    // The analytics is not loaded with GPC or "Do Not Track" (D-87).
    await expect(
      page.getByRole('region', { name: 'Analítica de Cloudflare' }),
    ).toContainText('Global Privacy Control o «Do Not Track»');
  });
});
