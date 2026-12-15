import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Size } from '../../src/domain/catalog';
import {
  DIMENSION_KEYS,
  customSizeRange,
  isInRange,
} from '../../src/domain/custom-size';
import type { ShapeId } from '../../src/domain/furniture-shape';

/**
 * The "Otra medida" range of every piece of the catalog (D-49) contains its
 * own sizes, and no table goes past 3.5 m. It reads the JSON files directly,
 * like measure-plan-catalog.test.ts.
 */
const DIR = join(process.cwd(), 'src', 'content', 'muebles');
const pieces = readdirSync(DIR).map(
  (file) =>
    JSON.parse(readFileSync(join(DIR, file), 'utf-8')) as {
      name: string;
      shape: ShapeId;
      sizes: Size[];
    },
);

describe('customSizeRange in the catalog', () => {
  it.each(pieces.map((piece) => [piece.name, piece] as const))(
    '%s contains its own sizes',
    (_, piece) => {
      const range = customSizeRange(piece);
      for (const size of piece.sizes) {
        for (const key of DIMENSION_KEYS) {
          expect(isInRange(size[key], range[key])).toBe(true);
        }
      }
      if (piece.shape === 'table') {
        expect(range.widthCm.max).toBeLessThanOrEqual(350);
      }
    },
  );
});
