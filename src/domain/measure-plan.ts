/**
 * Geometry of the "plano de medidas" (DISENO.md §2 and §7): a box drawn in
 * cabinet oblique projection, with its width, depth and height dimensions.
 *
 * Cabinet projection (named after cabinetmakers): the front face keeps its
 * true shape, so width and height are drawn at real proportion, and the depth
 * recedes at 30° at half length so it does not look deeper than it is.
 *
 * The dimensions measure the envelope (the box that contains the piece). With
 * a `shape`, the silhouette of the piece is drawn inside it (D-34).
 *
 * Only numbers and strings: the SVG is drawn by MeasurePlan.astro and the
 * islands. Coordinates are SVG user units, with y growing downwards.
 */

import type { Dimensions } from './catalog';
import {
  buildShape,
  describeFront,
  type FrontAnnotations,
  type ShapeDetails,
  type ShapeId,
  type ShapePart,
} from './furniture-shape';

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
  /** Oblique terminators at both ends of the line, as in architectural drawings. */
  readonly ticks: readonly [Segment, Segment];
  readonly label: DimensionLabel;
}

/** One part of the silhouette: its three visible faces and its front lines. */
export interface PlanPart {
  readonly front: readonly Point[];
  readonly top: readonly Point[];
  readonly side: readonly Point[];
  /** Doors, drawers, slats… on the front face. */
  readonly lines: readonly Segment[];
  /** A reference that is not part of the piece (e.g. the mattress). */
  readonly reference: boolean;
}

/** A standard door (80 × 210 cm) next to the piece, for human scale. */
export interface PlanDoor {
  /** Bottom-left, top-left, top-right and bottom-right corners. */
  readonly outline: readonly Point[];
  /** The floor line under the door and the piece. */
  readonly floor: Segment;
  /** Where to write "Puerta de 2,10 m" (centered, above the door). */
  readonly label: Point;
}

/** Graphic scale (0 – half – full) at the bottom-left corner. */
export interface PlanScaleBar {
  readonly x: number;
  /** Top of the bar; its labels go above it. */
  readonly y: number;
  readonly length: number;
  readonly lengthCm: number;
}

/** A callout: a dot on the piece, a leader line and the name of the part. */
export interface PlanNote {
  readonly anchor: Point;
  /** Leader line from the dot to the text, as a polyline. */
  readonly leader: readonly Point[];
  readonly label: DimensionLabel;
}

export interface MeasurePlan {
  readonly width: number;
  readonly height: number;
  /** Drawing units per centimeter. */
  readonly scale: number;
  /** The 9 visible edges of the envelope. */
  readonly edges: readonly Segment[];
  /** The silhouette, from back to front (empty without a `shape`). */
  readonly parts: readonly PlanPart[];
  readonly door: PlanDoor | null;
  readonly scaleBar: PlanScaleBar | null;
  readonly dimensions: {
    readonly width: PlanDimension;
    readonly depth: PlanDimension;
    readonly height: PlanDimension;
  };
  /** Chained widths of the front (one per column), between the piece and the total width. */
  readonly chain: readonly PlanDimension[];
  readonly notes: readonly PlanNote[];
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
  /** Kind of piece: draws its silhouette inside the envelope (D-34). */
  readonly shape?: ShapeId | undefined;
  /** Front of a cabinet, lower shelf of a table (D-42). */
  readonly details?: ShapeDetails | undefined;
  /** Draws a standard door next to the piece, for human scale. */
  readonly door?: boolean;
  /** Reserves the bottom-left corner for a graphic scale. */
  readonly scaleBar?: boolean;
  /**
   * Chained dimensions of the front and callouts with leader lines
   * (DISENO.md §7, v2.3): for drawings wide enough to read them.
   */
  readonly annotations?: boolean;
}

/**
 * The canvas of the plan sheet drawn by MeasurePlan.astro (DISENO.md §7).
 * Its tests check every piece of the catalog against it.
 */
export const PLAN_SHEET_CANVAS: CanvasOptions = {
  width: 400,
  height: 260,
  padding: 6,
  offset: 20,
  labelGap: 8,
  labelWidth: 58,
  labelHeight: 20,
};

/** A standard interior door in Colombia, in cm. */
export const DOOR = { widthCm: 80, heightCm: 210, gapCm: 30 } as const;
/** Round lengths offered for the graphic scale, in cm. */
const SCALE_BAR_LENGTHS_CM = [200, 100, 50, 20, 10] as const;
/** The graphic scale takes at most this share of the canvas width. */
const SCALE_BAR_MAX_SHARE = 0.4;

/** Gap between the box and the start of an extension line. */
const EXTENSION_GAP = 3;
/** How far an extension line passes its dimension line. */
const EXTENSION_OVERSHOOT = 4;
/** Half the length of an oblique terminator. */
const TICK_HALF = 5;

/** Gap between the chained dimensions and the total width below them. */
const CHAIN_GAP = 8;
/** Room above the drawing for the callouts. */
const NOTE_SPACE = 26;
/** Leader line: rise and shoulder, and the gap before the text. */
const LEADER_RISE = 14;
const LEADER_SHOULDER = 8;
const NOTE_TEXT_GAP = 3;
/** Rough width of a character of a note, to keep notes apart. */
const NOTE_CHAR_WIDTH = 5.6;
/** A chained segment narrower than this has no room for its figure. */
const MIN_CHAIN_SEGMENT = 34;

/** Unit vector perpendicular to the depth edge, pointing down-right. */
const DEPTH_NORMAL: Point = { x: SIN, y: COS };

export function computeMeasurePlan(
  dimensions: Dimensions,
  canvas: CanvasOptions,
  options: PlanOptions = {},
): MeasurePlan {
  assertPositive(dimensions);
  const front =
    options.annotations && options.shape
      ? describeFront(options.shape, dimensions, options.details)
      : null;
  const layout = resolveLayout(canvas, options, front);

  // The reference box: the piece itself, or a larger one to share a scale.
  const reference = options.fitTo
    ? componentMax(dimensions, (assertPositive(options.fitTo), options.fitTo))
    : dimensions;

  const scale = fitScale(reference, layout);
  const origin = anchor(reference, scale, layout);
  const box = projectBox(dimensions, scale, origin);
  const project = projector(origin, scale);

  return {
    width: canvas.width,
    height: canvas.height,
    scale,
    edges: boxEdges(box),
    parts: options.shape
      ? paintersOrder(
          buildShape(options.shape, dimensions, options.details),
        ).map((part) => projectPart(part, project))
      : [],
    door: options.door ? doorAt(box, scale, layout) : null,
    scaleBar: options.scaleBar ? scaleBarFor(scale, layout) : null,
    dimensions: {
      width: withTicks(widthDimension(box, dimensions.widthCm, layout)),
      depth: withTicks(depthDimension(box, dimensions.depthCm, layout)),
      height: withTicks(heightDimension(box, dimensions.heightCm, layout)),
    },
    chain: front ? chainDimensions(box, front.segments, scale, layout) : [],
    notes: front
      ? placeNotes(
          front.notes.map((note) => ({
            at: project(note.x, note.y, note.z),
            text: note.text,
          })),
          Math.min(box.dBack.y, box.d.y),
          layout,
        )
      : [],
  };
}

// ── Layout and scale ─────────────────────────────────────────────────────────

type Layout = Required<CanvasOptions> & {
  readonly door: boolean;
  readonly scaleBar: boolean;
  /** Room for a row of chained dimensions above the total width. */
  readonly chainSpace: number;
  /** Room above the drawing for the callouts. */
  readonly noteSpace: number;
};

function resolveLayout(
  canvas: CanvasOptions,
  options: PlanOptions,
  front: FrontAnnotations | null,
): Layout {
  const base = {
    padding: 8,
    offset: 16,
    labelGap: 6,
    labelWidth: 48,
    labelHeight: 16,
    ...canvas,
  };
  return {
    ...base,
    door: options.door ?? false,
    scaleBar: options.scaleBar ?? false,
    chainSpace:
      front && front.segments.length > 1
        ? base.labelGap + base.labelHeight + CHAIN_GAP
        : 0,
    noteSpace: front && front.notes.length > 0 ? NOTE_SPACE : 0,
  };
}

/** Height reserved at the bottom for the graphic scale and its labels. */
function scaleBarSpace(layout: Layout): number {
  return layout.scaleBar ? layout.labelHeight + 14 : 0;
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
    // Left: height dimension line and its label, and the door if any.
    left: {
      a: layout.door ? DOOR.widthCm + DOOR.gapCm : 0,
      b: offset + labelGap + labelWidth,
    },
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
      { a: dims.heightCm + depth * SIN, b: layout.noteSpace },
      { a: dims.heightCm / 2, b: labelHeight / 2 },
      // The door and its label.
      ...(layout.door ? [{ a: DOOR.heightCm, b: labelGap + labelHeight }] : []),
    ],
    // Bottom: width dimension line and its label, and the graphic scale.
    bottom: {
      a: 0,
      b:
        offset +
        labelGap +
        labelHeight +
        layout.chainSpace +
        scaleBarSpace(layout),
    },
  };
}

function fitScale(dims: Dimensions, layout: Layout): number {
  const terms = extentTerms(dims, layout);
  const availableWidth = layout.width - 2 * layout.padding - terms.left.b;
  const availableHeight = layout.height - 2 * layout.padding - terms.bottom.b;

  const scale = Math.min(
    ...terms.right.map(
      (term) => (availableWidth - term.b) / (term.a + terms.left.a),
    ),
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
  const left = terms.left.a * scale + terms.left.b;
  const right = Math.max(...terms.right.map((term) => term.a * scale + term.b));
  const top = Math.max(...terms.top.map((term) => term.a * scale + term.b));
  const drawingWidth = left + right;
  const drawingHeight = top + terms.bottom.b;
  return {
    x: (layout.width - drawingWidth) / 2 + left,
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

// ── The silhouette ───────────────────────────────────────────────────────────

type Projector = (x: number, y: number, z: number) => Point;

/** A point in cm (x right, y back, z up) to drawing units. */
function projector(origin: Point, scale: number): Projector {
  return (x, y, z) => {
    const depth = y * DEPTH_RATIO;
    return {
      x: round(origin.x + (x + depth * COS) * scale),
      y: round(origin.y - (z + depth * SIN) * scale),
    };
  };
}

function projectPart(part: ShapePart, project: Projector): PlanPart {
  const { x, y, z, width: w, depth: d, height: h } = part;
  const x2 = x + w;
  const y2 = y + d;
  const z2 = z + h;
  return {
    front: [
      project(x, y, z),
      project(x2, y, z),
      project(x2, y, z2),
      project(x, y, z2),
    ],
    top: [
      project(x, y, z2),
      project(x2, y, z2),
      project(x2, y2, z2),
      project(x, y2, z2),
    ],
    side: [
      project(x2, y, z),
      project(x2, y2, z),
      project(x2, y2, z2),
      project(x2, y, z2),
    ],
    lines: (part.lines ?? []).map((line) =>
      segment(
        project(x + line.x1, y, z + line.z1),
        project(x + line.x2, y, z + line.z2),
      ),
    ),
    reference: part.reference ?? false,
  };
}

/**
 * Painter's algorithm: parts are drawn from back to front, so the near ones
 * cover the far ones. The viewer looks from the front, the right and above,
 * so a part that is behind, to the left of or below another one (with no
 * overlap on that axis) is drawn first. Ties keep the depth of the centers.
 */
export function paintersOrder(parts: readonly ShapePart[]): ShapePart[] {
  const farther = (a: ShapePart, b: ShapePart) =>
    a.y >= b.y + b.depth || a.x + a.width <= b.x || a.z + a.height <= b.z;

  const remaining = [...parts].sort((a, b) => depthOf(b) - depthOf(a));
  const ordered: ShapePart[] = [];
  while (remaining.length > 0) {
    // The farthest part that no remaining part must precede.
    const index = remaining.findIndex((candidate) =>
      remaining.every(
        (other) =>
          other === candidate ||
          !farther(other, candidate) ||
          farther(candidate, other),
      ),
    );
    ordered.push(...remaining.splice(Math.max(index, 0), 1));
  }
  return ordered;
}

/** Distance of a part's center along the viewing direction (larger = farther). */
function depthOf(part: ShapePart): number {
  const cx = part.x + part.width / 2;
  const cy = part.y + part.depth / 2;
  const cz = part.z + part.height / 2;
  return cy - (cx * COS + cz * SIN) * DEPTH_RATIO;
}

// ── Human scale: the door and the graphic scale ──────────────────────────────

function doorAt(box: Box, scale: number, layout: Layout): PlanDoor {
  const { offset, labelGap, labelWidth, labelHeight } = layout;
  const right = box.a.x - offset - labelGap - labelWidth - DOOR.gapCm * scale;
  const left = right - DOOR.widthCm * scale;
  const floorY = box.a.y;
  const topY = floorY - DOOR.heightCm * scale;
  return {
    outline: [
      point(left, floorY),
      point(left, topY),
      point(right, topY),
      point(right, floorY),
    ],
    floor: segment(
      { x: left - offset / 2, y: floorY },
      { x: box.b.x, y: floorY },
    ),
    label: point((left + right) / 2, topY - labelGap - labelHeight / 2),
  };
}

function scaleBarFor(scale: number, layout: Layout): PlanScaleBar {
  const maxLength = layout.width * SCALE_BAR_MAX_SHARE;
  const lengthCm =
    SCALE_BAR_LENGTHS_CM.find((cm) => cm * scale <= maxLength) ??
    SCALE_BAR_LENGTHS_CM[SCALE_BAR_LENGTHS_CM.length - 1];
  return {
    x: layout.padding,
    y: round(layout.height - layout.padding - 4),
    length: round(lengthCm * scale),
    lengthCm,
  };
}

// ── The three dimensions ─────────────────────────────────────────────────────

function widthDimension(box: Box, cm: number, layout: Layout): BareDimension {
  const { offset, labelGap, labelHeight } = layout;
  // Below the chained dimensions, when there are any.
  const y = box.a.y + offset + layout.chainSpace;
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

/** The front's widths, chained on one line between the piece and the total. */
function chainDimensions(
  box: Box,
  segments: readonly number[],
  scale: number,
  layout: Layout,
): PlanDimension[] {
  if (segments.length < 2) return [];
  if (segments.some((cm) => cm * scale < MIN_CHAIN_SEGMENT)) return [];
  const { offset, labelGap, labelHeight } = layout;
  const y = box.a.y + offset;
  let x = box.a.x;
  return segments.map((cm) => {
    const start = x;
    x += cm * scale;
    return withTicks({
      line: segment({ x: start, y }, { x, y }),
      extensions: [
        verticalExtension({ x: start, y: box.a.y }, y),
        verticalExtension({ x, y: box.a.y }, y),
      ],
      label: label(
        { x: (start + x) / 2, y: y + labelGap + labelHeight / 2 },
        cm,
        'middle',
      ),
    });
  });
}

/**
 * Callouts above the drawing: from a dot on the part, a leader rises to the
 * left (or to the right near the left edge) and ends in a short shoulder
 * next to the name. A note that would overlap the previous one is left out.
 */
function placeNotes(
  notes: readonly { at: Point; text: string }[],
  drawingTop: number,
  layout: Layout,
): PlanNote[] {
  const y = drawingTop - LEADER_RISE;
  const placed: PlanNote[] = [];
  let rightmost = -Infinity;
  for (const note of [...notes].sort((a, b) => a.at.x - b.at.x)) {
    const width = note.text.length * NOTE_CHAR_WIDTH;
    const toLeft =
      note.at.x - LEADER_RISE - LEADER_SHOULDER - NOTE_TEXT_GAP - width >=
      Math.max(layout.padding, rightmost);
    const dir = toLeft ? -1 : 1;
    const elbow = { x: note.at.x + dir * LEADER_RISE, y };
    const end = { x: elbow.x + dir * LEADER_SHOULDER, y };
    const textX = end.x + dir * NOTE_TEXT_GAP;
    const left = toLeft ? textX - width : textX;
    const right = toLeft ? textX : textX + width;
    if (left < Math.max(layout.padding, rightmost)) continue;
    if (right > layout.width - layout.padding) continue;
    rightmost = right + NOTE_TEXT_GAP * 2;
    placed.push({
      anchor: point(note.at.x, note.at.y),
      leader: [note.at, elbow, end].map((p) => point(p.x, p.y)),
      label: {
        x: round(textX),
        y: round(y),
        text: note.text,
        anchor: toLeft ? 'end' : 'start',
      },
    });
  }
  return placed;
}

function heightDimension(box: Box, cm: number, layout: Layout): BareDimension {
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
function depthDimension(box: Box, cm: number, layout: Layout): BareDimension {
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

type BareDimension = Omit<PlanDimension, 'ticks'>;

/** Adds a 45° terminator, centered on each end of the dimension line. */
function withTicks(dimension: BareDimension): PlanDimension {
  const { x1, y1, x2, y2 } = dimension.line;
  const length = Math.hypot(x2 - x1, y2 - y1);
  // The line's direction turned 45°, then scaled to half the tick.
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const tx = (ux - uy) * Math.SQRT1_2 * TICK_HALF;
  const ty = (ux + uy) * Math.SQRT1_2 * TICK_HALF;
  const tick = (x: number, y: number) =>
    segment({ x: x - tx, y: y - ty }, { x: x + tx, y: y + ty });
  return { ...dimension, ticks: [tick(x1, y1), tick(x2, y2)] };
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

function point(x: number, y: number): Point {
  return { x: round(x), y: round(y) };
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
