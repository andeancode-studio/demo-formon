import { createHash } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

/**
 * The Content-Security-Policy (D-85): no page breaks it, also with the menu,
 * the panel, the viewer and the quote form's dialog open. A new inline
 * script or style without its hash, or a request to another domain, fails
 * here before it fails silently in production.
 */

declare global {
  interface Window {
    cspViolations: string[];
  }
}

/** Records every violation (the event) and every CSP error (the console). */
async function watchCsp(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (/Content.Security.Policy/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  await page.addInitScript(() => {
    window.cspViolations = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      window.cspViolations.push(
        `${event.effectiveDirective}: ${event.blockedURI || 'inline'}`,
      );
    });
  });
  return errors;
}

async function expectNoViolations(page: Page, errors: string[]) {
  const violations = await page.evaluate(() => window.cspViolations);
  expect([...violations, ...errors]).toEqual([]);
}

const isPhone = () => test.info().project.name === 'celular';

test.describe('CSP sin violaciones (D-85)', () => {
  test('cada página trae su CSP en una <meta>', async ({ page }) => {
    await page.goto('/');
    const csp = await page
      .locator('meta[http-equiv="content-security-policy"]')
      .getAttribute('content');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("form-action 'none'");
    expect(csp).not.toContain('blob:');
  });

  // Astro puts the <meta> at the end of <head>, and a <meta> CSP only rules
  // what comes after it: the banner script and the @font-face before it run
  // anyway. So the hashes are checked in the HTML too, whatever the order.
  test('cada script y estilo en línea tiene su hash en la CSP', async ({
    request,
  }) => {
    test.skip(isPhone(), 'The HTML is the same on the phone.');
    for (const path of [
      '/',
      '/catalogo',
      '/catalogo/comedores/comedor-clasico',
      '/cotizar',
      '/a-medida',
      '/taller',
    ]) {
      const html = await (await request.get(path)).text();
      const csp =
        /<meta http-equiv="content-security-policy" content="([^"]*)"/.exec(
          html,
        )?.[1] ?? '';
      const allowed = (directive: string) =>
        new RegExp(`${directive} ([^;]*)`).exec(csp)?.[1] ?? '';
      const hash = (body: string) =>
        `'sha256-${createHash('sha256').update(body).digest('base64')}'`;
      const missing: string[] = [];
      for (const [, body = ''] of html.matchAll(
        /<style[^>]*>([\s\S]*?)<\/style>/g,
      )) {
        if (!allowed('style-src-elem').includes(hash(body))) {
          missing.push(`${path} <style>${body.slice(0, 40)}`);
        }
      }
      for (const [, attributes = '', body = ''] of html.matchAll(
        /<script([^>]*)>([\s\S]*?)<\/script>/g,
      )) {
        // External files come from 'self'; JSON is data, not code.
        if (/\bsrc=|application\/(ld\+)?json/.test(attributes)) continue;
        if (!allowed('script-src').includes(hash(body))) {
          missing.push(`${path} <script>${body.slice(0, 40)}`);
        }
      }
      expect(missing).toEqual([]);
    }
  });

  for (const path of [
    '/catalogo',
    '/catalogo/comedores',
    '/taller',
    '/privacidad',
    '/creditos',
    '/no-existe',
  ]) {
    test(`${path} carga sin violaciones`, async ({ page }) => {
      const errors = await watchCsp(page);
      await page.goto(path);
      await page.waitForLoadState('load');
      await expectNoViolations(page, errors);
    });
  }

  test('Inicio con el panel y el menú abiertos', async ({ page }) => {
    const errors = await watchCsp(page);
    await page.goto('/');
    await page
      .getByRole('region', { name: 'Aviso de sitio de demostración' })
      .getByRole('button', { name: 'Qué tiene este sitio' })
      .click();
    const panel = page.getByRole('dialog', { name: 'Qué tiene este sitio' });
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    if (isPhone()) {
      await page
        .getByRole('banner')
        .getByRole('button', { name: 'Menú' })
        .click();
      await expect(page.getByRole('dialog', { name: 'Menú' })).toBeVisible();
    }
    await expectNoViolations(page, errors);
  });

  test('la ficha con el visor abierto', async ({ page }) => {
    const errors = await watchCsp(page);
    await page.goto('/catalogo/comedores/comedor-clasico');
    await page
      .getByRole('button', { name: /^Ver en grande:/ })
      .first()
      .click();
    const viewer = page.getByRole('dialog', {
      name: 'Imágenes de Comedor clásico, ampliadas',
    });
    // PhotoSwipe, its CSS and the big image arrive only now (D-79).
    await expect(viewer).toHaveAttribute('data-ready', 'true');
    await viewer.getByRole('button', { name: 'Ampliar' }).click();
    await expectNoViolations(page, errors);
  });

  test('A medida con la galería ampliada', async ({ page }) => {
    const errors = await watchCsp(page);
    await page.goto('/a-medida');
    await page
      .getByRole('button', { name: /^Ver en grande:/ })
      .first()
      .click();
    await expect(page.locator('[data-ready="true"]').first()).toBeVisible();
    await expectNoViolations(page, errors);
  });

  test('el cotizador hasta el diálogo de WhatsApp', async ({ page }) => {
    const errors = await watchCsp(page);
    await page.goto('/cotizar?mueble=comedor-clasico&madera=cedro');
    await expect(page.locator('astro-island')).not.toHaveAttribute('ssr');
    const next = (label: string) =>
      page
        .getByRole('button', {
          name: new RegExp(`^(${label}|Siguiente\\s*Paso)`),
        })
        .click();
    await next('Continuar con el acabado');
    await next('Continuar con la entrega');
    await page.getByRole('radio', { name: 'Llanogrande' }).check();
    await page.getByLabel('Tu nombre').fill('Laura');
    await next('Revisar el pedido');
    await page
      .getByRole('button', { name: 'Enviar pedido por WhatsApp' })
      .click();
    const dialog = page.getByRole('dialog', {
      name: 'Así le llega el pedido al taller',
    });
    await expect(dialog).toBeVisible();
    // form-action 'none' does not touch it: WhatsApp opens from a link.
    await expect(
      dialog.getByRole('link', { name: 'Abrir WhatsApp' }),
    ).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
    await expectNoViolations(page, errors);
  });
});
