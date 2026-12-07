import { describe, expect, it } from 'vitest';
import type { Dimensions } from './catalog';
import {
  SHAPE_IDS,
  buildShape,
  isShapeId,
  type ShapeId,
  type ShapePart,
} from './furniture-shape';

const EXTREMES: readonly Dimensions[] = [
  { widthCm: 20, depthCm: 20, heightCm: 20 },
  { widthCm: 400, depthCm: 400, heightCm: 400 },
  { widthCm: 400, depthCm: 20, heightCm: 20 },
  { widthCm: 20, depthCm: 400, heightCm: 20 },
  { widthCm: 20, depthCm: 20, heightCm: 400 },
];

/** Rounding margin for parts that touch the envelope. */
const EPSILON = 1e-9;

function expectInsideEnvelope(part: ShapePart, dims: Dimensions) {
  expect(part.width).toBeGreaterThan(0);
  expect(part.depth).toBeGreaterThan(0);
  expect(part.height).toBeGreaterThan(0);
  expect(part.x).toBeGreaterThanOrEqual(-EPSILON);
  expect(part.y).toBeGreaterThanOrEqual(-EPSILON);
  expect(part.z).toBeGreaterThanOrEqual(-EPSILON);
  expect(part.x + part.width).toBeLessThanOrEqual(dims.widthCm + EPSILON);
  expect(part.y + part.depth).toBeLessThanOrEqual(dims.depthCm + EPSILON);
  expect(part.z + part.height).toBeLessThanOrEqual(dims.heightCm + EPSILON);
  for (const line of part.lines ?? []) {
    for (const x of [line.x1, line.x2]) {
      expect(x).toBeGreaterThanOrEqual(-EPSILON);
      expect(x).toBeLessThanOrEqual(part.width + EPSILON);
    }
    for (const z of [line.z1, line.z2]) {
      expect(z).toBeGreaterThanOrEqual(-EPSILON);
      expect(z).toBeLessThanOrEqual(part.height + EPSILON);
    }
  }
}

/** Width, depth and height covered by all the parts together. */
function extent(parts: readonly ShapePart[]): Dimensions {
  return {
    widthCm:
      Math.max(...parts.map((p) => p.x + p.width)) -
      Math.min(...parts.map((p) => p.x)),
    depthCm:
      Math.max(...parts.map((p) => p.y + p.depth)) -
      Math.min(...parts.map((p) => p.y)),
    heightCm:
      Math.max(...parts.map((p) => p.z + p.height)) -
      Math.min(...parts.map((p) => p.z)),
  };
}

const lineCount = (parts: readonly ShapePart[]) =>
  parts.reduce((total, part) => total + (part.lines?.length ?? 0), 0);

describe('buildShape', () => {
  describe.each(SHAPE_IDS)('%s', (shape: ShapeId) => {
    it.each(EXTREMES)(
      'keeps every part inside the envelope at $widthCm × $depthCm × $heightCm',
      (dims) => {
        const parts = buildShape(shape, dims);
        expect(parts.length).toBeGreaterThan(0);
        for (const part of parts) expectInsideEnvelope(part, dims);
      },
    );

    it('fills the whole envelope, so the dimensions measure the piece', () => {
      const dims = { widthCm: 160, depthCm: 60, heightCm: 90 };
      const covered = extent(buildShape(shape, dims));
      expect(covered.widthCm).toBeCloseTo(dims.widthCm);
      expect(covered.depthCm).toBeCloseTo(dims.depthCm);
      expect(covered.heightCm).toBeCloseTo(dims.heightCm);
    });
  });

  it('gives a cabinet one door per ~50 cm of width', () => {
    // 3 doors: 2 dividers, a frame of 4 lines and 3 knobs.
    const threeDoors = buildShape('cabinet', {
      widthCm: 150,
      depthCm: 60,
      heightCm: 200,
    });
    expect(lineCount(threeDoors)).toBe(2 + 4 + 3);
    const twoDoors = buildShape('cabinet', {
      widthCm: 100,
      depthCm: 60,
      heightCm: 200,
    });
    expect(lineCount(twoDoors)).toBe(1 + 4 + 2);
  });

  it('gives a chest one drawer per ~20 cm of height, with two handles when wide', () => {
    // Chest of drawers 100 cm wide: 4 drawers, 3 dividers, frame, 2 handles each.
    const chest = buildShape('drawers', {
      widthCm: 100,
      depthCm: 45,
      heightCm: 90,
    });
    expect(lineCount(chest)).toBe(3 + 4 + 4 * 2);
    // Night stand 50 cm wide: 2 drawers, 1 divider, frame, 1 handle each.
    const nightStand = buildShape('drawers', {
      widthCm: 50,
      depthCm: 40,
      heightCm: 55,
    });
    expect(lineCount(nightStand)).toBe(1 + 4 + 2);
  });

  it('draws the mattress of a bed as a reference, not as part of the piece', () => {
    const parts = buildShape('bed', {
      widthCm: 150,
      depthCm: 205,
      heightCm: 110,
    });
    expect(parts.filter((part) => part.reference)).toHaveLength(1);
    // The headboard is the tallest part and stands at the back.
    const headboard = parts.reduce((a, b) => (b.height > a.height ? b : a));
    expect(headboard.height).toBe(110);
    expect(headboard.y + headboard.depth).toBe(205);
  });

  it('gives a sofa one seat cushion per ~60 cm between the arms', () => {
    const threeSeats = buildShape('sofa', {
      widthCm: 210,
      depthCm: 90,
      heightCm: 85,
    });
    expect(lineCount(threeSeats)).toBe(2);
    const armchair = buildShape('sofa', {
      widthCm: 80,
      depthCm: 85,
      heightCm: 90,
    });
    expect(lineCount(armchair)).toBe(0);
  });

  it('gives a bookcase shelves ~35 cm apart', () => {
    const parts = buildShape('shelf', {
      widthCm: 90,
      depthCm: 35,
      heightCm: 190,
    });
    // Back, plinth, 2 sides, the top board and 5 shelves.
    expect(parts).toHaveLength(4 + 1 + 5);
  });
});

describe('isShapeId', () => {
  it('accepts the seven kinds and rejects anything else', () => {
    for (const shape of SHAPE_IDS) expect(isShapeId(shape)).toBe(true);
    expect(isShapeId('chair')).toBe(false);
    expect(isShapeId('')).toBe(false);
  });
});
