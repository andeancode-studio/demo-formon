import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isCategoryId, type CategoryId } from '../../src/domain/catalog';
import {
  FIT_PLAN_CANVAS,
  computeFitPlan,
  type FitPlan,
} from '../../src/domain/fit-plan';
import {
  isShapeId,
  type FrontColumn,
  type ShapeId,
} from '../../src/domain/furniture-shape';
import {
  getClearance,
  getRequiredSpace,
  type Space,
} from '../../src/domain/space-fit';

/**
 * The "¿Me cabe?" drawing of every size of every piece, with a space that is
 * roomy, tight, too small and unknown in depth: everything stays on the
 * paper, labels included. It reads the JSON files directly, like
 * measure-plan-catalog.test.ts.
 */

const CATALOG_DIR = join(import.meta.dirname, '../../src/content/muebles');

interface Piece {
  readonly slug: string;
  readonly shape: ShapeId;
  readonly category: CategoryId;
  readonly front?: FrontColumn[];
  readonly lowerShelf?: boolean;
  readonly sizes: readonly {
    label: string;
    widthCm: number;
    depthCm: number;
    heightCm: number;
  }[];
}

const pieces: Piece[] = readdirSync(CATALOG_DIR)
  .filter((file) => file.endsWith('.json'))
  .map((file) => {
    const data = JSON.parse(
      readFileSync(join(CATALOG_DIR, file), 'utf8'),
    ) as Omit<Piece, 'slug'> & { shape: string; category: string };
    if (!isShapeId(data.shape) || !isCategoryId(data.category)) {
      throw new Error(`${file}: shape o categoría inválidos`);
    }
    return { ...data, slug: file.replace(/\.json$/, '') };
  });

/** Every point drawn, with labels as boxes around their anchor. */
function everyPoint(fit: FitPlan) {
  const labelBox = (x: number, y: number, anchor: string, width: number) => {
    const left =
      anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    return [
      { x: left, y: y - 10 },
      { x: left + width, y: y + 10 },
    ];
  };
  const rects = [
    ...fit.walls,
    ...fit.zones,
    ...fit.parts,
    ...fit.overflow,
    ...(fit.needed ? [fit.needed] : []),
  ];
  return [
    ...rects.flatMap((r) => [
      { x: r.x, y: r.y },
      { x: r.x + r.width, y: r.y + r.height },
    ]),
    ...fit.dimensions.flatMap((d) => [
      { x: d.line.x1, y: d.line.y1 },
      { x: d.line.x2, y: d.line.y2 },
      ...labelBox(d.label.x, d.label.y, d.label.anchor, 58),
    ]),
  ];
}

describe('"¿Me cabe?" drawing of the whole catalog', () => {
  it('reads the 16 pieces', () => {
    expect(pieces).toHaveLength(16);
  });

  describe.each(pieces)('$slug', (piece) => {
    const clearance = getClearance(piece);

    describe.each(piece.sizes)('$label', (size) => {
      const required = getRequiredSpace(size, clearance);
      const spaces: (Space | null)[] = [
        null,
        { widthCm: required.widthCm + 40, depthCm: required.depthCm + 40 },
        {
          widthCm: size.widthCm + clearance.sides / 2,
          depthCm: size.depthCm + 10,
        },
        { widthCm: Math.max(50, size.widthCm - 20), depthCm: null },
        {
          widthCm: Math.max(50, size.widthCm - 30),
          depthCm: Math.max(50, size.depthCm - 30),
        },
        { widthCm: 1000, depthCm: 1000 },
      ];

      it.each(spaces)('stays on the paper (space: %o)', (space) => {
        const fit = computeFitPlan({
          piece: size,
          shape: piece.shape,
          details: { front: piece.front, lowerShelf: piece.lowerShelf },
          clearance,
          space,
        });
        for (const point of everyPoint(fit)) {
          expect(point.x).toBeGreaterThanOrEqual(-0.01);
          expect(point.x).toBeLessThanOrEqual(FIT_PLAN_CANVAS.width + 0.01);
          expect(point.y).toBeGreaterThanOrEqual(-0.01);
          expect(point.y).toBeLessThanOrEqual(FIT_PLAN_CANVAS.height + 0.01);
        }
        expect(fit.parts.length).toBeGreaterThan(0);
      });
    });
  });
});
