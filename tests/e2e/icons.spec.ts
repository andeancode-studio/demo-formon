import { expect, test } from '@playwright/test';

/** The icons of the browser tab and of the phone's home screen (D-80). */
test.describe('íconos', () => {
  test('el celular tiene su ícono y el manifiesto', async ({
    page,
    request,
  }) => {
    await page.goto('/');
    for (const selector of [
      'link[rel="icon"][type="image/svg+xml"]',
      'link[rel="apple-touch-icon"]',
      'link[rel="manifest"]',
    ]) {
      const href = await page.locator(selector).getAttribute('href');
      expect((await request.get(href ?? '')).status()).toBe(200);
    }
    const manifest = (await (
      await request.get('/site.webmanifest')
    ).json()) as { icons: { sizes: string }[] };
    expect(manifest.icons.map((icon) => icon.sizes)).toEqual(
      expect.arrayContaining(['192x192', '512x512']),
    );
  });
});
