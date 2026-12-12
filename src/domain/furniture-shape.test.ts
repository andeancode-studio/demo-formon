import { describe, expect, it } from 'vitest';
import type { Dimensions } from './catalog';
import {
  SHAPE_IDS,
  buildShape,
  describeFront,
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
    // Each door: its outline (4 lines) and a knob.
    const threeDoors = buildShape('cabinet', {
      widthCm: 150,
      depthCm: 60,
      heightCm: 200,
    });
    expect(lineCount(threeDoors)).toBe(3 * (4 + 1));
    const twoDoors = buildShape('cabinet', {
      widthCm: 100,
      depthCm: 60,
      heightCm: 200,
    });
    expect(lineCount(twoDoors)).toBe(2 * (4 + 1));
  });

  describe('front of a cabinet (D-42)', () => {
    const sideboard = { widthCm: 160, depthCm: 45, heightCm: 85 };
    const tvUnit = { widthCm: 160, depthCm: 45, heightCm: 55 };
    // The knob is the last line of a door (after its outline).
    const knobX = (part: ShapePart) => {
      const knob = part.lines?.at(-1);
      if (!knob) throw new Error('no knob');
      return knob.x1;
    };
    const bodyColumns = (parts: readonly ShapePart[], height: number) =>
      parts.filter((part) => part.z > 0 && part.height > height * 0.5);

    it('draws two doors and a column of three drawers (the sideboard)', () => {
      const parts = buildShape('cabinet', sideboard, {
        front: ['door', 'door', { drawers: 3 }],
      });
      const [left, right, drawers] = bodyColumns(parts, 85);
      if (!left || !right || !drawers) throw new Error('missing columns');
      // Three columns of the same width.
      expect(left.width).toBeCloseTo(160 / 3);
      expect(drawers.x).toBeCloseTo((160 * 2) / 3);
      // The pair of doors opens from the middle: the knobs meet.
      expect(knobX(left)).toBeGreaterThan(left.width / 2);
      expect(knobX(right)).toBeLessThan(right.width / 2);
      // Drawers: outline, 2 dividers and one handle each (narrow column).
      expect(drawers.lines).toHaveLength(4 + 2 + 3);
    });

    it('draws an open niche between two doors (the TV unit)', () => {
      const parts = buildShape('cabinet', tvUnit, {
        front: ['door', 'open', 'door'],
      });
      const doors = parts.filter((part) => (part.lines?.length ?? 0) > 0);
      expect(doors).toHaveLength(2);
      const [left, right] = doors;
      if (!left || !right) throw new Error('missing doors');
      // Single doors have the knob on the side nearer the center.
      expect(knobX(left)).toBeGreaterThan(left.width / 2);
      expect(knobX(right)).toBeLessThan(right.width / 2);
      // The niche has a back panel at the back and a shelf at mid height.
      const niche = parts.filter(
        (part) => part.x > left.x + left.width - 1e-9 && part.x < right.x,
      );
      expect(niche.some((part) => part.y + part.depth === 45)).toBe(true);
      const shelf = niche.find(
        (part) => part.width > part.height && part.z > 20,
      );
      expect(shelf).toBeDefined();
    });

    it('keeps every column inside the envelope at extreme sizes', () => {
      const front = [
        'open',
        { drawers: 8 },
        'door',
        'open',
        'door',
        'door',
      ] as const;
      for (const dims of EXTREMES) {
        for (const part of buildShape('cabinet', dims, { front })) {
          expectInsideEnvelope(part, dims);
        }
      }
    });

    it('ignores an empty front and uses the doors per width', () => {
      expect(buildShape('cabinet', sideboard, { front: [] })).toEqual(
        buildShape('cabinet', sideboard),
      );
    });
  });

  it('adds a lower shelf between the legs of a table that has one', () => {
    const coffee = { widthCm: 110, depthCm: 60, heightCm: 42 };
    const plain = buildShape('table', coffee);
    const withShelf = buildShape('table', coffee, { lowerShelf: true });
    expect(withShelf).toHaveLength(plain.length + 1);
    const shelf = withShelf.find((part) => !plain.includes(part));
    for (const part of withShelf) expectInsideEnvelope(part, coffee);
    const extra = withShelf.filter(
      (part) => part.z > 0 && part.z < 15 && part.width > 50,
    );
    expect(extra).toHaveLength(1);
    expect(shelf).toBeDefined();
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

describe('describeFront', () => {
  const size = { widthCm: 160, depthCm: 45, heightCm: 85 };

  it('splits a cabinet front in whole cm that add up to the width', () => {
    const { segments } = describeFront('cabinet', size, {
      front: ['door', 'door', { drawers: 3 }],
    });
    expect(segments).toEqual([53, 53, 54]);
    expect(segments.reduce((a, b) => a + b, 0)).toBe(160);
  });

  it('names the first door, niche and drawers of a cabinet', () => {
    const { notes } = describeFront('cabinet', size, {
      front: ['door', 'open', 'door', { drawers: 2 }],
    });
    expect(notes.map((note) => note.text)).toEqual([
      'puerta',
      'nicho',
      'cajones',
    ]);
  });

  it('a cabinet without a front has one door per ~50 cm', () => {
    expect(describeFront('cabinet', size).segments).toHaveLength(3);
    expect(describeFront('cabinet', { ...size, widthCm: 50 }).segments).toEqual(
      [],
    );
  });

  it('names one part of the other kinds, and none of a sofa or bench', () => {
    const name = (shape: ShapeId) =>
      describeFront(shape, size).notes.map((note) => note.text);
    expect(name('drawers')).toEqual(['cajones']);
    expect(name('shelf')).toEqual(['entrepaño']);
    expect(name('table')).toEqual(['tablero']);
    expect(name('bed')).toEqual(['cabecero']);
    expect(name('sofa')).toEqual([]);
    expect(name('bench')).toEqual([]);
  });

  it('puts every note on the piece', () => {
    for (const shape of SHAPE_IDS) {
      for (const note of describeFront(shape, size).notes) {
        expect(note.x).toBeGreaterThanOrEqual(0);
        expect(note.x).toBeLessThanOrEqual(size.widthCm);
        expect(note.z).toBeGreaterThan(0);
        expect(note.z).toBeLessThanOrEqual(size.heightCm);
      }
    }
  });
});
