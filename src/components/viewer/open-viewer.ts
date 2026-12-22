/**
 * The viewer itself (D-79), loaded on the first opening: PhotoSwipe moves
 * and zooms the image (pinch, double tap, wheel, drag, swipe); here it gets
 * the look of the enlarged gallery of D-75 and what the plan asks for:
 * "2 de 5", "Cerrar", the small arrows, the − / + / "Tamaño normal"
 * buttons, the caption with the note of origin, the mini-plan while the
 * image is enlarged, the announcements for screen readers and the phone's
 * back button. The rules (levels, rectangle, texts) are in domain/zoom.ts.
 */
import PhotoSwipe, { type SlideData } from 'photoswipe';
// As URLs, not imports: an imported CSS would be linked by every page.
import photoswipeCss from 'photoswipe/style.css?url';
import viewerCss from './viewer.css?url';
import { EASING, MOTION_MS } from '../../domain/motion';
import {
  counterText,
  isZoomed,
  maxZoomLevel,
  stepZoomLevel,
  tapZoomLevel,
  visibleRect,
  zoomAnnouncement,
  zoomButtons,
} from '../../domain/zoom';
import type { ViewerData } from './viewer';

const HISTORY_KEY = 'formonViewer';
const ARROW_PREV = '<path d="M14.5 6 8.5 12l6 6" />';
const ARROW_NEXT = '<path d="m9.5 6 6 6-6 6" />';
const icon = (path: string) =>
  `<span class="fv-arrow-face" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20">${path}</svg></span>`;

interface OpenOptions {
  id: string;
  data: ViewerData;
  index: number;
  opener: HTMLElement;
}

type Viewer = InstanceType<typeof PhotoSwipe>;

let current: Viewer | null = null;
/** Set while a viewer plays its closing animation. */
let closing: Promise<void> | null = null;
let styles: Promise<unknown> | null = null;

/** The CSS of the viewer, added to the page on the first opening. */
function loadStyles(): Promise<unknown> {
  styles ??= Promise.all(
    [photoswipeCss, viewerCss].map(
      (href) =>
        new Promise<void>((resolve) => {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = href;
          link.onload = () => resolve();
          // Without its look the viewer still works: never block it.
          link.onerror = () => resolve();
          document.head.append(link);
        }),
    ),
  );
  return styles;
}

const isOurs = (state: unknown) =>
  typeof state === 'object' &&
  state !== null &&
  HISTORY_KEY in (state as Record<string, unknown>);

/** Set while the entry of a closed viewer is being taken back. */
let goingBack: Promise<void> | null = null;

// "Atrás" on the phone (or the browser's back) closes the open viewer.
addEventListener('popstate', () => {
  const viewer = current;
  if (!viewer || isOurs(history.state)) return;
  // PhotoSwipe ignores close() while it is still opening.
  if (viewer.opener.isOpen) viewer.close();
  else viewer.on('openingAnimationEnd', () => viewer.close());
});

/** Takes back the history entry of the viewer; the next one waits for it. */
function takeBackEntry() {
  goingBack = new Promise((resolve) => {
    addEventListener('popstate', () => resolve(), { once: true });
    history.back();
  });
  void goingBack.then(() => {
    goingBack = null;
  });
}

/** The image on the page that opened the viewer: it grows from there. */
function thumbnailOf(opener: HTMLElement): HTMLImageElement | null {
  return opener.querySelector('img');
}

/** An arrow or a button that cannot act now: dimmed, but keeps the focus. */
function setEnabled(button: HTMLElement | null, enabled: boolean) {
  if (!button) return;
  if (enabled) button.removeAttribute('aria-disabled');
  else button.setAttribute('aria-disabled', 'true');
}

export async function openViewer(options: OpenOptions): Promise<void> {
  // Reopened right after closing: let the old one go first.
  if (current && closing) await closing;
  if (current) return;
  await loadStyles();
  // The back step of the old one must land before a new entry.
  if (goingBack) await goingBack;
  if (!current) start(options);
}

function start({ id, data, index, opener }: OpenOptions): void {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = data.items.length;
  const thumb = thumbnailOf(opener);

  const dataSource: SlideData[] = data.items.map((item, at) => ({
    src: item.src,
    srcset: item.srcset,
    width: item.width,
    height: item.height,
    alt: item.alt,
    // The image already on the page shows while the large one arrives.
    ...(at === index && thumb
      ? { msrc: thumb.currentSrc || thumb.src, element: opener }
      : {}),
    thumbCropped: true,
  }));

  const pswp = new PhotoSwipe({
    dataSource,
    index,
    mainClass: 'fv',
    bgOpacity: 1,
    spacing: 0.12,
    loop: false,
    // Enlarged, a swipe moves the image and never changes the photo.
    allowPanToNext: false,
    closeOnVerticalDrag: false,
    pinchToClose: false,
    wheelToZoom: true,
    imageClickAction: 'zoom',
    doubleTapAction: 'zoom',
    tapAction: false,
    bgClickAction: 'close',
    preload: [1, 1],
    initialZoomLevel: 'fit',
    secondaryZoomLevel: (levels) => tapZoomLevel(levels.fit),
    maxZoomLevel: (levels) => maxZoomLevel(levels.fit),
    showHideAnimationType: reduce ? 'none' : thumb ? 'zoom' : 'fade',
    // The motion tokens (DISENO.md §6.1): the photo travels from the page
    // and back, and zooms where it is.
    showAnimationDuration: reduce ? 0 : MOTION_MS.slow,
    hideAnimationDuration: reduce ? 0 : MOTION_MS.base,
    zoomAnimationDuration: reduce ? 0 : MOTION_MS.base,
    easing: `cubic-bezier(${EASING.inOut.join(', ')})`,
    // Our own buttons, with the look of D-75.
    arrowPrev: false,
    arrowNext: false,
    zoom: false,
    close: false,
    counter: false,
    errorMsg:
      'No se pudo cargar la imagen. Revisa tu conexión e inténtalo de nuevo.',
    // Room for the top bar and the caption, and the arrows on wide screens.
    paddingFn: (viewport) => {
      const wide = viewport.x >= 768;
      return {
        top: 60,
        bottom: wide ? 104 : 132,
        left: wide ? 72 : 0,
        right: wide ? 72 : 0,
      };
    },
  });
  current = pswp;

  // Elements filled while the viewer runs.
  let live: HTMLElement | null = null;
  let prev: HTMLElement | null = null;
  let next: HTMLElement | null = null;
  let zoomIn: HTMLElement | null = null;
  let zoomOut: HTMLElement | null = null;
  let reset: HTMLElement | null = null;
  let map: HTMLElement | null = null;
  let mapImage: HTMLImageElement | null = null;
  let mapRect: HTMLElement | null = null;
  let counter: HTMLElement | null = null;
  let caption: HTMLElement | null = null;
  let detail: HTMLElement | null = null;
  let note: HTMLElement | null = null;

  const fitOf = () => pswp.currSlide?.zoomLevels.fit ?? 1;
  const levelOf = () => pswp.currSlide?.currZoomLevel ?? 1;

  let announced = '';
  let announceTimer = 0;
  const announce = (text: string, wait = 0) => {
    clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => {
      if (live && text !== announced) {
        announced = text;
        live.textContent = text;
      }
    }, wait);
  };

  /** The counter, the caption and the arrows say which image is in view. */
  const describe = () => {
    const at = pswp.currIndex;
    const item = data.items[at];
    if (!item) return;
    if (counter) counter.textContent = counterText(at, total);
    if (caption) caption.textContent = item.caption;
    if (detail) {
      detail.textContent = item.detail;
      detail.hidden = item.detail === '';
    }
    if (note) note.textContent = item.note;
    setEnabled(prev, at > 0);
    setEnabled(next, at < total - 1);
    if (mapImage) mapImage.removeAttribute('src');
    if (map) map.style.aspectRatio = `${item.width} / ${item.height}`;
    if (total > 1) announce(`Imagen ${counterText(at, total)}`);
  };

  /** The zoom buttons and the mini-plan follow the size of the image. */
  const followZoom = () => {
    const slide = pswp.currSlide;
    if (!slide) return;
    const level = levelOf();
    const fit = fitOf();
    const buttons = zoomButtons(level, fit);
    setEnabled(zoomIn, buttons.zoomIn);
    setEnabled(zoomOut, buttons.zoomOut);
    setEnabled(reset, buttons.reset);
    const zoomed = isZoomed(level, fit);
    if (map && mapRect) {
      map.classList.toggle('is-visible', zoomed);
      if (zoomed && mapImage && !mapImage.getAttribute('src')) {
        // The smallest large version: already there or very light.
        const item = data.items[pswp.currIndex];
        const smallest = item?.srcset.split(',')[0]?.trim().split(' ')[0];
        if (smallest) mapImage.src = smallest;
      }
      const rect = visibleRect({
        imageWidth: slide.width,
        imageHeight: slide.height,
        zoom: level,
        pan: slide.pan,
        viewport: slide.panAreaSize,
      });
      mapRect.style.left = `${rect.x * 100}%`;
      mapRect.style.top = `${rect.y * 100}%`;
      mapRect.style.width = `${rect.width * 100}%`;
      mapRect.style.height = `${rect.height * 100}%`;
    }
    announce(zoomAnnouncement(level, fit), 450);
  };

  const zoomTo = (level: number) => {
    pswp.currSlide?.zoomTo(
      level,
      undefined,
      reduce ? false : pswp.options.zoomAnimationDuration,
    );
  };
  const step = (direction: 1 | -1) =>
    zoomTo(stepZoomLevel(levelOf(), fitOf(), direction));

  pswp.on('uiRegister', () => {
    const ui = pswp.ui;
    if (!ui) return;
    ui.registerElement({
      name: 'fv-counter',
      order: 5,
      appendTo: 'bar',
      className: 'fv-counter',
      onInit: (element) => {
        counter = element;
        element.setAttribute('aria-hidden', 'true');
      },
    });
    ui.registerElement({
      name: 'fv-close',
      order: 20,
      appendTo: 'bar',
      isButton: true,
      className: 'fv-close',
      html: 'Cerrar',
      onClick: 'close',
    });
    if (total > 1) {
      ui.registerElement({
        name: 'fv-prev',
        order: 10,
        appendTo: 'wrapper',
        isButton: true,
        className: 'fv-arrow fv-prev',
        ariaLabel: 'Imagen anterior',
        html: icon(ARROW_PREV),
        onInit: (element) => {
          prev = element;
        },
        onClick: () => {
          if (pswp.currIndex > 0) pswp.prev();
        },
      });
      ui.registerElement({
        name: 'fv-next',
        order: 11,
        appendTo: 'wrapper',
        isButton: true,
        className: 'fv-arrow fv-next',
        ariaLabel: 'Imagen siguiente',
        html: icon(ARROW_NEXT),
        onInit: (element) => {
          next = element;
        },
        onClick: () => {
          if (pswp.currIndex < total - 1) pswp.next();
        },
      });
    }
    ui.registerElement({
      name: 'fv-bottom',
      order: 30,
      appendTo: 'root',
      className: 'fv-bottom',
      onInit: (element) => {
        element.innerHTML = `
          <div class="fv-caption">
            <p class="fv-caption-title"></p>
            <p class="fv-caption-detail"></p>
            <p class="fv-caption-note"></p>
          </div>
          <div class="fv-zoom" role="group" aria-label="Tamaño de la imagen">
            <button type="button" class="fv-zoom-button" data-zoom="out" aria-label="Reducir"><span aria-hidden="true">−</span></button>
            <button type="button" class="fv-zoom-button" data-zoom="in" aria-label="Ampliar"><span aria-hidden="true">+</span></button>
            <button type="button" class="fv-zoom-reset" data-zoom="reset">Tamaño normal</button>
          </div>`;
        caption = element.querySelector('.fv-caption-title');
        detail = element.querySelector('.fv-caption-detail');
        note = element.querySelector('.fv-caption-note');
        zoomOut = element.querySelector('[data-zoom="out"]');
        zoomIn = element.querySelector('[data-zoom="in"]');
        reset = element.querySelector('[data-zoom="reset"]');
        element.addEventListener('click', (event) => {
          const button = (event.target as Element).closest<HTMLElement>(
            '[data-zoom]',
          );
          if (!button || button.getAttribute('aria-disabled') === 'true') {
            return;
          }
          const action = button.dataset.zoom;
          if (action === 'in') step(1);
          else if (action === 'out') step(-1);
          else zoomTo(fitOf());
        });
        // Taps on the caption must not reach PhotoSwipe's gestures.
        element.addEventListener('pointerdown', (event) =>
          event.stopPropagation(),
        );
      },
    });
    ui.registerElement({
      name: 'fv-map',
      order: 40,
      appendTo: 'root',
      className: 'fv-map',
      onInit: (element) => {
        map = element;
        element.setAttribute('aria-hidden', 'true');
        mapImage = document.createElement('img');
        mapImage.alt = '';
        mapImage.decoding = 'async';
        mapRect = document.createElement('span');
        mapRect.className = 'fv-map-rect';
        element.append(mapImage, mapRect);
      },
    });
    ui.registerElement({
      name: 'fv-live',
      order: 50,
      appendTo: 'root',
      className: 'fv-live',
      onInit: (element) => {
        live = element;
        element.setAttribute('aria-live', 'polite');
      },
    });
  });

  pswp.on('afterInit', () => {
    const root = pswp.element;
    if (root) {
      root.setAttribute('aria-modal', 'true');
      root.setAttribute('aria-label', data.label);
    }
    describe();
    followZoom();
  });
  // Open and still: the arrows of the keyboard work from here (tests too).
  pswp.on('openingAnimationEnd', () => {
    pswp.element?.setAttribute('data-ready', 'true');
  });
  pswp.on('change', () => {
    describe();
    followZoom();
  });
  pswp.on('zoomPanUpdate', (event) => {
    if (event.slide === pswp.currSlide) followZoom();
  });
  // + and − of the keyboard (the arrows already change the photo).
  pswp.on('keydown', (event) => {
    const { key } = event.originalEvent;
    if (key === '+' || key === '=') step(1);
    else if (key === '-' || key === '_') step(-1);
    else if (key === '0') zoomTo(fitOf());
    else return;
    event.preventDefault();
  });
  pswp.on('close', () => {
    clearTimeout(announceTimer);
    closing = new Promise((resolve) => pswp.on('destroy', () => resolve()));
    // Closed with "Cerrar" or Escape: take back the entry of the history.
    if (isOurs(history.state)) takeBackEntry();
  });
  pswp.on('destroy', () => {
    current = null;
    closing = null;
  });

  pswp.init();
  history.pushState({ ...history.state, [HISTORY_KEY]: id }, '');
}
