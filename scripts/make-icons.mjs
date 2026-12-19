/**
 * Draws the phone icons of the manifest from public/favicon.svg (D-80), so
 * they never drift from the favicon. Run once, after changing the favicon:
 *
 *   node scripts/make-icons.mjs
 *
 * It uses the Chromium of Playwright (already a dev dependency): no image
 * library is needed. The PNG files it writes are committed.
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const PUBLIC = new URL('../public/', import.meta.url);
const svg = await readFile(new URL('favicon.svg', PUBLIC), 'utf8');
// The drawing without its rounded square: the maskable icon gets a full
// square and keeps the letter inside the safe zone (the inner 80 %).
const inner = svg
  .replace(/^[\s\S]*?<svg[^>]*>/, '')
  .replace(/<\/svg>\s*$/, '')
  .replace(/<rect[^>]*\/>/, '');
const background = /<rect[^>]*fill="([^"]+)"/.exec(svg)?.[1] ?? '#24272b';
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${background}"/><g transform="translate(3.2 3.2) scale(0.8)">${inner}</g></svg>`;

const ICONS = [
  { file: 'icon-192.png', size: 192, source: svg },
  { file: 'icon-512.png', size: 512, source: svg },
  { file: 'icon-maskable-512.png', size: 512, source: maskable },
  { file: 'apple-touch-icon.png', size: 180, source: maskable },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const { file, size, source } of ICONS) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${source}`,
  );
  await page.locator('svg').screenshot({
    path: fileURLToPath(new URL(file, PUBLIC)),
    omitBackground: true,
  });
  console.log(`public/${file} (${size} × ${size})`);
}
await browser.close();
