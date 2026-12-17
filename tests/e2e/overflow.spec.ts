import { expect, test, type Page } from '@playwright/test';

/**
 * No page may be wider than a 360 px phone, along its whole length. Pages
 * come from the sitemap of the build, so a new page is checked by itself.
 * Also with the text at 130 %, as on a phone with a larger font size: that
 * is how the measure plan went past the edge of the screen.
 */
async function sitemapPaths(page: Page): Promise<string[]> {
  const index = await (await page.request.get('/sitemap-index.xml')).text();
  const maps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1] ?? '').pathname,
  );
  const paths: string[] = [];
  for (const map of maps) {
    const xml = await (await page.request.get(map)).text();
    for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      paths.push(new URL(match[1] ?? '').pathname);
    }
  }
  return paths;
}

/** Scrolls to the end, so the islands that load when seen are awake too. */
async function overflowAlongThePage(page: Page): Promise<number> {
  return page.evaluate(async () => {
    let worst = 0;
    for (let y = 0; y <= document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
      worst = Math.max(
        worst,
        document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
    }
    return worst;
  });
}

test.describe('sin scroll horizontal a 360 px', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  // The viewport is fixed here, so one browser profile is enough.
  test.skip(({ isMobile }) => isMobile, 'Basta con un perfil');

  for (const textSize of ['100%', '130%']) {
    test(`ninguna página del sitemap, con el texto al ${textSize}`, async ({
      page,
    }) => {
      // It walks the whole sitemap: alone it takes ~20 s, more next to the
      // other tests, so 30 s is too tight.
      test.setTimeout(90_000);
      // Set before the first layout, as a phone does: changing it after load
      // leaves Chromium with a stale width until something else reflows.
      await page.addInitScript((size) => {
        document.documentElement.style.fontSize = size;
      }, textSize);
      const paths = await sitemapPaths(page);
      expect(paths.length).toBeGreaterThan(10);
      const wide: string[] = [];
      for (const path of paths) {
        await page.goto(path);
        const overflow = await overflowAlongThePage(page);
        if (overflow > 0) wide.push(`${path} (+${overflow} px)`);
      }
      expect(wide).toEqual([]);
    });
  }
});
