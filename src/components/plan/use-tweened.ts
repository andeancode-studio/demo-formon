/**
 * The plan that adjusts instead of jumping (DISENO.md §6.3, D-98): returns
 * the geometry to draw, which goes from the old one to the new one in the
 * slow duration with the ease-in-out curve. If the target changes halfway,
 * it starts again from where it is, so a second tap answers at once. With
 * prefers-reduced-motion it returns the new geometry right away. The first
 * paint (and the HTML Astro writes) is never animated.
 *
 * `target` must keep its identity while it does not change (useMemo).
 */
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { EASING, MOTION_MS } from '../../domain/motion';
import { cubicBezier, lerpDeep } from '../../domain/tween';

const ease = cubicBezier(EASING.inOut);

/** Whether the visitor asked for less motion. */
export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' &&
  matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useTweened<T>(target: T): T {
  const [shown, setShown] = useState(target);
  // What is on the screen now, also halfway through a change.
  const current = useRef(target);
  const first = useRef(true);

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (prefersReducedMotion()) {
      current.current = target;
      setShown(target);
      return;
    }
    const from = current.current;
    let start: number | undefined;
    let frame = 0;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / MOTION_MS.slow);
      const value = t >= 1 ? target : lerpDeep(from, target, ease(t));
      current.current = value;
      setShown(value);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}

/**
 * A change shown without motion (D-98): with prefers-reduced-motion the
 * drawing changes at once, so for one second it says so with color (true
 * while it lasts). With motion, the drawing that adjusts is the signal.
 */
export function useStillSignal(key: string): boolean {
  const [on, setOn] = useState(false);
  const previous = useRef(key);
  useLayoutEffect(() => {
    if (key === previous.current) return;
    previous.current = key;
    if (!prefersReducedMotion()) return;
    setOn(true);
    const timer = setTimeout(() => setOn(false), 1000);
    return () => clearTimeout(timer);
  }, [key]);
  return on;
}
