import { expect, test, type Page } from '@playwright/test';

/**
 * The preview of a shared link (D-80): every kind of page has its own
 * title, description and a 1200 × 630 image with an absolute URL, light
 * enough for WhatsApp (under 300 KB).
 */

const SITE = 'https://demo-formon.andeancode.workers.dev';

const PAGES = [
  { path: '/', name: 'Inicio' },
  { path: '/catalogo', name: 'Catálogo' },
  { path: '/catalogo/comedores', name: 'una categoría' },
  { path: '/catalogo/comedores/comedor-clasico', name: 'una ficha' },
  { path: '/a-medida', name: 'A medida' },
  { path: '/taller', name: 'El taller' },
  { path: '/cotizar', name: 'el cotizador' },
  { path: '/privacidad', name: 'privacidad' },
] as const;

const meta = (page: Page, key: string) =>
  page
    .locator(`meta[property="${key}"], meta[name="${key}"]`)
    .getAttribute('content');

// The tags are the same HTML on every screen: one browser is enough.
test.skip(
  ({ isMobile }) => isMobile,
  'Las etiquetas no cambian con la pantalla',
);

test.describe('vista previa al compartir (D-80)', () => {
  for (const { path, name } of PAGES) {
    test(`${name} tiene título, descripción e imagen de 1200 × 630`, async ({
      page,
      request,
    }) => {
      await page.goto(path);
      const title = await page.title();
      expect(await meta(page, 'og:title')).toBe(title);
      const description = await meta(page, 'description');
      expect(description?.length ?? 0).toBeGreaterThan(40);
      expect(await meta(page, 'og:description')).toBe(description);
      // The canonical URL ends in "/", like the pages Cloudflare serves.
      const expectedUrl = new URL(path === '/' ? path : `${path}/`, SITE);
      expect(await meta(page, 'og:url')).toBe(expectedUrl.href);
      expect(await meta(page, 'twitter:card')).toBe('summary_large_image');
      expect(await meta(page, 'og:image:width')).toBe('1200');
      expect(await meta(page, 'og:image:height')).toBe('630');
      expect(await meta(page, 'og:image:alt')).toBeTruthy();

      const image = (await meta(page, 'og:image')) ?? '';
      expect(image.startsWith(`${SITE}/`)).toBe(true);
      expect(image).toMatch(/\.jpg$/);
      // The image itself, from this build.
      const local = new URL(image).pathname;
      const response = await request.get(local);
      expect(response.status()).toBe(200);
      const body = await response.body();
      expect(body.length).toBeLessThan(300 * 1024);
      const size = await page.evaluate(async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      }, local);
      expect(size).toEqual([1200, 630]);
    });
  }

  test('las páginas no comparten la misma imagen', async ({ page }) => {
    const images = new Set<string | null>();
    for (const path of [
      '/',
      '/catalogo',
      '/catalogo/comedores/comedor-clasico',
      '/a-medida',
      '/taller',
    ]) {
      await page.goto(path);
      images.add(await meta(page, 'og:image'));
    }
    expect(images.size).toBe(5);
  });

  test('la ficha dice el nombre y el precio "desde"', async ({ page }) => {
    await page.goto('/catalogo/comedores/comedor-clasico');
    expect(await meta(page, 'og:title')).toContain('Comedor clásico');
    expect(await meta(page, 'og:description')).toMatch(
      /^Comedor clásico en madera maciza, desde \$\d{1,3}(\.\d{3})+ \(precio de referencia\)\. /,
    );
  });
});

test.describe('fuera de los buscadores (D-86)', () => {
  test('cada página pide no ser indexada', async ({ page }) => {
    for (const { path } of PAGES) {
      await page.goto(path);
      expect(await meta(page, 'robots')).toBe('noindex, nofollow');
    }
  });

  test('robots.txt deja pasar solo a las vistas previas y a quien lee noindex', async ({
    request,
  }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    const text = await response.text();
    expect(text).toContain('User-agent: WhatsApp\nAllow: /');
    expect(text).toContain('User-agent: facebookexternalhit\nAllow: /');
    expect(text).toContain('User-agent: Googlebot\nAllow: /');
    expect(text).toContain('User-agent: *\nDisallow: /');
    expect(text).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
  });
});
