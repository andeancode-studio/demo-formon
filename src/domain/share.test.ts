import { describe, expect, it } from 'vitest';
import type { FurnitureImage, WoodOption } from './catalog';
import { categoryCover, pieceShareDescription } from './share';

const WOOD_IDS = ['cedro', 'nogal-cafetero', 'flor-morado'] as const;
const woods = (...prices: (number | null)[]): WoodOption[] =>
  prices.map((priceFrom, index) => ({
    wood: WOOD_IDS[index] ?? 'cedro',
    priceFrom,
  }));

describe('pieceShareDescription', () => {
  it('starts with the name and the lowest "from" price', () => {
    expect(
      pieceShareDescription({
        name: 'Comedor clásico',
        summary: 'Mesa con seis sillas de respaldo de travesaños.',
        woods: woods(3990000, 3650000, null),
      }),
    ).toBe(
      'Comedor clásico en madera maciza, desde $3.650.000 (precio de referencia). Mesa con seis sillas de respaldo de travesaños.',
    );
  });

  it('says "a cotizar" when no wood has a price', () => {
    expect(
      pieceShareDescription({
        name: 'Escaparate',
        summary: 'Dos puertas de tableros.',
        woods: woods(null),
      }),
    ).toBe('Escaparate en madera maciza, a cotizar. Dos puertas de tableros.');
  });
});

describe('categoryCover', () => {
  const image = (name: string): FurnitureImage<string> => ({
    src: name,
    alt: name,
    source: 'generated',
    wood: 'cedro',
  });
  const piece = (
    category: 'comedores' | 'salas',
    featured: boolean,
    heights: number[],
    ...images: string[]
  ) => ({
    category,
    featured,
    images: images.map(image),
    sizes: heights.map((heightCm) => ({
      label: 'x',
      widthCm: 100,
      depthCm: 50,
      heightCm,
    })),
  });

  it("uses the featured piece's second view", () => {
    const pieces = [
      piece('comedores', false, [200], 'alto-1'),
      piece('comedores', true, [76], 'destacado-1', 'destacado-2'),
    ];
    expect(categoryCover(pieces, 'comedores')?.src).toBe('destacado-2');
  });

  it('falls back to the first view of a featured piece with one image', () => {
    const pieces = [piece('comedores', true, [76], 'solo-1')];
    expect(categoryCover(pieces, 'comedores')?.src).toBe('solo-1');
  });

  it('without a featured piece, uses the tallest one', () => {
    const pieces = [
      piece('salas', false, [45], 'bajo-1'),
      piece('salas', false, [80, 210], 'alto-1'),
      piece('comedores', true, [76], 'otro-1'),
    ];
    expect(categoryCover(pieces, 'salas')?.src).toBe('alto-1');
  });

  it('is undefined for a category without pieces', () => {
    expect(categoryCover([], 'salas')).toBeUndefined();
  });
});
