import { describe, expect, it } from 'vitest';
import { PRICE_ON_REQUEST, formatCop, formatPriceFrom } from './money';

const NBSP = ' ';

describe('formatCop', () => {
  it.each([
    [1_850_000, `$${NBSP}1.850.000`],
    [15_000, `$${NBSP}15.000`],
    [1_500, `$${NBSP}1.500`],
    [0, `$${NBSP}0`],
  ])('formats %i as Colombian pesos without decimals', (amount, expected) => {
    expect(formatCop(amount)).toBe(expected);
  });

  it('rounds to whole pesos', () => {
    expect(formatCop(1_234_567.6)).toBe(`$${NBSP}1.234.568`);
  });

  it('rejects values that are not finite numbers', () => {
    expect(() => formatCop(Number.NaN)).toThrow(RangeError);
    expect(() => formatCop(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe('formatPriceFrom', () => {
  it('prefixes the price with "desde"', () => {
    expect(formatPriceFrom(2_400_000)).toBe(`desde $${NBSP}2.400.000`);
  });

  it('says "A cotizar" when the price is null (D-14)', () => {
    expect(formatPriceFrom(null)).toBe('A cotizar');
    expect(PRICE_ON_REQUEST).toBe('A cotizar');
  });
});
