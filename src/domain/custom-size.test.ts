import { describe, expect, it } from 'vitest';
import {
  DIMENSION_KEYS,
  customSizeRange,
  findPieceThatFits,
  formatRange,
  isInRange,
} from './custom-size';

const diningTable = {
  shape: 'table' as const,
  sizes: [
    { label: '6 puestos', widthCm: 180, depthCm: 90, heightCm: 76 },
    { label: '8 puestos', widthCm: 220, depthCm: 100, heightCm: 76 },
  ],
};

describe('customSizeRange', () => {
  it('stretches the length of a table but keeps its height', () => {
    expect(customSizeRange(diningTable)).toEqual({
      widthCm: { min: 110, max: 310 },
      depthCm: { min: 80, max: 120 },
      heightCm: { min: 70, max: 80 },
    });
  });

  it('keeps a sofa at least one seat wide', () => {
    const sofa = {
      shape: 'sofa' as const,
      sizes: [{ label: 'Estándar', widthCm: 80, depthCm: 85, heightCm: 90 }],
    };
    expect(customSizeRange(sofa).widthCm).toEqual({ min: 60, max: 110 });
  });

  it('follows the mattress in a bed', () => {
    const bed = {
      shape: 'bed' as const,
      sizes: [
        { label: 'Semidoble', widthCm: 130, depthCm: 205, heightCm: 110 },
        { label: 'King', widthCm: 210, depthCm: 215, heightCm: 110 },
      ],
    };
    const range = customSizeRange(bed);
    expect(range.widthCm).toEqual({ min: 100, max: 220 });
    expect(range.depthCm).toEqual({ min: 195, max: 225 });
  });

  it('never leaves the limits of the catalog (20–400 cm)', () => {
    const long = {
      shape: 'shelf' as const,
      sizes: [{ label: 'Larga', widthCm: 380, depthCm: 25, heightCm: 190 }],
    };
    const range = customSizeRange(long);
    expect(range.widthCm.max).toBe(400);
    expect(range.depthCm.min).toBe(20);
  });

  it('keeps a table at 3.5 m at most', () => {
    const tablon = {
      shape: 'table' as const,
      sizes: [
        { label: '8 puestos', widthCm: 240, depthCm: 100, heightCm: 76 },
        { label: '10 puestos', widthCm: 280, depthCm: 100, heightCm: 76 },
      ],
    };
    expect(customSizeRange(tablon).widthCm).toEqual({ min: 145, max: 350 });
  });

  it('always contains the sizes of the catalog', () => {
    const range = customSizeRange(diningTable);
    for (const size of diningTable.sizes) {
      for (const key of DIMENSION_KEYS) {
        expect(isInRange(size[key], range[key])).toBe(true);
      }
    }
  });

  it('needs at least one size', () => {
    expect(() => customSizeRange({ shape: 'table', sizes: [] })).toThrow();
  });
});

describe('isInRange and formatRange', () => {
  const range = { min: 70, max: 80 };

  it('includes both ends', () => {
    expect(isInRange(70, range)).toBe(true);
    expect(isInRange(80, range)).toBe(true);
    expect(isInRange(81, range)).toBe(false);
    expect(isInRange(69, range)).toBe(false);
  });

  it('reads like the hint of the field', () => {
    expect(formatRange(range)).toBe('entre 70 y 80 cm');
  });
});

describe('findPieceThatFits', () => {
  const piece = (
    slug: string,
    widthCm: number,
    overrides: Partial<{ category: string; customSizes: boolean }> = {},
  ) => ({
    slug,
    category: 'comedores',
    customSizes: true,
    shape: 'table' as const,
    sizes: [{ label: 'Estándar', widthCm, depthCm: 100, heightCm: 76 }],
    ...overrides,
  });
  const clasico = piece('comedor-clasico', 200); // 120–280 cm long
  const tablon = piece('comedor-tablon', 280); // 170–350
  const banca = piece('banca', 280, { category: 'auxiliares' });
  const fija = piece('fija', 280, { customSizes: false });
  const catalog = [clasico, banca, fija, tablon];

  it('offers a piece of the same category that takes the measure', () => {
    expect(findPieceThatFits(clasico, { widthCm: 340 }, catalog)).toBe(tablon);
  });

  it('needs every typed measure to fit', () => {
    expect(
      findPieceThatFits(clasico, { widthCm: 340, heightCm: 100 }, catalog),
    ).toBeUndefined();
  });

  it('offers nothing beyond every piece, or without measures', () => {
    expect(
      findPieceThatFits(clasico, { widthCm: 390 }, catalog),
    ).toBeUndefined();
    expect(findPieceThatFits(clasico, {}, catalog)).toBeUndefined();
  });

  it('prefers the piece whose sizes are closest', () => {
    const largo = piece('comedor-largo', 320); // 190–350
    expect(
      findPieceThatFits(clasico, { widthCm: 295 }, [clasico, largo, tablon]),
    ).toBe(tablon);
    expect(
      findPieceThatFits(clasico, { widthCm: 330 }, [clasico, tablon, largo]),
    ).toBe(largo);
  });
});
