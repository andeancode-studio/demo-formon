// @ts-check
/*
 * Page transitions (DISENO.md §6.3, D-96). The fade between pages is CSS
 * (@view-transition in global.css); this script only adjusts it:
 * - it cancels the transition at the first tap or key, so nobody waits for
 *   it (a page in a transition does not answer);
 * - what does not change does not move: the header, the banner and the
 *   WhatsApp button keep their place, but only if they are on the screen
 *   (a header scrolled out of view would slide down into it).
 *
 * Inline and parser-blocking in <head> (BaseLayout): `pagereveal` has to be
 * listened to before the new page's first render. Plain JavaScript, checked
 * by TypeScript (@ts-check), because the browser runs it as it is.
 */
(() => {
  if (!('onpagereveal' in window)) return;

  /** Elements that stay still across pages while they are visible. */
  const STILL = ['[data-vt-still]'];

  /** @param {Element} element */
  const onScreen = (element) => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.bottom > 0 && box.top < innerHeight;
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
   * Off-screen still elements join the page's fade instead, for this
   * transition only (a page back from the back-forward cache starts clean).
   * @param {ViewTransition} transition
   */
  const releaseOffScreen = (transition) => {
    const still = [...document.querySelectorAll(STILL.join(','))].filter(
      (element) => element instanceof HTMLElement,
    );
    for (const element of still) {
      element.style.viewTransitionName = onScreen(element) ? '' : 'none';
    }
    transition.finished.finally(() => {
      for (const element of still) element.style.viewTransitionName = '';
    });
  };

  /** @param {ViewTransition} transition */
  const prepare = (transition) => {
    skipOnInput(transition);
    releaseOffScreen(transition);
  };

  addEventListener('pageswap', (event) => {
    if (event.viewTransition) prepare(event.viewTransition);
  });

  addEventListener('pagereveal', (event) => {
    if (event.viewTransition) prepare(event.viewTransition);
  });
})();
