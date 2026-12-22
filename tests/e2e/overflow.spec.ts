import { expect, test, type Page } from '@playwright/test';

/**
 * No page may be wider than a phone, along its whole length. Pages come
 * from the sitemap of the build, so a new page is checked by itself. Also
 * with larger text, as on a phone with a larger font size: that is how the
 * measure plan (130 %) and the header menu (200 %) went past the edge.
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
    // One screen at a time: at 200 % the pages are twice as long.
    for (let y = 0; y <= document.body.scrollHeight; y += innerHeight) {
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

/**
 * The phone's text size, set before the first layout as a phone does:
 * changing it after load leaves Chromium with a stale width until something
 * else reflows. The script may run before <html> exists, so it waits for it.
 */
function setTextSize(size: string): void {
  const apply = () => {
    if (!document.documentElement) return false;
    document.documentElement.style.fontSize = size;
    return true;
  };
  if (apply()) return;
  new MutationObserver((_, observer) => {
    if (apply()) observer.disconnect();
  }).observe(document, { childList: true });
}

// 130 %: a phone with a larger font. 200 %: the largest one, which many
// older people use (WCAG 1.4.4); there the header menu wrapped off the
// screen (D-55).
const CASES = [
  { width: 360, textSize: '100%' },
  { width: 360, textSize: '130%' },
  { width: 390, textSize: '200%' },
] as const;

test.describe('sin scroll horizontal en el celular', () => {
  // The viewport is set here, so one browser profile is enough.
  test.skip(({ isMobile }) => isMobile, 'Basta con un perfil');

  for (const { width, textSize } of CASES) {
    test(`ninguna página del sitemap a ${width} px, con el texto al ${textSize}`, async ({
      page,
    }) => {
      // It walks the whole sitemap: alone it takes 20 s (100 %) to 45 s
      // (200 %), twice as much next to the other tests.
      test.setTimeout(180_000);
      await page.setViewportSize({ width, height: 800 });
      await page.addInitScript(setTextSize, textSize);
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

/**
 * Words broken in the middle of a line (D-84): with `overflow-wrap:
 * anywhere` a button could shrink to one letter and show "Cotizar mi pro /
 * yecto". Each word of three letters or more must sit on one line. Links
 * and e-mail addresses may break: they are longer than a phone.
 */
async function brokenWords(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += innerHeight) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
    // Measured in Archivo: the fallback font is wider.
    await document.fonts.ready;
    const broken = new Set<string>();
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (
        !parent ||
        parent.closest(
          'svg, script, style, .sr-only, dialog:not([open]), [popover]:not(:popover-open)',
        ) ||
        parent.getClientRects().length === 0
      ) {
        continue;
      }
      const text = node.textContent ?? '';
      for (const match of text.matchAll(/[^\s/]{3,}/g)) {
        if (/@|https?:|\.com/.test(match[0])) continue;
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const lines = new Set(
          [...range.getClientRects()]
            .filter((rect) => rect.width > 0)
            .map((rect) => Math.round(rect.top)),
        );
        if (lines.size > 1) broken.add(match[0]);
      }
    }
    return [...broken];
  });
}

test.describe('ninguna palabra partida con la letra al 200 % (D-84)', () => {
  test.skip(({ isMobile }) => isMobile, 'Basta con un perfil');

  const PAGES = [
    '/',
    '/catalogo',
    '/catalogo/comedores',
    '/catalogo/comedores/comedor-clasico',
    '/cotizar',
    '/cotizar?mueble=comedor-clasico',
    '/a-medida',
    '/taller',
  ];

  test('en las páginas principales a 390 px', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(setTextSize, '200%');
    const found: string[] = [];
    for (const path of PAGES) {
      await page.goto(path);
      const words = await brokenWords(page);
      if (words.length > 0) found.push(`${path}: ${words.join(', ')}`);
    }
    expect(found).toEqual([]);
  });
});
