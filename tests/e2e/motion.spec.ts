import { expect, test, type Page } from '@playwright/test';

/**
 * The motion system (DISENO.md §6, D-95 to D-101): what moves, and that
 * with prefers-reduced-motion nothing does and nothing is lost.
 */

declare global {
  interface Window {
    pageTransitions: boolean[];
  }
}

/** Records, on every page, whether it arrived with a view transition. */
async function watchTransitions(page: Page) {
  await page.addInitScript(() => {
    window.pageTransitions = [];
    addEventListener('pagereveal', (event) => {
      window.pageTransitions.push(Boolean(event.viewTransition));
    });
  });
}

/** The section links of the header (the row on the phone). */
const sectionLink = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('link', { name });

test.describe('page transitions (D-96)', () => {
  test('a section changes with a view transition', async ({ page }) => {
    await watchTransitions(page);
    await page.goto('/');
    await sectionLink(page, 'El taller').click();
    await expect(page).toHaveURL(/\/taller/);
    expect(await page.evaluate(() => window.pageTransitions)).toEqual([true]);
  });

  test('without motion, pages change as before', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watchTransitions(page);
    await page.goto('/');
    await sectionLink(page, 'El taller').click();
    await expect(page).toHaveURL(/\/taller/);
    expect(await page.evaluate(() => window.pageTransitions)).toEqual([false]);
  });

  test('the header, the banner and WhatsApp stay still', async ({ page }) => {
    await page.goto('/catalogo');
    const names = await page.evaluate(() =>
      [...document.querySelectorAll('[data-vt-still]')].map(
        (element) => getComputedStyle(element).viewTransitionName,
      ),
    );
    expect(names).toEqual(['demo-banner', 'site-header', 'whatsapp']);
  });
});

test.describe('prefetch (D-96)', () => {
  test('hovering a link prefetches its page, without breaking the CSP', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Hovering is how a PC starts the prefetch');
    const blocked: string[] = [];
    page.on('console', (message) => {
      if (/Content.Security.Policy|speculation/i.test(message.text())) {
        blocked.push(message.text());
      }
    });
    await page.goto('/');
    const prefetched = page.waitForRequest(
      (request) =>
        request.url().endsWith('/taller') || request.url().endsWith('/taller/'),
    );
    await sectionLink(page, 'El taller').hover();
    const request = await prefetched;
    expect(await request.headerValue('sec-purpose')).toContain('prefetch');
    expect(blocked).toEqual([]);
  });
});
