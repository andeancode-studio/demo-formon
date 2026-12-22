// @ts-check
/*
 * Page transitions (DISENO.md §6.3, D-96). The fade between pages is CSS
 * (@view-transition in global.css); this script only adjusts it:
 * - it cancels the transition at the first tap or key, so nobody waits for
 *   it (a page in a transition does not answer);
 * - what does not change does not move: the header, the banner and the
 *   WhatsApp button keep their place, but only if they are on the screen
 *   (a header scrolled out of view would slide down into it);
 * - the photo travels: only the photo of the card that was tapped becomes
 *   the main photo of the piece page, and back again;
 * - the tiza mark of the current section (and category) travels to the new
 *   one, and on the way it stretches ahead: the front edge arrives first
 *   and the back edge catches up.
 *
 * Inline and parser-blocking in <head> (BaseLayout): `pagereveal` has to be
 * listened to before the new page's first render. Plain JavaScript, checked
 * by TypeScript (@ts-check), because the browser runs it as it is.
 */
(() => {
  if (!('onpagereveal' in window)) return;

  /** The name of the photo that travels (global.css). */
  const PHOTO = 'foto-mueble';
  /** What the old page tells the new one (this tab only). */
  const FROM_KEY = 'formon.transitionFrom';
  const PHOTO_KEY = 'formon.transitionPhoto';
  const MARKS_KEY = 'formon.transitionMarks';
  /** How far the mark stretches ahead on its way. */
  const STRETCH = 1.3;

  /** @param {string} url */
  const pathOf = (url) =>
    new URL(url, location.href).pathname.replace(/\/$/, '') || '/';

  /** Pages with furniture cards: the home page and the catalog. */
  /** @param {string} path */
  const hasCards = (path) => /^\/($|catalogo(\/|$))/.test(path);

  /** @param {Element} element */
  const onScreen = (element) => {
    const box = element.getBoundingClientRect();
    return (
      box.width > 0 &&
      box.bottom > 0 &&
      box.top < innerHeight &&
      box.right > 0 &&
      box.left < innerWidth
    );
  };

  /** @param {string} key @param {string} value */
  const remember = (key, value) => {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      // Storage blocked: the page changes with the plain fade.
    }
  };

  /** @param {string} key */
  const recall = (key) => {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  };

  /**
   * Gives an element a transition name for this transition only (a page
   * back from the back-forward cache starts clean).
   * @param {ViewTransition} transition
   * @param {HTMLElement} element
   * @param {string} name
   */
  const nameFor = (transition, element, name) => {
    element.style.viewTransitionName = name;
    transition.finished.finally(() => {
      element.style.viewTransitionName = '';
    });
  };

  /** @param {ViewTransition} transition */
  const skipOnInput = (transition) => {
    const skip = () => transition.skipTransition();
    addEventListener('pointerdown', skip, { capture: true, once: true });
    addEventListener('keydown', skip, { capture: true, once: true });
    transition.finished.finally(() => {
      removeEventListener('pointerdown', skip, true);
      removeEventListener('keydown', skip, true);
    });
  };

  /**
   * The still elements and marks off the screen: they join the page's fade
   * instead. Only reads; the handlers write after all their reads, so the
   * browser does not recompute styles between one and the next.
   * @returns {HTMLElement[]}
   */
  const offScreen = () =>
    [...document.querySelectorAll('[data-vt-still], [data-vt-mark]')].flatMap(
      (element) =>
        element instanceof HTMLElement && !onScreen(element) ? [element] : [],
    );

  /**
   * The photo of the card of a piece, if it is on the screen.
   * @param {string} piecePath
   */
  const cardPhoto = (piecePath) => {
    for (const link of document.querySelectorAll('[data-vt-card]')) {
      if (!(link instanceof HTMLElement) || link.dataset.vtCard !== piecePath) {
        continue;
      }
      const photo = link.querySelector('img');
      if (photo && onScreen(photo)) return photo;
    }
    return null;
  };

  /** The main photo of a piece page, if it is on the screen. */
  const mainPhoto = () => {
    const photo = document.querySelector('[data-vt-main-photo]');
    return photo instanceof HTMLElement && onScreen(photo) ? photo : null;
  };

  /** The marks on the screen: their transition name and left edge. */
  const markPositions = () =>
    Object.fromEntries(
      [...document.querySelectorAll('[data-vt-mark]')]
        .filter((mark) => mark instanceof HTMLElement && onScreen(mark))
        .map((mark) => [
          /** @type {HTMLElement} */ (mark).dataset.vtMark,
          mark.getBoundingClientRect().left,
        ]),
    );

  /**
   * Stretches each mark that moved toward where it goes, anchored at its
   * back edge, while the browser slides it (the tokens come from the CSS).
   * @param {ViewTransition} transition
   * @param {Record<string, number>} before
   */
  const stretchMarks = (transition, before) => {
    // `ready` fails when the transition is skipped: then nothing stretches.
    transition.ready
      .then(() => {
        const root = getComputedStyle(document.documentElement);
        // The built CSS may write it in seconds (".32s").
        const slow = root.getPropertyValue('--motion-slow').trim();
        const duration = parseFloat(slow) * (slow.endsWith('ms') ? 1 : 1000);
        const easing = root.getPropertyValue('--ease-in-out').trim();
        for (const [name, left] of Object.entries(markPositions())) {
          const from = before[name];
          if (from === undefined || Math.abs(left - from) < 1) continue;
          const origin = left > from ? 'left center' : 'right center';
          document.documentElement.animate(
            [
              { transform: 'scaleX(1)', transformOrigin: origin },
              {
                transform: `scaleX(${STRETCH})`,
                transformOrigin: origin,
                offset: 0.45,
              },
              { transform: 'scaleX(1)', transformOrigin: origin },
            ],
            {
              duration,
              easing,
              pseudoElement: `::view-transition-image-pair(${name})`,
            },
          );
        }
      })
      .catch(() => {});
  };

  // Where the last tapped link leads, for browsers whose pageswap does not
  // say where the visitor is going.
  let clicked = '';
  addEventListener(
    'click',
    (event) => {
      const link =
        event.target instanceof Element && event.target.closest('a[href]');
      if (link instanceof HTMLAnchorElement) clicked = link.href;
    },
    true,
  );

  addEventListener('pageswap', (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    skipOnInput(transition);
    const hidden = offScreen();
    const marks = markPositions();
    const to = event.activation?.entry?.url ?? clicked;
    const target = to ? pathOf(to) : '';
    // A card to its piece, or the piece back to a page with its card.
    const photo =
      (target && cardPhoto(target)) ||
      (target && hasCards(target) ? mainPhoto() : null);

    for (const element of hidden) nameFor(transition, element, 'none');
    if (photo) nameFor(transition, photo, PHOTO);
    remember(FROM_KEY, pathOf(location.href));
    remember(MARKS_KEY, JSON.stringify(marks));
    remember(PHOTO_KEY, photo ? '1' : '');
  });

  addEventListener('pagereveal', (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    skipOnInput(transition);
    const hidden = offScreen();
    // Only when the old page sent a photo: it lands on the main photo, or
    // back on the card of the piece the visitor comes from.
    const from = recall(FROM_KEY);
    const photo =
      from && recall(PHOTO_KEY) === '1'
        ? cardPhoto(from) || (hasCards(from) ? mainPhoto() : null)
        : null;

    for (const element of hidden) nameFor(transition, element, 'none');
    if (photo) nameFor(transition, photo, PHOTO);
    try {
      stretchMarks(transition, JSON.parse(recall(MARKS_KEY) ?? '{}'));
    } catch {
      // Nothing readable: the marks slide without stretching.
    }
  });
})();
