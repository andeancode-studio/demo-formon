import { describe, expect, it } from 'vitest';
import type { Dimensions } from './catalog';
import {
  DEPTH_ANGLE_DEG,
  DEPTH_RATIO,
  computeMeasurePlan,
  paintersOrder,
  type CanvasOptions,
  type MeasurePlan,
  type PlanDimension,
} from './measure-plan';

const CANVAS: CanvasOptions = { width: 360, height: 270 };
const SIX_SEATS: Dimensions = { widthCm: 180, depthCm: 90, heightCm: 76 };
const EIGHT_SEATS: Dimensions = { widthCm: 220, depthCm: 100, heightCm: 76 };

/** Rounding to two decimals can move a point by up to 0.005. */
const TOLERANCE = 0.01;

const PADDING = 8;

interface LabelSize {
  readonly labelWidth: number;
  readonly labelHeight: number;
}
const DEFAULT_LABEL: LabelSize = { labelWidth: 48, labelHeight: 16 };

function dimensionsOf(plan: MeasurePlan): PlanDimension[] {
  return [plan.dimensions.width, plan.dimensions.depth, plan.dimensions.height];
}

/** Every point drawn, including the box each label may cover. */
function allPoints(
  plan: MeasurePlan,
  { labelWidth, labelHeight }: LabelSize = DEFAULT_LABEL,
): { x: number; y: number }[] {
  const segments = [
    ...plan.edges,
    ...dimensionsOf(plan).flatMap((d) => [d.line, ...d.extensions]),
  ];
  const linePoints = segments.flatMap((s) => [
    { x: s.x1, y: s.y1 },
    { x: s.x2, y: s.y2 },
  ]);
  const labelCorners = dimensionsOf(plan).flatMap(({ label }) => {
    const left =
      label.anchor === 'start'
        ? label.x
        : label.anchor === 'end'
          ? label.x - labelWidth
          : label.x - labelWidth / 2;
    return [
      { x: left, y: label.y - labelHeight / 2 },
      { x: left + labelWidth, y: label.y + labelHeight / 2 },
    ];
  });
  return [...linePoints, ...labelCorners];
}

function expectInsideCanvas(
  plan: MeasurePlan,
  padding = PADDING,
  label: LabelSize = DEFAULT_LABEL,
) {
  for (const point of allPoints(plan, label)) {
    expect(point.x).toBeGreaterThanOrEqual(padding - TOLERANCE);
    expect(point.x).toBeLessThanOrEqual(plan.width - padding + TOLERANCE);
    expect(point.y).toBeGreaterThanOrEqual(padding - TOLERANCE);
    expect(point.y).toBeLessThanOrEqual(plan.height - padding + TOLERANCE);
  }
}

/** Front face: edges 0 (bottom) and 1 (right). */
function frontFace(plan: MeasurePlan) {
  const [bottom, right] = plan.edges;
  if (!bottom || !right) throw new Error('missing edges');
  return {
    left: bottom.x1,
    bottom: bottom.y1,
    width: bottom.x2 - bottom.x1,
    height: right.y1 - right.y2,
  };
}

/** Edge 7 goes from the front-bottom-right corner to the back. */
function depthEdge(plan: MeasurePlan) {
  const edge = plan.edges[7];
  if (!edge) throw new Error('missing depth edge');
  return { dx: edge.x2 - edge.x1, dy: edge.y2 - edge.y1 };
}

describe('computeMeasurePlan', () => {
  const plan = computeMeasurePlan(SIX_SEATS, CANVAS);

  it('returns the canvas size and the 9 visible edges', () => {
    expect(plan.width).toBe(360);
    expect(plan.height).toBe(270);
    expect(plan.edges).toHaveLength(9);
  });

  it('draws the front face in true proportion (width : height)', () => {
    const front = frontFace(plan);
    expect(front.width / front.height).toBeCloseTo(180 / 76, 2);
    expect(front.width).toBeCloseTo(180 * plan.scale, 1);
  });

  it('draws the depth at 30° and at half length (cabinet projection)', () => {
    const { dx, dy } = depthEdge(plan);
    expect(DEPTH_ANGLE_DEG).toBe(30);
    expect(DEPTH_RATIO).toBe(0.5);
    expect(Math.hypot(dx, dy)).toBeCloseTo(90 * 0.5 * plan.scale, 1);
    expect((Math.atan2(-dy, dx) * 180) / Math.PI).toBeCloseTo(30, 0);
  });

  it('labels the three dimensions in centimeters', () => {
    expect(dimensionsOf(plan).map((d) => d.label.text)).toEqual([
      '180 cm',
      '90 cm',
      '76 cm',
    ]);
  });

  it('places the width below, the height to the left and the depth to the right', () => {
    const front = frontFace(plan);
    const { width, height, depth } = plan.dimensions;
    expect(width.line.y1).toBeGreaterThan(front.bottom);
    expect(width.line.x2 - width.line.x1).toBeCloseTo(front.width, 1);
    expect(height.line.x1).toBeLessThan(front.left);
    expect(height.line.y1 - height.line.y2).toBeCloseTo(front.height, 1);
    expect(depth.label.x).toBeGreaterThan(front.left + front.width);
    expect([
      width.label.anchor,
      depth.label.anchor,
      height.label.anchor,
    ]).toEqual(['middle', 'start', 'end']);
  });

  it('keeps everything inside the canvas, labels included', () => {
    expectInsideCanvas(plan);
  });

  it('uses all the room it has in at least one direction', () => {
    const points = allPoints(plan);
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const usedWidth = Math.max(...xs) - Math.min(...xs);
    const usedHeight = Math.max(...ys) - Math.min(...ys);
    const fillsWidth = Math.abs(usedWidth - (360 - 2 * PADDING)) < 0.1;
    const fillsHeight = Math.abs(usedHeight - (270 - 2 * PADDING)) < 0.1;
    expect(fillsWidth || fillsHeight).toBe(true);
  });

  it('accepts custom layout options', () => {
    const custom = computeMeasurePlan(SIX_SEATS, {
      ...CANVAS,
      padding: 20,
      offset: 10,
      labelGap: 4,
      labelWidth: 40,
      labelHeight: 12,
    });
    expect(
      custom.dimensions.width.line.y1 - frontFace(custom).bottom,
    ).toBeCloseTo(10, 1);
    expectInsideCanvas(custom, 20, { labelWidth: 40, labelHeight: 12 });
  });
});

describe('computeMeasurePlan: extreme measures (20 and 400 cm)', () => {
  const extremes: Dimensions[] = [
    { widthCm: 20, depthCm: 20, heightCm: 20 },
    { widthCm: 400, depthCm: 400, heightCm: 400 },
    { widthCm: 400, depthCm: 20, heightCm: 20 },
    { widthCm: 20, depthCm: 400, heightCm: 20 },
    { widthCm: 20, depthCm: 20, heightCm: 400 },
    { widthCm: 400, depthCm: 400, heightCm: 20 },
  ];

  it.each(extremes)(
    '%o stays inside a phone-sized canvas and keeps its proportions',
    (dims) => {
      const plan = computeMeasurePlan(dims, { width: 320, height: 240 });
      expectInsideCanvas(plan);
      const front = frontFace(plan);
      expect(front.width / front.height).toBeCloseTo(
        dims.widthCm / dims.heightCm,
        1,
      );
    },
  );

  it('draws a cube of 20 cm and one of 400 cm at the same size (each fits alone)', () => {
    const small = computeMeasurePlan(extremes[0] as Dimensions, CANVAS);
    const large = computeMeasurePlan(extremes[1] as Dimensions, CANVAS);
    expect(frontFace(small).width).toBeCloseTo(frontFace(large).width, 1);
  });
});

describe('computeMeasurePlan: fitTo (one scale for every size of a piece)', () => {
  const fitTo = EIGHT_SEATS;
  const six = computeMeasurePlan(SIX_SEATS, CANVAS, { fitTo });
  const eight = computeMeasurePlan(EIGHT_SEATS, CANVAS, { fitTo });

  it('shares the scale and the front-bottom-left corner', () => {
    expect(six.scale).toBe(eight.scale);
    expect(frontFace(six).left).toBe(frontFace(eight).left);
    expect(frontFace(six).bottom).toBe(frontFace(eight).bottom);
  });

  it('draws the smaller size smaller, in real relation to the larger one', () => {
    expect(frontFace(six).width / frontFace(eight).width).toBeCloseTo(
      180 / 220,
      2,
    );
    expectInsideCanvas(six);
  });

  it('matches the plan without fitTo for the largest size', () => {
    expect(eight).toEqual(computeMeasurePlan(EIGHT_SEATS, CANVAS));
  });

  it('still fits when the measure is larger than fitTo (typed custom measures)', () => {
    const typed = { widthCm: 400, depthCm: 120, heightCm: 90 };
    const plan = computeMeasurePlan(typed, CANVAS, { fitTo });
    expectInsideCanvas(plan);
    expect(plan.scale).toBeLessThan(eight.scale);
  });
});

describe('computeMeasurePlan: invalid input', () => {
  it.each([
    { widthCm: 0, depthCm: 90, heightCm: 76 },
    { widthCm: 180, depthCm: -1, heightCm: 76 },
    { widthCm: 180, depthCm: 90, heightCm: Number.NaN },
  ])('rejects %o', (dims) => {
    expect(() => computeMeasurePlan(dims, CANVAS)).toThrow(RangeError);
  });

  it('rejects an invalid fitTo', () => {
    expect(() =>
      computeMeasurePlan(SIX_SEATS, CANVAS, {
        fitTo: { widthCm: 0, depthCm: 0, heightCm: 0 },
      }),
    ).toThrow(RangeError);
  });

  it('rejects a canvas too small for the labels', () => {
    expect(() =>
      computeMeasurePlan(SIX_SEATS, { width: 80, height: 60 }),
    ).toThrow(/too small/);
  });
});

describe('computeMeasurePlan: silhouette (D-34)', () => {
  const TABLE = { ...SIX_SEATS };

  it('has no parts without a shape, and the same envelope with one', () => {
    const plain = computeMeasurePlan(TABLE, CANVAS);
    const shaped = computeMeasurePlan(TABLE, CANVAS, { shape: 'table' });
    expect(plain.parts).toEqual([]);
    expect(shaped.edges).toEqual(plain.edges);
    expect(shaped.dimensions).toEqual(plain.dimensions);
  });

  it('projects every part of the shape, with three faces of four corners', () => {
    const plan = computeMeasurePlan(TABLE, CANVAS, { shape: 'table' });
    // 4 legs, 2 apron boards and the top.
    expect(plan.parts).toHaveLength(7);
    for (const part of plan.parts) {
      expect(part.front).toHaveLength(4);
      expect(part.top).toHaveLength(4);
      expect(part.side).toHaveLength(4);
    }
  });

  it('keeps the silhouette inside the envelope', () => {
    const plan = computeMeasurePlan(TABLE, CANVAS, { shape: 'table' });
    const xs = plan.edges.flatMap((e) => [e.x1, e.x2]);
    const ys = plan.edges.flatMap((e) => [e.y1, e.y2]);
    for (const part of plan.parts) {
      for (const p of [...part.front, ...part.top, ...part.side]) {
        expect(p.x).toBeGreaterThanOrEqual(Math.min(...xs) - TOLERANCE);
        expect(p.x).toBeLessThanOrEqual(Math.max(...xs) + TOLERANCE);
        expect(p.y).toBeGreaterThanOrEqual(Math.min(...ys) - TOLERANCE);
        expect(p.y).toBeLessThanOrEqual(Math.max(...ys) + TOLERANCE);
      }
    }
  });

  it('draws the table from back to front: back legs first, the top last', () => {
    const plan = computeMeasurePlan(TABLE, CANVAS, { shape: 'table' });
    const lowestY = (points: readonly { y: number }[]) =>
      Math.max(...points.map((p) => p.y));
    const floorY = frontFace(plan).bottom;
    // Back legs stand on the floor further back, so higher on the drawing.
    for (const backLeg of plan.parts.slice(0, 2)) {
      expect(lowestY(backLeg.front)).toBeLessThan(floorY - TOLERANCE);
    }
    // The top is last and its upper face reaches the top of the envelope.
    const top = plan.parts.at(-1);
    if (!top) throw new Error('missing top');
    const envelopeTop = Math.min(...plan.edges.flatMap((e) => [e.y1, e.y2]));
    expect(Math.min(...top.top.map((p) => p.y))).toBeCloseTo(envelopeTop, 1);
  });

  it('marks the mattress of a bed as a reference', () => {
    const plan = computeMeasurePlan(
      { widthCm: 150, depthCm: 205, heightCm: 110 },
      CANVAS,
      { shape: 'bed' },
    );
    expect(plan.parts.filter((part) => part.reference)).toHaveLength(1);
  });
});

describe('paintersOrder', () => {
  const part = (x: number, y: number, z: number) => ({
    x,
    y,
    z,
    width: 10,
    depth: 10,
    height: 10,
  });

  it('draws parts behind, to the left of and below the others first', () => {
    const front = part(0, 0, 0);
    const behind = part(0, 20, 0);
    const right = part(20, 0, 0);
    const above = part(0, 0, 20);
    const order = paintersOrder([above, right, front, behind]);
    const position = (p: typeof front) => order.indexOf(p);
    expect(position(behind)).toBe(0);
    expect(position(front)).toBeLessThan(position(right));
    expect(position(front)).toBeLessThan(position(above));
  });

  it('still returns every part when two of them overlap', () => {
    const a = part(0, 0, 0);
    const b = part(5, 5, 5);
    expect(paintersOrder([a, b])).toHaveLength(2);
  });
});

describe('computeMeasurePlan: human scale', () => {
  it('reserves the bottom-left corner for a graphic scale of a round length', () => {
    const plan = computeMeasurePlan(SIX_SEATS, CANVAS, {
      scaleBar: true,
      fitTo: EIGHT_SEATS,
    });
    const bar = plan.scaleBar;
    expect(bar).not.toBeNull();
    if (!bar) return;
    expect([200, 100, 50, 20, 10]).toContain(bar.lengthCm);
    expect(bar.length).toBeCloseTo(bar.lengthCm * plan.scale, 1);
    expect(bar.length).toBeLessThanOrEqual(CANVAS.width * 0.4);
    expect(bar.y).toBeLessThanOrEqual(CANVAS.height - PADDING);
    // The width label stays above the bar and its labels.
    expect(plan.dimensions.width.label.y + 8).toBeLessThan(bar.y - 16);
    expectInsideCanvas(plan);
  });

  it('uses the shortest scale for a tiny piece', () => {
    const plan = computeMeasurePlan(
      { widthCm: 20, depthCm: 20, heightCm: 20 },
      CANVAS,
      { scaleBar: true },
    );
    expect(plan.scaleBar?.lengthCm).toBe(10);
  });

  it('draws a door of 80 × 210 cm on the floor, left of the height label', () => {
    const plan = computeMeasurePlan(SIX_SEATS, CANVAS, { door: true });
    const door = plan.door;
    expect(door).not.toBeNull();
    if (!door) return;
    const [bottomLeft, topLeft, topRight] = door.outline;
    if (!bottomLeft || !topLeft || !topRight)
      throw new Error('missing corners');
    expect(bottomLeft.y - topLeft.y).toBeCloseTo(210 * plan.scale, 1);
    expect(topRight.x - topLeft.x).toBeCloseTo(80 * plan.scale, 1);
    expect(bottomLeft.y).toBe(frontFace(plan).bottom);
    expect(topRight.x).toBeLessThan(plan.dimensions.height.label.x - 48);
    expect(door.label.y).toBeLessThan(topLeft.y);
    expect(door.label.y).toBeGreaterThanOrEqual(PADDING);
    expect(door.outline.every((p) => p.x >= PADDING - TOLERANCE)).toBe(true);
  });

  it('makes the drawing smaller to fit the door', () => {
    const plain = computeMeasurePlan(SIX_SEATS, CANVAS);
    const withDoor = computeMeasurePlan(SIX_SEATS, CANVAS, { door: true });
    expect(withDoor.scale).toBeLessThan(plain.scale);
    expect(plain.door).toBeNull();
    expect(plain.scaleBar).toBeNull();
  });
});

describe('computeMeasurePlan: dimension terminators', () => {
  it('crosses both ends of every dimension line with a 45° tick', () => {
    const plan = computeMeasurePlan(SIX_SEATS, CANVAS);
    for (const dimension of dimensionsOf(plan)) {
      const { line, ticks } = dimension;
      const ends = [
        { x: line.x1, y: line.y1 },
        { x: line.x2, y: line.y2 },
      ];
      ticks.forEach((tick, index) => {
        const end = ends[index];
        if (!end) throw new Error('missing end');
        // Centered on the end of the line.
        expect((tick.x1 + tick.x2) / 2).toBeCloseTo(end.x, 1);
        expect((tick.y1 + tick.y2) / 2).toBeCloseTo(end.y, 1);
        // At 45° from the line.
        const lineAngle = Math.atan2(line.y2 - line.y1, line.x2 - line.x1);
        const tickAngle = Math.atan2(tick.y2 - tick.y1, tick.x2 - tick.x1);
        expect(Math.abs(tickAngle - lineAngle)).toBeCloseTo(Math.PI / 4, 2);
      });
    }
  });
});

describe('computeMeasurePlan: chained dimensions and callouts (v2.3)', () => {
  const sideboard: Dimensions = { widthCm: 160, depthCm: 45, heightCm: 85 };
  const front = ['door', 'door', { drawers: 3 }] as const;
  const annotated = computeMeasurePlan(sideboard, CANVAS, {
    shape: 'cabinet',
    details: { front },
    annotations: true,
  });

  it('adds nothing unless asked', () => {
    const plain = computeMeasurePlan(sideboard, CANVAS, {
      shape: 'cabinet',
      details: { front },
    });
    expect(plain.chain).toEqual([]);
    expect(plain.notes).toEqual([]);
  });

  it('chains the width of each column between the piece and the total', () => {
    expect(annotated.chain.map((dim) => dim.label.text)).toEqual([
      '53 cm',
      '53 cm',
      '54 cm',
    ]);
    const chainY = annotated.chain[0]?.line.y1 ?? 0;
    const totalY = annotated.dimensions.width.line.y1;
    expect(chainY).toBeLessThan(totalY);
    // The chain runs from the left edge to the right edge of the piece.
    expect(annotated.chain[0]?.line.x1).toBeCloseTo(
      annotated.dimensions.width.line.x1,
      1,
    );
    expect(annotated.chain.at(-1)?.line.x2).toBeCloseTo(
      annotated.dimensions.width.line.x2,
      1,
    );
  });

  it('names one column of each kind, above the drawing and inside the canvas', () => {
    expect(annotated.notes.map((note) => note.label.text)).toEqual([
      'puerta',
      'cajones',
    ]);
    const top = Math.min(
      ...annotated.parts.flatMap((part) => part.top.map((p) => p.y)),
    );
    for (const note of annotated.notes) {
      expect(note.label.y).toBeLessThan(top);
      expect(note.label.x).toBeGreaterThan(0);
      expect(note.label.x).toBeLessThan(CANVAS.width);
      expect(note.leader[0]).toEqual(note.anchor);
    }
  });

  it('leaves the chain out when a column is too narrow for its figure', () => {
    const narrow = computeMeasurePlan(
      { widthCm: 120, depthCm: 40, heightCm: 180 },
      CANVAS,
      {
        shape: 'cabinet',
        details: { front: ['door', 'door', 'door', 'door', 'door', 'door'] },
        annotations: true,
      },
    );
    expect(narrow.chain).toEqual([]);
  });

  it('has no chain for a front that is not divided', () => {
    const table = computeMeasurePlan(SIX_SEATS, CANVAS, {
      shape: 'table',
      annotations: true,
    });
    expect(table.chain).toEqual([]);
    expect(table.notes.map((note) => note.label.text)).toEqual(['tablero']);
  });
});
