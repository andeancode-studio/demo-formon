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
    await expect
      .poll(() => page.evaluate(() => window.pageTransitions))
      .toEqual([true]);
  });

  test('without motion, pages change as before', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watchTransitions(page);
    await page.goto('/');
    await sectionLink(page, 'El taller').click();
    await expect(page).toHaveURL(/\/taller/);
    await expect
      .poll(() => page.evaluate(() => window.pageTransitions))
      .toEqual([false]);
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

test.describe('the photo that travels (D-96)', () => {
  test('the tapped card becomes the main photo of the piece', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      addEventListener('pagereveal', (event) => {
        event.viewTransition?.ready.then(() => {
          const photo = document.querySelector('[data-vt-main-photo]');
          document.documentElement.dataset.landed = photo
            ? getComputedStyle(photo).viewTransitionName
            : 'none';
        });
      });
    });
    await page.goto('/catalogo/comedores');
    await page
      .locator('[data-vt-card="/catalogo/comedores/comedor-clasico"]')
      .click();
    await expect(page).toHaveURL(/comedor-clasico/);
    await expect(page.locator('html')).toHaveAttribute(
      'data-landed',
      'foto-mueble',
    );
    // Only during the transition: then the photo is a photo again.
    await expect(page.locator('[data-vt-main-photo]')).toHaveCSS(
      'view-transition-name',
      'none',
    );
  });
});

test.describe('the mark that travels (D-96)', () => {
  test('the section mark slides and stretches to the new one', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      addEventListener('pagereveal', (event) => {
        event.viewTransition?.ready.then(() =>
          setTimeout(() => {
            const stretch = document
              .getAnimations()
              .find((animation) =>
                (
                  animation.effect as KeyframeEffect | null
                )?.pseudoElement?.includes('image-pair(nav-mark)'),
              );
            document.documentElement.dataset.stretch = String(
              stretch?.effect?.getComputedTiming().duration ?? 'none',
            );
          }),
        );
      });
    });
    await page.goto('/taller');
    await expect(page.locator('[data-vt-mark="nav-mark"]')).toHaveCSS(
      'view-transition-name',
      'nav-mark',
    );
    await sectionLink(page, 'A medida').click();
    await expect(page).toHaveURL(/a-medida/);
    // The slow duration of the tokens (DISENO.md §6.1).
    await expect(page.locator('html')).toHaveAttribute('data-stretch', '320');
  });
});

test.describe('the catalog cards (D-97)', () => {
  const card = (page: Page) =>
    page.locator('.card', {
      has: page.locator('[data-vt-card="/catalogo/comedores/comedor-clasico"]'),
    });

  test('with the mouse, the photo comes closer and the dimension is drawn', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'A finger gets the press answer instead');
    await page.goto('/catalogo/comedores');
    await card(page).scrollIntoViewIfNeeded();
    const before = await card(page).boundingBox();
    await card(page).hover();
    await expect(card(page).locator('.photo')).toHaveCSS(
      'transform',
      'matrix(1.04, 0, 0, 1.04, 0, 0)',
    );
    await expect
      .poll(() =>
        card(page)
          .locator('.cota')
          .evaluate((cota) => getComputedStyle(cota, '::before').transform),
      )
      .toBe('none');
    // Nothing around it moves.
    expect(await card(page).boundingBox()).toEqual(before);
  });

  test('the keyboard focus gets the same answer', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'The keyboard is a PC thing here');
    await page.goto('/catalogo/comedores');
    await card(page).locator('a').focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(card(page).locator('.photo')).toHaveCSS(
      'transform',
      'matrix(1.04, 0, 0, 1.04, 0, 0)',
    );
  });

  test('without motion, the photo stays still', async ({ page, isMobile }) => {
    test.skip(isMobile, 'A finger gets the press answer instead');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/catalogo/comedores');
    await card(page).hover();
    await expect(card(page).locator('.photo')).toHaveCSS('transform', 'none');
  });
});

test.describe('the plan that adjusts (D-98)', () => {
  /** The piece page, with its plan sheet awake (client:visible). */
  async function openPlan(page: Page) {
    await page.goto('/catalogo/comedores/comedor-clasico');
    await page.locator('#plano').scrollIntoViewIfNeeded();
    await expect(page.locator('#plano astro-island')).not.toHaveAttribute(
      'ssr',
    );
  }

  /** The x2 of the width dimension line of the visible drawing, per frame. */
  async function recordWidthLine(page: Page) {
    await page.evaluate(() => {
      const frames: number[] = [];
      (window as unknown as { frames2: number[] }).frames2 = frames;
      const read = () => {
        // The basic and the full drawing are both there; one is shown.
        const line = [
          ...document.querySelectorAll<SVGLineElement>(
            '.plan-view-front .plan-svg .plan-dimension .plan-dim-line',
          ),
        ].find(
          (candidate) =>
            (candidate.closest('svg')?.getBoundingClientRect().width ?? 0) > 0,
        );
        if (line) frames.push(line.x2.baseVal.value);
        if (frames.length < 60) requestAnimationFrame(read);
      };
      requestAnimationFrame(read);
    });
  }

  test('the drawing grows to the new size, and says only the final one', async ({
    page,
  }) => {
    await openPlan(page);
    const sheet = page.locator('#plano');
    await recordWidthLine(page);
    await sheet.getByRole('radio', { name: /8 puestos/ }).check();
    // The description is the final measure at once, never a frame between.
    await expect(
      page.locator('.plan-view-front .plan-svg:visible'),
    ).toHaveAttribute('aria-label', /220 cm de largo/);
    await expect
      .poll(() =>
        page.evaluate(
          () => (window as unknown as { frames2: number[] }).frames2.length,
        ),
      )
      .toBe(60);
    const frames = await page.evaluate(
      () => (window as unknown as { frames2: number[] }).frames2,
    );
    const first = frames[0] ?? 0;
    const last = frames.at(-1) ?? 0;
    expect(last).toBeGreaterThan(first);
    // Frames in between: it adjusts, it does not jump.
    const between = new Set(
      frames.filter((x) => x > first + 0.5 && x < last - 0.5).map(Math.round),
    );
    expect(between.size).toBeGreaterThan(3);
    // No mark of change: the motion is the signal.
    await expect(sheet.locator('.plan-changed')).toHaveCount(0);
  });

  test('without motion it changes at once and marks it for a second', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openPlan(page);
    const sheet = page.locator('#plano');
    await sheet.getByRole('radio', { name: /8 puestos/ }).check();
    await expect(sheet.locator('.plan-changed').first()).toBeVisible();
    await expect(sheet.locator('.plan-changed').first()).toHaveCSS(
      'background-color',
      'rgb(236, 227, 212)',
    );
    await expect(sheet.locator('.plan-changed')).toHaveCount(0, {
      timeout: 2000,
    });
  });
});

test.describe('the price that changes with the wood (D-97)', () => {
  const URL = '/catalogo/comedores/comedor-clasico';
  const chooseWood = (page: Page, name: string) =>
    page
      .getByRole('group', { name: 'Madera' })
      .getByText(name, { exact: true })
      .click();
  /** What shows of each price, read in one frame. */
  const prices = (page: Page) =>
    page.locator('[data-price]').evaluateAll((spans) =>
      spans.map((span) => {
        const style = getComputedStyle(span);
        return `${span.getAttribute('data-price')}:${style.visibility}`;
      }),
    );

  test('the figure fades in its place and nothing around it moves', async ({
    page,
  }) => {
    await page.goto(URL);
    const price = page.locator('.price-block .price');
    const note = page.getByText(/^Precio de referencia con IVA incluido/);
    // Size of the price and where the note sits under it (the click on the
    // wood may scroll the page, so nothing absolute).
    const layout = async () => {
      const a = await price.boundingBox();
      const b = await note.boundingBox();
      return a && b ? [a.width, a.height, b.x - a.x, b.y - a.y, b.width] : null;
    };
    const before = await layout();
    expect(before).not.toBeNull();

    await chooseWood(page, 'Cedro');
    await expect(price).toHaveText('Desde $3.990.000', { useInnerText: true });
    await expect(page.locator('[data-price="cedro"]')).toHaveCSS(
      'opacity',
      '1',
    );
    expect(await layout()).toEqual(before);
    await expect(page.locator('[data-board]:visible')).toHaveCount(1);
  });

  test('without motion the figure changes at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(URL);
    await chooseWood(page, 'Cedro');
    // No gap and no overlap: right after the click, only the new one shows.
    const visible = (await prices(page)).filter((p) => p.endsWith(':visible'));
    expect(visible).toEqual(['cedro:visible']);
  });
});

/**
 * Playwright has no option for prefers-reduced-transparency yet; Chromium's
 * DevTools protocol does. It is set both ways: Chromium follows the
 * system's (Windows' "transparency effects" off says reduce; Linux, as in
 * the CI, says no-preference). One call sets every feature it needs, since
 * each call replaces the ones before.
 */
async function emulate(page: Page, features: Record<string, string>) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', {
    features: Object.entries(features).map(([name, value]) => ({
      name,
      value,
    })),
  });
}

test.describe('what opens from its button (D-99)', () => {
  /** The transitions running on an element and its backdrop, by property. */
  const running = (page: Page, selector: string) =>
    page.locator(selector).evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => (animation as CSSTransition).transitionProperty)
        .sort(),
    );

  test('the menu grows from "Menú" and shrinks back to it', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'The menu is the phone’s');
    await page.goto('/catalogo');
    const opener = page
      .getByRole('banner')
      .getByRole('button', { name: 'Menú' });
    const box = await opener.boundingBox();
    await opener.click();
    const menu = page.getByRole('dialog', { name: 'Menú' });
    expect(await running(page, '#menu-celular')).toContain('transform');
    const origin = await menu.evaluate(
      (element) => getComputedStyle(element).transformOrigin,
    );
    const [x, y] = origin.split(' ').map(parseFloat);
    expect(x).toBeCloseTo((box?.x ?? 0) + (box?.width ?? 0) / 2, 0);
    expect(y).toBeCloseTo((box?.y ?? 0) + (box?.height ?? 0) / 2, 0);
    await expect(menu).toHaveCSS('opacity', '1');

    await menu.getByRole('button', { name: 'Cerrar' }).click();
    // Closed, yet still drawn while it goes back.
    expect(await running(page, '#menu-celular')).toContain('transform');
    await expect(menu).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('the panel rises (phone) or grows from its button (PC), both ways', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    const opener = page.locator('[data-demo-panel-button]');
    await opener.click();
    const panel = page.locator('#demo-panel');
    expect(await running(page, '#demo-panel')).toEqual(
      isMobile ? ['opacity', 'transform'] : ['opacity', 'opacity', 'transform'],
    );
    await expect(panel).toHaveCSS('transform', 'none');
    if (!isMobile) {
      // The origin, in the box's own coordinates, lands on the button.
      const button = await opener.boundingBox();
      const point = await panel.evaluate((element) => {
        const [x = 0, y = 0] = getComputedStyle(element)
          .transformOrigin.split(' ')
          .map(parseFloat);
        const box = element.getBoundingClientRect();
        return { x: box.left + x, y: box.top + y };
      });
      expect(point.x).toBeCloseTo(
        (button?.x ?? 0) + (button?.width ?? 0) / 2,
        -1,
      );
      expect(point.y).toBeCloseTo(
        (button?.y ?? 0) + (button?.height ?? 0) / 2,
        -1,
      );
    }
    await page.keyboard.press('Escape');
    expect(await running(page, '#demo-panel')).toContain('transform');
    await expect(panel).toBeHidden();
  });

  /**
   * The longest transition or animation an element and its backdrop would
   * run from their current state, in seconds.
   */
  const longestMotion = (page: Page, selector: string) =>
    page.locator(selector).evaluate((element) =>
      Math.max(
        ...[getComputedStyle(element), getComputedStyle(element, '::backdrop')]
          .flatMap((style) => [
            style.transitionDuration,
            style.animationDuration,
          ])
          .flatMap((list) => list.split(','))
          .map(parseFloat),
      ),
    );

  /**
   * Opens, closes, and checks that nothing moved either way: the open
   * state's durations rule the opening and the closed state's the closing.
   * Not a stopwatch: one frame with the blur, drawn without a GPU, can take
   * 50 ms, and Playwright's round trips add to it.
   */
  async function appearsAndGoesAtOnce(
    page: Page,
    selector: string,
    open: () => Promise<void>,
  ) {
    const element = page.locator(selector);
    await open();
    await expect(element).toBeVisible();
    expect(await longestMotion(page, selector)).toBeLessThan(0.001);
    await page.keyboard.press('Escape');
    await expect(element).toBeHidden();
    expect(await longestMotion(page, selector)).toBeLessThan(0.001);
  }

  test.describe('without motion, they appear and go at once', () => {
    // As on Linux (the CI): no less transparency asked, so the blur is on.
    test.beforeEach(async ({ page }) => {
      await emulate(page, {
        'prefers-reduced-motion': 'reduce',
        'prefers-reduced-transparency': 'no-preference',
      });
    });

    test('the panel', async ({ page }) => {
      await page.goto('/');
      await appearsAndGoesAtOnce(page, '#demo-panel', () =>
        page.locator('[data-demo-panel-button]').click(),
      );
    });

    test('the quote dialog', async ({ page }) => {
      await page.goto('/cotizar?mueble=comedor-clasico');
      await expect(page.locator('astro-island')).not.toHaveAttribute('ssr');
      await appearsAndGoesAtOnce(page, '.q-dialog-wood', () =>
        page
          .getByRole('button', {
            name: 'Ver la veta del nogal cafetero de cerca',
          })
          .click(),
      );
    });

    test('the menu', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The menu is the phone’s');
      await page.goto('/catalogo');
      await appearsAndGoesAtOnce(page, '#menu-celular', () =>
        page.getByRole('banner').getByRole('button', { name: 'Menú' }).click(),
      );
    });
  });
});

test.describe('the blur behind (D-99)', () => {
  const backdrop = (page: Page) =>
    page
      .locator('#demo-panel')
      .evaluate((e) => getComputedStyle(e, '::backdrop').backdropFilter);
  test('from 48 rem the page behind the panel blurs; on the phone, no', async ({
    page,
    isMobile,
  }) => {
    await emulate(page, { 'prefers-reduced-transparency': 'no-preference' });
    await page.goto('/');
    await page.locator('[data-demo-panel-button]').click();
    expect(await backdrop(page)).toBe(isMobile ? 'none' : 'blur(6px)');
  });

  test('with less transparency asked, no blur', async ({ page }) => {
    await emulate(page, { 'prefers-reduced-transparency': 'reduce' });
    await page.goto('/');
    await page.locator('[data-demo-panel-button]').click();
    expect(await backdrop(page)).toBe('none');
  });
});

test.describe('the press answer (D-99)', () => {
  test.skip(({ isMobile }) => isMobile, 'Held down with the mouse');

  /** Holds the mouse down on an element and reads a computed property. */
  async function pressed(page: Page, selector: string, property: string) {
    const element = page.locator(selector).first();
    await element.scrollIntoViewIfNeeded();
    const box = await element.boundingBox();
    if (!box) throw new Error(`${selector} is not on the screen`);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    const read = () =>
      element.evaluate(
        (e, name) => getComputedStyle(e).getPropertyValue(name),
        property,
      );
    return { read, release: () => page.mouse.up() };
  }

  test('a swatch shrinks to 0.97 and a card to 0.985', async ({ page }) => {
    await page.goto('/catalogo');
    const option = await pressed(page, '[data-press="button"].option', 'scale');
    await expect.poll(option.read).toBe('0.97');
    await option.release();
    await expect.poll(option.read).toBe('none');

    const card = await pressed(page, '[data-press="card"]', 'scale');
    await expect.poll(card.read).toBe('0.985');
    await card.release();
  });

  test('a row of options lights up instead of shrinking', async ({ page }) => {
    await page.goto('/catalogo/comedores/comedor-clasico');
    const row = await pressed(page, '[data-press="row"]', 'background-color');
    await expect
      .poll(row.read)
      .toBe('color(srgb 0.92549 0.890196 0.831373 / 0.5)');
    expect(
      await page
        .locator('[data-press="row"]')
        .first()
        .evaluate((e) => getComputedStyle(e).scale),
    ).toBe('none');
    await row.release();
  });

  test('without motion nothing shrinks, and the rows still light up', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/catalogo');
    const option = await pressed(page, '[data-press="button"].option', 'scale');
    expect(await option.read()).toBe('none');
    await option.release();

    await page.goto('/catalogo/comedores/comedor-clasico');
    const row = await pressed(page, '[data-press="row"]', 'background-color');
    await expect
      .poll(row.read)
      .toBe('color(srgb 0.92549 0.890196 0.831373 / 0.5)');
    await row.release();
  });
});

test.describe('images arrive over their color (D-100)', () => {
  /** The background of each box that carries a placeholder. */
  const boxes = (page: Page) =>
    page.locator('[data-placeholder]').evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        return {
          color: style.backgroundColor,
          blurred: style.backgroundImage.startsWith('url("data:image/svg+xml,'),
          card: element.matches('.frame'),
        };
      }),
    );

  test('every photo has its own color; the large ones, a blurred mini', async ({
    page,
  }) => {
    // If Astro stops giving the file of an image, these boxes go missing.
    for (const [path, large] of [
      ['/', 2],
      ['/catalogo/comedores/comedor-clasico', 1],
      ['/taller', 3],
    ] as const) {
      await page.goto(path);
      const found = await boxes(page);
      expect(found.filter((box) => box.blurred).length).toBeGreaterThan(
        large - 1,
      );
      for (const box of found) {
        expect(box.color).not.toBe('rgba(0, 0, 0, 0)');
        // The cards carry only the color, to keep the catalog light.
        expect(box.blurred).toBe(!box.card);
      }
    }
    await page.goto('/catalogo');
    const cards = await boxes(page);
    expect(cards.length).toBeGreaterThan(10);
    // Each one its own: not one color for all.
    expect(new Set(cards.map((box) => box.color)).size).toBeGreaterThan(5);
  });

  test('a lazy photo waits transparent over its color and fades in', async ({
    page,
  }) => {
    // Holds the workshop photos until the test lets them go.
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route(/\/_astro\/taller-2\..*\.(avif|webp)$/, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('/taller');
    const photo = page.locator('.story-photo');
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toHaveAttribute('data-arriving', '');
    await expect(photo).toHaveCSS('opacity', '0');
    release();
    await expect(photo).not.toHaveAttribute('data-arriving');
    await expect(photo).toHaveCSS('opacity', '1');
  });

  test('the main photo of the page never fades', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hero .figure .photo')).not.toHaveAttribute(
      'data-arriving',
    );
    await expect(page.locator('.hero .figure .photo')).toHaveCSS(
      'opacity',
      '1',
    );
  });
});

test.describe('images without JavaScript (D-100)', () => {
  test.use({ javaScriptEnabled: false });

  test('they simply appear, over their color', async ({ page }) => {
    await page.goto('/taller');
    const photo = page.locator('.story-photo');
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).not.toHaveAttribute('data-arriving');
    await expect(photo).toHaveCSS('opacity', '1');
  });
});

test.describe('the quote step enters from its side (D-101)', () => {
  /** Where the step box starts its entrance, if it is entering. */
  const entrance = (page: Page) =>
    page.locator('.q-step-body').evaluate((element) => {
      const move = element
        .getAnimations()
        .find(
          (animation) =>
            animation instanceof CSSTransition &&
            animation.transitionProperty === 'translate',
        );
      const effect = move?.effect;
      return effect instanceof KeyframeEffect
        ? (effect.getKeyframes()[0]?.translate ?? null)
        : null;
    });
  const next = (page: Page) =>
    page
      .getByRole('button', {
        name: /^(Continuar con el acabado|Siguiente\s*Paso)/,
      })
      .click();
  const back = (page: Page) =>
    page
      .getByRole('button', {
        name: /^(Volver al paso anterior|Paso anterior)$/,
      })
      .click();

  test('from the right going forward, from the left going back', async ({
    page,
  }) => {
    // Ten times slower, so the entrance is still running when it is read.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.1 });
    await page.goto('/cotizar?mueble=comedor-clasico');
    await expect(page.locator('astro-island')).not.toHaveAttribute('ssr');
    // Arriving, the step is just there.
    await expect(page.locator('.q-step-body')).not.toHaveAttribute(
      'data-direction',
    );

    await next(page);
    await expect(page.locator('.q-step-body')).toHaveAttribute(
      'data-direction',
      'forward',
    );
    expect(await entrance(page)).toMatch(/^12px/);

    await back(page);
    await expect(page.locator('.q-step-body')).toHaveAttribute(
      'data-direction',
      'back',
    );
    expect(await entrance(page)).toMatch(/^-12px/);
    // The heading of the new step still takes the focus (D-46).
    await expect(page.locator('.q-title')).toBeFocused();
  });

  test('without motion, the step is just there', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/cotizar?mueble=comedor-clasico');
    await expect(page.locator('astro-island')).not.toHaveAttribute('ssr');
    await next(page);
    await expect(page.locator('.q-step-body')).toHaveCSS('opacity', '1');
    await expect(page.locator('.q-step-body')).toHaveCSS('translate', 'none');
  });
});
