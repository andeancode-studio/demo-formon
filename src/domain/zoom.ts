/**
 * The arithmetic of the image viewer (D-79): how far an image can be
 * enlarged, what the − / + buttons do, what is announced and where the
 * rectangle of the mini-plan goes. PhotoSwipe moves the image; these rules
 * are ours. Pure: no PhotoSwipe, no browser.
 *
 * A zoom level is PhotoSwipe's: 1 shows the image at its own pixels, and
 * `fit` is the level where the whole image fits the screen.
 */

/** A click or a double tap enlarges the fitted image this many times. */
export const TAP_ZOOM = 2.5;
/** Never less than twice the fitted size, never more than four times. */
const MIN_MAX_ZOOM = 2;
const MAX_MAX_ZOOM = 4;
/** One press of + or − multiplies or divides the size by this. */
const STEP = 1.5;
/** Closer than this to the fitted size counts as "Tamaño normal". */
const EPSILON = 0.01;

/**
 * The largest level: up to the image's own pixels (so the grain stays sharp
 * and is never invented), but always at least ×2 and at most ×4 of the fit.
 * On a phone the 2000 px image allows ×4; on a wide PC, ×2.
 */
export function maxZoomLevel(fit: number): number {
  return Math.min(fit * MAX_MAX_ZOOM, Math.max(fit * MIN_MAX_ZOOM, 1));
}

/** The level a click or a double tap goes to (never past the maximum). */
export function tapZoomLevel(fit: number): number {
  return Math.min(fit * TAP_ZOOM, maxZoomLevel(fit));
}

/**
 * The level after pressing + (`1`) or − (`-1`), within the fit and the
 * maximum. Close to the fit, − goes back to it exactly.
 */
export function stepZoomLevel(
  current: number,
  fit: number,
  direction: 1 | -1,
): number {
  const next = direction === 1 ? current * STEP : current / STEP;
  const max = maxZoomLevel(fit);
  if (next <= fit * (1 + EPSILON)) return fit;
  return Math.min(next, max);
}

/** Whether the image is shown larger than its fitted size. */
export function isZoomed(current: number, fit: number): boolean {
  return current > fit * (1 + EPSILON);
}

/** What the buttons can do now: an arrow that leads nowhere is dimmed. */
export function zoomButtons(
  current: number,
  fit: number,
): { zoomIn: boolean; zoomOut: boolean; reset: boolean } {
  const zoomed = isZoomed(current, fit);
  return {
    zoomIn: current < maxZoomLevel(fit) * (1 - EPSILON),
    zoomOut: zoomed,
    reset: zoomed,
  };
}

/** "Ampliada al 250 %", or "Tamaño normal", for screen readers. */
export function zoomAnnouncement(current: number, fit: number): string {
  if (!isZoomed(current, fit)) return 'Tamaño normal';
  const percent = Math.round((current / fit) * 10) * 10;
  return `Ampliada al ${percent} %`;
}

/** "2 de 5": the position of the image in view. */
export function counterText(index: number, total: number): string {
  return `${index + 1} de ${total}`;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface ViewState {
  /** The image's own size in pixels (zoom level 1). */
  readonly imageWidth: number;
  readonly imageHeight: number;
  /** The current zoom level. */
  readonly zoom: number;
  /** Where the image's top-left corner is, from the viewer's top-left. */
  readonly pan: Point;
  /** The size of the area the image is shown in. */
  readonly viewport: Point;
}

/** A part of the image, as fractions of its width and height (0 to 1). */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * The part of the image that is on screen: the rectangle of the mini-plan,
 * like the "detail A" frame of a technical drawing (D-79).
 */
export function visibleRect(view: ViewState): Rect {
  const shownWidth = view.imageWidth * view.zoom;
  const shownHeight = view.imageHeight * view.zoom;
  if (shownWidth <= 0 || shownHeight <= 0) {
    return { x: 0, y: 0, width: 1, height: 1 };
  }
  const left = clamp01(-view.pan.x / shownWidth);
  const top = clamp01(-view.pan.y / shownHeight);
  const right = clamp01((view.viewport.x - view.pan.x) / shownWidth);
  const bottom = clamp01((view.viewport.y - view.pan.y) / shownHeight);
  return { x: left, y: top, width: right - left, height: bottom - top };
}
