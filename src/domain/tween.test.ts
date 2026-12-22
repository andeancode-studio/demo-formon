import { describe, expect, it } from 'vitest';
import { EASING } from './motion';
import { cubicBezier, lerpDeep } from './tween';

describe('cubicBezier', () => {
  it('starts at 0 and ends at 1, also outside the range', () => {
    const ease = cubicBezier(EASING.inOut);
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(-0.5)).toBe(0);
    expect(ease(1.5)).toBe(1);
  });

  it('is a straight line for linear control points', () => {
    const linear = cubicBezier([0, 0, 1, 1]);
    for (const t of [0.1, 0.25, 0.5, 0.9]) {
      expect(linear(t)).toBeCloseTo(t, 5);
    }
  });

  it('is symmetric for ease-in-out: halfway in time is halfway there', () => {
    const ease = cubicBezier(EASING.inOut);
    expect(ease(0.5)).toBeCloseTo(0.5, 5);
    expect(ease(0.2)).toBeCloseTo(1 - ease(0.8), 5);
    // Slow at both ends.
    expect(ease(0.1)).toBeLessThan(0.1);
    expect(ease(0.9)).toBeGreaterThan(0.9);
  });

  it('answers fast with ease-out', () => {
    const ease = cubicBezier(EASING.out);
    expect(ease(0.2)).toBeGreaterThan(0.5);
  });

  it('matches known values of CSS ease (0.25, 0.1, 0.25, 1)', () => {
    const ease = cubicBezier([0.25, 0.1, 0.25, 1]);
    expect(ease(0.5)).toBeCloseTo(0.8024, 3);
  });

  it('solves flat-sloped curves by bisection', () => {
    // x1 = x2 = 0 makes the slope 0 at the start.
    const steep = cubicBezier([0, 0.5, 0, 1]);
    const value = steep(0.001);
    expect(value).toBeGreaterThan(0);
    expect(value).toBeLessThan(1);
    expect(steep(0.5)).toBeGreaterThan(steep(0.25));
  });
});

describe('lerpDeep', () => {
  it('takes numbers part of the way', () => {
    expect(lerpDeep(100, 200, 0.25)).toBe(125);
    expect(lerpDeep(100, 200, 0)).toBe(100);
    expect(lerpDeep(100, 200, 1)).toBe(200);
  });

  it('goes through objects and arrays', () => {
    const from = { line: { x1: 0, y1: 10 }, points: [{ x: 0 }, { x: 4 }] };
    const to = { line: { x1: 10, y1: 20 }, points: [{ x: 10 }, { x: 8 }] };
    expect(lerpDeep(from, to, 0.5)).toEqual({
      line: { x1: 5, y1: 15 },
      points: [{ x: 5 }, { x: 6 }],
    });
  });

  it('shows the new texts at once: figures never count', () => {
    const from = { text: '180 cm', x: 0 };
    const to = { text: '220 cm', x: 10 };
    expect(lerpDeep(from, to, 0.1)).toEqual({ text: '220 cm', x: 1 });
  });

  it('keeps the length of the new array', () => {
    expect(lerpDeep([0, 10, 20], [10, 20], 0.5)).toEqual([5, 15]);
    expect(lerpDeep([0], [10, 20, 30], 0.5)).toEqual([5, 20, 30]);
  });

  it('takes what appears or changes type from the new value', () => {
    expect(lerpDeep({ door: null }, { door: { x: 4 } }, 0.5)).toEqual({
      door: { x: 4 },
    });
    expect(lerpDeep({ door: { x: 4 } }, { door: null }, 0.5)).toEqual({
      door: null,
    });
    expect(lerpDeep({}, { added: 3 }, 0.5)).toEqual({ added: 3 });
    expect(lerpDeep('a', [1, 2], 0.5)).toEqual([1, 2]);
    expect(lerpDeep([1], { a: 1 }, 0.5)).toEqual({ a: 1 });
    expect(lerpDeep(Number.NaN, 8, 0.5)).toBe(8);
    expect(lerpDeep(1, true, 0.5)).toBe(true);
  });

  it('does not change its inputs', () => {
    const from = { list: [{ x: 0 }] };
    const to = { list: [{ x: 10 }] };
    lerpDeep(from, to, 0.5);
    expect(from).toEqual({ list: [{ x: 0 }] });
    expect(to).toEqual({ list: [{ x: 10 }] });
  });
});
