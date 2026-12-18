import { describe, expect, it } from 'vitest';
import { WOODS } from './catalog';
import {
  FACE_WASHES,
  WOOD_TINT_OPACITY,
  contrastRatio,
  faceColor,
  type DrawingFace,
} from './wood-faces';

const TIZA = '#2b5a8c';
const PAPEL = '#fcfcfa';
const FACES: readonly DrawingFace[] = ['frente', 'arriba', 'lado'];

describe('faceColor', () => {
  it('covers 70 % of the grain with the reference color', () => {
    expect(WOOD_TINT_OPACITY).toBe(0.7);
    // Front, no wash: 30 % black grain + 70 % white swatch.
    expect(faceColor('#000000', '#ffffff', 'frente')).toBe('#b3b3b3');
  });

  it('keeps the front as it is, lightens the top, darkens the sides', () => {
    expect(FACE_WASHES.frente.opacity).toBe(0);
    const front = faceColor('#a87951', '#8b6243', 'frente');
    const top = faceColor('#a87951', '#8b6243', 'arriba');
    const side = faceColor('#a87951', '#8b6243', 'lado');
    expect(contrastRatio(top, PAPEL)).toBeLessThan(contrastRatio(front, PAPEL));
    expect(contrastRatio(side, PAPEL)).toBeGreaterThan(
      contrastRatio(front, PAPEL),
    );
  });

  it('rejects a color that is not #rrggbb', () => {
    expect(() => faceColor('red', '#ffffff', 'frente')).toThrow(RangeError);
  });
});

describe('contrastRatio', () => {
  it('follows WCAG', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBe(1);
  });

  // Why the figures of the drawing carry a papel halo (D-60): tiza on the
  // wood never reaches 4.5:1, on papel it does.
  it('tiza needs the halo over the wood, and reads on papel', () => {
    expect(contrastRatio(TIZA, PAPEL)).toBeGreaterThanOrEqual(4.5);
    for (const wood of WOODS) {
      for (const face of FACES) {
        expect(
          contrastRatio(TIZA, faceColor(wood.swatch, wood.swatch, face)),
        ).toBeLessThan(4.5);
      }
    }
  });
});

// The reference colors follow the real wood, not the need to tell them
// apart (D-60, CONTENIDO.md §3).
describe('the reference colors of the woods', () => {
  const swatch = (id: string) => WOODS.find((wood) => wood.id === id)?.swatch;
  const lightness = (color: string | undefined) =>
    contrastRatio(color ?? '#000000', '#000000');

  it('paint the cedro reddish and lighter than the nogal cafetero', () => {
    const cedro = swatch('cedro') ?? '';
    expect(cedro).toBe('#B3704D');
    expect(lightness(cedro)).toBeGreaterThan(
      lightness(swatch('nogal-cafetero')),
    );
    // Reddish: more red than green, more green than blue.
    const [red, green, blue] = [1, 3, 5].map((at) =>
      Number.parseInt(cedro.slice(at, at + 2), 16),
    );
    expect(red).toBeGreaterThan(green ?? 0);
    expect(green).toBeGreaterThan(blue ?? 0);
  });
});
