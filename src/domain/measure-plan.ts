/**
 * Geometry of the "plano de medidas" (DISENO.md §2 and §7): a box drawn in
 * cabinet oblique projection, with its width, depth and height dimensions.
 *
 * Cabinet projection (named after cabinetmakers): the front face keeps its
 * true shape, so width and height are drawn at real proportion, and the depth
 * recedes at 30° at half length so it does not look deeper than it is.
 *
 * Only numbers and strings: the SVG is drawn by MeasurePlan.astro and the
 * islands. Coordinates are SVG user units, with y growing downwards.
 */

import type { Dimensions } from './catalog';

export const DEPTH_ANGLE_DEG = 30;
export const DEPTH_RATIO = 0.5;

const ANGLE = (DEPTH_ANGLE_DEG * Math.PI) / 180;
const COS = Math.cos(ANGLE);
const SIN = Math.sin(ANGLE);

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A straight line, ready for <line x1 y1 x2 y2>. */
export interface Segment {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

export interface DimensionLabel {
  readonly x: number;
  /** Vertical center of the text (use dominant-baseline="middle"). */
  readonly y: number;
  readonly text: string;
  readonly anchor: 'start' | 'middle' | 'end';
}

/** One dimension ("cota"): its line, the two extension lines and its label. */
export interface PlanDimension {
  readonly line: Segment;
  readonly extensions: readonly [Segment, Segment];
  readonly label: DimensionLabel;
}

export interface MeasurePlan {
  readonly width: number;
  readonly height: number;
  /** Drawing units per centimeter. */
  readonly scale: number;
  /** The 9 visible edges of the box. */
  readonly edges: readonly Segment[];
  readonly dimensions: {
    readonly width: PlanDimension;
    readonly depth: PlanDimension;
    readonly height: PlanDimension;
  };
}

export interface CanvasOptions {
  readonly width: number;
  readonly height: number;
  /** Empty border around the drawing. Default 8. */
  readonly padding?: number;
  /** Distance from the box to each dimension line. Default 16. */
  readonly offset?: number;
  /** Distance from a dimension line to its label. Default 6. */
  readonly labelGap?: number;
  /** Space reserved for a label such as "400 cm", in drawing units. Default 48 × 16. */
  readonly labelWidth?: number;
  readonly labelHeight?: number;
}

export interface PlanOptions {
  /**
   * The box that sets the scale (usually the largest size of the piece).
   * With it, every size of a piece shares one scale and one anchor, so the
   * drawing grows and shrinks when the visitor changes the size.
   */
  readonly fitTo?: Dimensions;
}

/** Gap between the box and the start of an extension line. */
const EXTENSION_GAP = 3;
/** How far an extension line passes its dimension line. */
const EXTENSION_OVERSHOOT = 4;

/** Unit vector perpendicular to the depth edge, pointing down-right. */
const DEPTH_NORMAL: Point = { x: SIN, y: COS };

export function computeMeasurePlan(
  dimensions: Dimensions,
  canvas: CanvasOptions,
  options: PlanOptions = {},
): MeasurePlan {
  assertPositive(dimensions);
  const layout = resolveLayout(canvas);

  // The reference box: the piece itself, or a larger one to share a scale.
  const reference = options.fitTo
    ? componentMax(dimensions, (assertPositive(options.fitTo), options.fitTo))
    : dimensions;

  const scale = fitScale(reference, layout);
  const origin = anchor(reference, scale, layout);
  const box = projectBox(dimensions, scale, origin);

  return {
    width: canvas.width,
    height: canvas.height,
    scale,
    edges: boxEdges(box),
    dimensions: {
      width: widthDimension(box, dimensions.widthCm, layout),
      depth: depthDimension(box, dimensions.depthCm, layout),
      height: heightDimension(box, dimensions.heightCm, layout),
    },
  };
}

// ── Layout and scale ─────────────────────────────────────────────────────────

type Layout = Required<CanvasOptions>;

function resolveLayout(canvas: CanvasOptions): Layout {
  return {
    padding: 8,
    offset: 16,
    labelGap: 6,
    labelWidth: 48,
    labelHeight: 16,
    ...canvas,
  };
}

/**
 * Extents of the whole drawing around the front-bottom-left corner, for a
 * given scale. Each one is `a·scale + b`, so the largest scale that fits can
 * be solved exactly instead of searched.
 */
function extentTerms(dims: Dimensions, layout: Layout) {
  const depth = dims.depthCm * DEPTH_RATIO;
  const { offset, labelGap, labelWidth, labelHeight } = layout;
  return {
    // Left: height dimension line and its label.
    left: { a: 0, b: offset + labelGap + labelWidth },
    // Right: the box (with the depth extension lines) or the depth label.
    right: [
      {
        a: dims.widthCm + depth * COS,
        b: (offset + EXTENSION_OVERSHOOT) * SIN,
      },
      {
        a: dims.widthCm + (depth * COS) / 2,
        b: (offset + labelGap) * SIN + labelWidth,
      },
    ],
    // Top: the back edge of the box, or the height label of a very low box.
    top: [
      { a: dims.heightCm + depth * SIN, b: 0 },
      { a: dims.heightCm / 2, b: labelHeight / 2 },
    ],
    // Bottom: width dimension line and its label.
    bottom: { a: 0, b: offset + labelGap + labelHeight },
  };
}

function fitScale(dims: Dimensions, layout: Layout): number {
  const terms = extentTerms(dims, layout);
  const availableWidth = layout.width - 2 * layout.padding - terms.left.b;
  const availableHeight = layout.height - 2 * layout.padding - terms.bottom.b;

  const scale = Math.min(
    ...terms.right.map((term) => (availableWidth - term.b) / term.a),
    ...terms.top.map((term) => (availableHeight - term.b) / term.a),
  );
  if (!(scale > 0)) {
    throw new RangeError(
      `The canvas ${layout.width}×${layout.height} is too small for the plan and its labels`,
    );
  }
  return scale;
}

/** Front-bottom-left corner, placed so the reference drawing is centered. */
function anchor(dims: Dimensions, scale: number, layout: Layout): Point {
  const terms = extentTerms(dims, layout);
  const right = Math.max(...terms.right.map((term) => term.a * scale + term.b));
  const top = Math.max(...terms.top.map((term) => term.a * scale + term.b));
  const drawingWidth = terms.left.b + right;
  const drawingHeight = top + terms.bottom.b;
  return {
    x: (layout.width - drawingWidth) / 2 + terms.left.b,
    y: (layout.height - drawingHeight) / 2 + top,
  };
}

// ── The box ──────────────────────────────────────────────────────────────────

/** Front corners (A bottom-left, B bottom-right, C top-right, D top-left) and their back copies. */
interface Box {
  readonly a: Point;
  readonly b: Point;
  readonly c: Point;
  readonly d: Point;
  readonly bBack: Point;
  readonly cBack: Point;
  readonly dBack: Point;
}

function projectBox(dims: Dimensions, scale: number, origin: Point): Box {
  const width = dims.widthCm * scale;
  const height = dims.heightCm * scale;
  const depth = dims.depthCm * DEPTH_RATIO * scale;
  const back = { x: depth * COS, y: -depth * SIN };

  const a = origin;
  const b = { x: a.x + width, y: a.y };
  const c = { x: b.x, y: a.y - height };
  const d = { x: a.x, y: c.y };
  return {
    a,
    b,
    c,
    d,
    bBack: add(b, back),
    cBack: add(c, back),
    dBack: add(d, back),
  };
}

function boxEdges(box: Box): Segment[] {
  const { a, b, c, d, bBack, cBack, dBack } = box;
  return [
    // Front face.
    segment(a, b),
    segment(b, c),
    segment(c, d),
    segment(d, a),
    // Top face.
    segment(d, dBack),
    segment(dBack, cBack),
    segment(c, cBack),
    // Right face.
    segment(b, bBack),
    segment(bBack, cBack),
  ];
}

// ── The three dimensions ─────────────────────────────────────────────────────

function widthDimension(box: Box, cm: number, layout: Layout): PlanDimension {
  const { offset, labelGap, labelHeight } = layout;
  const y = box.a.y + offset;
  return {
    line: segment({ x: box.a.x, y }, { x: box.b.x, y }),
    extensions: [verticalExtension(box.a, y), verticalExtension(box.b, y)],
    label: label(
      { x: (box.a.x + box.b.x) / 2, y: y + labelGap + labelHeight / 2 },
      cm,
      'middle',
    ),
  };
}

function heightDimension(box: Box, cm: number, layout: Layout): PlanDimension {
  const { offset, labelGap } = layout;
  const x = box.a.x - offset;
  return {
    line: segment({ x, y: box.a.y }, { x, y: box.d.y }),
    extensions: [
      segment(
        { x: box.a.x - EXTENSION_GAP, y: box.a.y },
        { x: x - EXTENSION_OVERSHOOT, y: box.a.y },
      ),
      segment(
        { x: box.d.x - EXTENSION_GAP, y: box.d.y },
        { x: x - EXTENSION_OVERSHOOT, y: box.d.y },
      ),
    ],
    label: label({ x: x - labelGap, y: (box.a.y + box.d.y) / 2 }, cm, 'end'),
  };
}

/** Along the bottom edge of the right face, pushed down-right. */
function depthDimension(box: Box, cm: number, layout: Layout): PlanDimension {
  const { offset, labelGap } = layout;
  const start = along(box.b, DEPTH_NORMAL, offset);
  const end = along(box.bBack, DEPTH_NORMAL, offset);
  const middle = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  return {
    line: segment(start, end),
    extensions: [
      segment(
        along(box.b, DEPTH_NORMAL, EXTENSION_GAP),
        along(box.b, DEPTH_NORMAL, offset + EXTENSION_OVERSHOOT),
      ),
      segment(
        along(box.bBack, DEPTH_NORMAL, EXTENSION_GAP),
        along(box.bBack, DEPTH_NORMAL, offset + EXTENSION_OVERSHOOT),
      ),
    ],
    label: label(along(middle, DEPTH_NORMAL, labelGap), cm, 'start'),
  };
}

function verticalExtension(from: Point, lineY: number): Segment {
  return segment(
    { x: from.x, y: from.y + EXTENSION_GAP },
    { x: from.x, y: lineY + EXTENSION_OVERSHOOT },
  );
}

function label(
  at: Point,
  cm: number,
  anchor: DimensionLabel['anchor'],
): DimensionLabel {
  return { x: round(at.x), y: round(at.y), text: `${cm} cm`, anchor };
}

// ── Small helpers ────────────────────────────────────────────────────────────

function assertPositive(dims: Dimensions): void {
  for (const value of [dims.widthCm, dims.depthCm, dims.heightCm]) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new RangeError(`Dimensions must be positive numbers, got ${value}`);
    }
  }
}

function componentMax(first: Dimensions, second: Dimensions): Dimensions {
  return {
    widthCm: Math.max(first.widthCm, second.widthCm),
    depthCm: Math.max(first.depthCm, second.depthCm),
    heightCm: Math.max(first.heightCm, second.heightCm),
  };
}

function add(p: Point, q: Point): Point {
  return { x: p.x + q.x, y: p.y + q.y };
}

function along(p: Point, direction: Point, distance: number): Point {
  return { x: p.x + direction.x * distance, y: p.y + direction.y * distance };
}

function segment(from: Point, to: Point): Segment {
  return {
    x1: round(from.x),
    y1: round(from.y),
    x2: round(to.x),
    y2: round(to.y),
  };
}

/** Two decimals are enough for SVG and keep the markup short. */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}
