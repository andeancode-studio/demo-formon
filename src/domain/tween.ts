/**
 * The arithmetic of the plan that adjusts to new measures (DISENO.md §6.3,
 * D-98): an easing curve like CSS's cubic-bezier() and a way to take a
 * drawing part of the way from its old geometry to its new one. Pure: the
 * frames are run by components/plan/use-tweened.ts.
 */
import type { BezierPoints } from './motion';

/**
 * The easing function of a CSS cubic-bezier(x1, y1, x2, y2): given the share
 * of time gone (0 to 1), the share of the way done. Solves x(s) = t for the
 * curve's parameter with Newton's method, and bisection where the slope is
 * too flat for it.
 */
export function cubicBezier([x1, y1, x2, y2]: BezierPoints): (
  t: number,
) => number {
  // Each coordinate of the curve is 3(1-s)²s·p1 + 3(1-s)s²·p2 + s³.
  const at = (p1: number, p2: number, s: number) =>
    ((1 - 3 * p2 + 3 * p1) * s + (3 * p2 - 6 * p1)) * s * s + 3 * p1 * s;
  const slope = (p1: number, p2: number, s: number) =>
    3 * (1 - 3 * p2 + 3 * p1) * s * s + 2 * (3 * p2 - 6 * p1) * s + 3 * p1;

  const parameterFor = (t: number) => {
    let s = t;
    for (let i = 0; i < 8; i++) {
      const error = at(x1, x2, s) - t;
      if (Math.abs(error) < 1e-6) return s;
      const d = slope(x1, x2, s);
      if (Math.abs(d) < 1e-6) break;
      s -= error / d;
    }
    let low = 0;
    let high = 1;
    s = t;
    while (high - low > 1e-6) {
      if (at(x1, x2, s) < t) low = s;
      else high = s;
      s = (low + high) / 2;
    }
    return s;
  };

  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return at(y1, y2, parameterFor(t));
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Takes `from` the share `t` of the way to `to`, number by number, through
 * any nesting of objects and arrays (a measure plan, a floor plan). What has
 * no counterpart is taken from `to` as it is: texts (so a figure shows its
 * new measure at once, it never counts), parts that appear (the door, more
 * dimensions) and values of another type. An array keeps the length of
 * `to`: what it lost disappears, what it gained appears.
 */
export function lerpDeep<T>(from: unknown, to: T, t: number): T {
  if (typeof to === 'number') {
    return (
      typeof from === 'number' && Number.isFinite(from)
        ? from + (to - from) * t
        : to
    ) as T;
  }
  if (Array.isArray(to)) {
    if (!Array.isArray(from)) return to;
    return to.map((item: unknown, index) =>
      index < from.length ? lerpDeep(from[index], item, t) : item,
    ) as T;
  }
  if (isRecord(to)) {
    if (!isRecord(from)) return to;
    return Object.fromEntries(
      Object.entries(to).map(([key, value]) => [
        key,
        lerpDeep(from[key], value, t),
      ]),
    ) as T;
  }
  return to;
}
