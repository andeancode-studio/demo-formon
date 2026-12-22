/**
 * The motion tokens (DISENO.md §6.1, D-95), for the motion made with
 * JavaScript (the measure plan). The CSS has the same values in
 * src/styles/global.css; motion.test.ts checks that both say the same.
 */

/** Durations in milliseconds. */
export const MOTION_MS = {
  /** A tap, a color, whatever leaves, the price. */
  fast: 120,
  /** Whatever enters: menu, panel, dialogs, the quote step. */
  base: 220,
  /** Only page changes, the travelling photo and mark, and the plan. */
  slow: 320,
} as const;

/** The control points of a CSS cubic-bezier(x1, y1, x2, y2). */
export type BezierPoints = readonly [number, number, number, number];

/** The three curves of the site. */
export const EASING = {
  /** Enters or answers: starts fast, lands softly. */
  out: [0.23, 1, 0.32, 1],
  /** Travels from one place to another. */
  inOut: [0.65, 0, 0.35, 1],
  /** Leaves; always with the fast duration. */
  in: [0.32, 0, 0.67, 0],
} as const satisfies Record<string, BezierPoints>;
