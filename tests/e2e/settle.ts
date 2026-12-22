import type { Page } from '@playwright/test';

/**
 * Waits until what is moving on the page has arrived (B9c): mid-fade, a text
 * is half transparent and axe would measure that contrast, not the real one.
 * Only animations with an end; capped at 2 s so a stuck one cannot hang.
 */
export async function settle(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        document
          .getAnimations()
          .filter(
            (animation) =>
              animation.playState === 'running' &&
              animation.effect?.getComputedTiming().endTime !== Infinity,
          )
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, 2000)),
    ]),
  );
}
