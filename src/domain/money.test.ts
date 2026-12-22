import { describe, expect, it } from 'vitest';
import {
  CATALOG_PRICES_NOTE,
  CUSTOM_PROJECT_PRICE,
  PRICE_ON_REQUEST,
  REFERENCE_PRICE_LABEL,
  REFERENCE_PRICE_NOTE,
  REFERENCE_PRICE_SUMMARY_LABEL,
  formatCop,
  formatPriceFrom,
  formatReferencePrice,
} from './money';

describe('formatCop', () => {
  it.each([
    [1_850_000, '$1.850.000'],
    [15_000, '$15.000'],
    [1_500, '$1.500'],
    [590_000, '$590.000'],
    [0, '$0'],
  ])(
    'formats %i as Colombian pesos, without a space (D-72)',
    (amount, expected) => {
      expect(formatCop(amount)).toBe(expected);
    },
  );

  it('rounds to whole pesos', () => {
    expect(formatCop(1_234_567.6)).toBe('$1.234.568');
  });

  it('puts the minus sign before the dollar sign', () => {
    expect(formatCop(-15_000)).toBe('-$15.000');
  });

  it('rejects values that are not finite numbers', () => {
    expect(() => formatCop(Number.NaN)).toThrow(RangeError);
    expect(() => formatCop(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe('formatPriceFrom', () => {
  it('prefixes the price with "desde"', () => {
    expect(formatPriceFrom(2_400_000)).toBe('desde $2.400.000');
  });

  it('says "A cotizar" when the price is null (D-14)', () => {
    expect(formatPriceFrom(null)).toBe('A cotizar');
    expect(PRICE_ON_REQUEST).toBe('A cotizar');
  });
});

describe('formatReferencePrice (D-72)', () => {
  it('is the "from" price for one piece in a standard size', () => {
    expect(formatReferencePrice(3_650_000)).toBe('desde $3.650.000');
    expect(formatReferencePrice(3_650_000, { quantity: 1 })).toBe(
      'desde $3.650.000',
    );
  });

  it('says "cada uno" from two pieces on', () => {
    expect(formatReferencePrice(3_650_000, { quantity: 2 })).toBe(
      'desde $3.650.000 cada uno',
    );
  });

  it('says it is the standard size with measures of their own', () => {
    expect(formatReferencePrice(3_650_000, { customSize: true })).toBe(
      'desde $3.650.000 en el tamaño estándar',
    );
  });

  it('joins both with a comma', () => {
    expect(
      formatReferencePrice(3_650_000, { quantity: 3, customSize: true }),
    ).toBe('desde $3.650.000 cada uno, en el tamaño estándar');
  });

  it('says "A cotizar" when the price is null', () => {
    expect(formatReferencePrice(null, { quantity: 4 })).toBe('A cotizar');
  });
});

describe('texts', () => {
  it('are the approved ones (CONTENIDO.md §6)', () => {
    expect(REFERENCE_PRICE_NOTE).toBe(
      'Precio de referencia con IVA incluido. El final depende de la madera, la medida y el acabado.',
    );
    expect(CUSTOM_PROJECT_PRICE).toMatch(/^A cotizar: /);
  });

  it('say the price includes IVA on the page, not in the message (D-90)', () => {
    expect(REFERENCE_PRICE_SUMMARY_LABEL).toBe(
      'Precio de referencia, IVA incluido',
    );
    expect(CATALOG_PRICES_NOTE).toBe('Precios de referencia con IVA incluido.');
    expect(REFERENCE_PRICE_LABEL).toBe('Precio de referencia');
  });
});
