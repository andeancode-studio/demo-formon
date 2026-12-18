/**
 * When the front view of the plan sheet may stay on top of a phone's screen
 * (D-55). Two heights decide: what is visible now, which the keyboard
 * shortens, and the screen without the keyboard. A drawing fixed in 38 % of
 * a low screen (a phone on its side, a laptop at 200 % zoom) is too small to
 * read: it goes back to its place in the sheet, where it is seen whole.
 *
 * Pure: no Astro, Preact or browser APIs (ARQUITECTURA.md §3).
 */

/** Below this visible height the strip and the field do not fit together. */
export const MIN_VISIBLE_PX = 360;

/** Below this screen height (without the keyboard) the drawing is too small. */
export const MIN_SCREEN_REM = 30;

export interface ScreenHeights {
  /** What is visible now (the visual viewport): less with the keyboard. */
  readonly visiblePx: number;
  /** The screen without the keyboard: the tallest seen at this width. */
  readonly screenPx: number;
  /** The root font size: 30 rem grows with the text. */
  readonly remPx: number;
}

export function drawingStaysOnTop(heights: ScreenHeights): boolean {
  return (
    heights.visiblePx >= MIN_VISIBLE_PX &&
    heights.screenPx >= MIN_SCREEN_REM * heights.remPx
  );
}
