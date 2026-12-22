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
 *   the main photo of the piece page, and back again.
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
   * Off-screen still elements join the page's fade instead.
   * @param {ViewTransition} transition
   */
  const releaseOffScreen = (transition) => {
    for (const element of document.querySelectorAll('[data-vt-still]')) {
      if (element instanceof HTMLElement && !onScreen(element)) {
        nameFor(transition, element, 'none');
      }
    }
  };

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
    releaseOffScreen(transition);

    remember(FROM_KEY, pathOf(location.href));
    const to = event.activation?.entry?.url ?? clicked;
    const target = to ? pathOf(to) : '';
    // A card to its piece, or the piece back to a page with its card.
    const photo =
      (target && cardPhoto(target)) ||
      (target && hasCards(target) ? mainPhoto() : null);
    remember(PHOTO_KEY, photo ? '1' : '');
    if (photo) nameFor(transition, photo, PHOTO);
  });

  addEventListener('pagereveal', (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    skipOnInput(transition);
    releaseOffScreen(transition);

    // Only when the old page sent a photo: it lands on the main photo, or
    // back on the card of the piece the visitor comes from.
    const from = recall(FROM_KEY);
    if (!from || recall(PHOTO_KEY) !== '1') return;
    const photo = cardPhoto(from) || (hasCards(from) ? mainPhoto() : null);
    if (photo) nameFor(transition, photo, PHOTO);
  });
})();
