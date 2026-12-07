import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getLargestDimensions,
  type Dimensions,
} from '../../src/domain/catalog';
import { isShapeId, type ShapeId } from '../../src/domain/furniture-shape';
import {
  PLAN_SHEET_CANVAS,
  computeMeasurePlan,
  type MeasurePlan,
} from '../../src/domain/measure-plan';

/**
 * The measure plan of every size of every piece in the catalog, drawn on the
 * canvas of MeasurePlan.astro: with and without the door, everything must fit
 * and no two labels may overlap. It reads the JSON files directly, so a new
 * piece or size is checked without touching this test.
 */

const CATALOG_DIR = join(import.meta.dirname, '../../src/content/muebles');

interface Piece {
  readonly slug: string;
  readonly shape: ShapeId;
  readonly sizes: readonly (Dimensions & { readonly label: string })[];
}

function readCatalog(): Piece[] {
  return readdirSync(CATALOG_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const data = JSON.parse(
        readFileSync(join(CATALOG_DIR, file), 'utf8'),
      ) as {
        shape: string;
        sizes: Piece['sizes'];
      };
      if (!isShapeId(data.shape)) throw new Error(`${file}: shape inválido`);
      return {
        slug: file.replace(/\.json$/, ''),
        shape: data.shape,
        sizes: data.sizes,
      };
    });
}

const {
  width,
  height,
  padding = 8,
  labelWidth = 48,
  labelHeight = 16,
} = PLAN_SHEET_CANVAS;
const TOLERANCE = 0.01;

interface Rect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

function labelRects(plan: MeasurePlan): Rect[] {
  const { width: w, depth: d, height: h } = plan.dimensions;
  return [w, d, h].map(({ label }) => {
    const left =
      label.anchor === 'start'
        ? label.x
        : label.anchor === 'end'
          ? label.x - labelWidth
          : label.x - labelWidth / 2;
    return {
      left,
      right: left + labelWidth,
      top: label.y - labelHeight / 2,
      bottom: label.y + labelHeight / 2,
    };
  });
}

const overlaps = (a: Rect, b: Rect) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

function everyPoint(plan: MeasurePlan) {
  const segments = [
    ...plan.edges,
    ...Object.values(plan.dimensions).flatMap((d) => [d.line, ...d.extensions]),
    ...plan.parts.flatMap((part) => part.lines),
  ];
  return [
    ...segments.flatMap((s) => [
      { x: s.x1, y: s.y1 },
      { x: s.x2, y: s.y2 },
    ]),
    ...plan.parts.flatMap((part) => [...part.front, ...part.top, ...part.side]),
    ...(plan.door?.outline ?? []),
    ...labelRects(plan).flatMap((r) => [
      { x: r.left, y: r.top },
      { x: r.right, y: r.bottom },
    ]),
  ];
}

const pieces = readCatalog();

describe('measure plan of the whole catalog', () => {
  it('reads the 16 pieces', () => {
    expect(pieces).toHaveLength(16);
  });

  describe.each(pieces)('$slug', ({ shape, sizes }) => {
    const fitTo = getLargestDimensions(sizes);

    describe.each(sizes)('$label', (size) => {
      it.each([false, true])(
        'fits the sheet and its labels do not overlap (door: %s)',
        (door) => {
          const plan = computeMeasurePlan(size, PLAN_SHEET_CANVAS, {
            fitTo,
            shape,
            door,
            scaleBar: true,
          });

          for (const point of everyPoint(plan)) {
            expect(point.x).toBeGreaterThanOrEqual(padding - TOLERANCE);
            expect(point.x).toBeLessThanOrEqual(width - padding + TOLERANCE);
            expect(point.y).toBeGreaterThanOrEqual(padding - TOLERANCE);
            expect(point.y).toBeLessThanOrEqual(height - padding + TOLERANCE);
          }

          const [a, b, c] = labelRects(plan);
          if (!a || !b || !c) throw new Error('missing labels');
          expect(overlaps(a, b) || overlaps(a, c) || overlaps(b, c)).toBe(
            false,
          );

          // The silhouette is really drawn, and the graphic scale stays readable.
          expect(plan.parts.length).toBeGreaterThan(0);
          expect(plan.scaleBar?.length ?? 0).toBeGreaterThanOrEqual(40);
        },
      );
    });
  });
});
