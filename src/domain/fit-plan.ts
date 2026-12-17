/**
 * Geometry of the "¿Me cabe?" drawing (RF-13, DISENO.md §7): the space seen
 * from above, like an architect's floor plan. Walls are thick bands, the
 * piece shows its silhouette from above, the recommended free space is a
 * hatched area and the space is measured with dimension lines.
 *
 * Plan coordinates, in cm: x from the left wall to the right one, y from the
 * back wall towards the room (down in the drawing). Only numbers: FitPlan.tsx
 * draws the SVG.
 */

import type { Dimensions } from './catalog';
import { buildShape, type ShapeDetails, type ShapeId } from './furniture-shape';
import type { Point, Segment } from './measure-plan';
import {
  CHAIR_CM,
  TUCK_CM,
  placeSeats,
  seatReachCm,
  type Seat,
  type SeatingKind,
} from './seating';
import { getRequiredSpace, type Clearance, type Space } from './space-fit';

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface FitPlanLabel {
  readonly x: number;
  /** Vertical center of the text (use dominant-baseline="middle"). */
  readonly y: number;
  readonly text: string;
  readonly anchor: 'start' | 'middle' | 'end';
}

/** A dimension line with oblique ticks. `piece` measures the piece itself. */
export interface FitPlanDimension {
  readonly kind: 'space' | 'piece';
  readonly line: Segment;
  readonly ticks: readonly [Segment, Segment];
  readonly label: FitPlanLabel;
}

export interface FitPlanZone extends Rect {
  /** The free centimeters in this zone, where they fit. */
  readonly label: FitPlanLabel | null;
  /** What the free space is for, under the figure, where it fits. */
  readonly note: FitPlanLabel | null;
}

export interface FitPlan {
  readonly width: number;
  readonly height: number;
  /** Drawing units per centimeter. */
  readonly scale: number;
  /** Filled bands; empty before the customer types the space. */
  readonly walls: readonly Rect[];
  /** Ends of the side walls when the depth is unknown (break lines). */
  readonly breaks: readonly Point[];
  /** The space the piece needs, dashed, before the space is known. */
  readonly needed: Rect | null;
  readonly zones: readonly FitPlanZone[];
  /** The piece seen from above, from the lowest part to the highest. */
  readonly parts: readonly (Rect & { readonly reference: boolean })[];
  /** The chairs or benches around a dining table (D-57), under its top. */
  readonly seats: readonly (Rect & { readonly kind: Seat['kind'] })[];
  /** The parts of the piece that go through the walls. */
  readonly overflow: readonly Rect[];
  readonly dimensions: readonly FitPlanDimension[];
}

export interface FitPlanInput {
  readonly piece: Dimensions;
  readonly shape: ShapeId;
  readonly details?: ShapeDetails;
  readonly clearance: Clearance;
  /** `null` before the customer types the space. */
  readonly space: Space | null;
  /** How a dining table is sat at (D-57); nothing is drawn without it. */
  readonly seating?: SeatingKind | null;
}

export interface FitCanvas {
  readonly width: number;
  readonly height: number;
}

/** Same paper as the measure plan (PLAN_SHEET_CANVAS). */
export const FIT_PLAN_CANVAS: FitCanvas = { width: 400, height: 260 };

/** Wall thickness, in drawing units (not to scale, like a sketch). */
export const WALL = 6;
const PADDING = 6;
const OFFSET = 14;
const LABEL_GAP = 9;
const LABEL_WIDTH = 64;
const LABEL_HEIGHT = 20;
const TICK_HALF = 4;
/** Room drawn past the piece and its free space when the depth is unknown. */
const OPEN_DEPTH_CM = 30;
/** A zone label needs this many drawing units in each direction. */
const MIN_ZONE_LABEL = 16;
/** A zone note needs this height; its width is guessed from its length. */
const MIN_ZONE_NOTE_HEIGHT = 34;
const NOTE_CHAR_WIDTH = 4.6;
const NOTE_GAP = 8;

export function computeFitPlan(
  input: FitPlanInput,
  canvas: FitCanvas = FIT_PLAN_CANVAS,
): FitPlan {
  const { piece, clearance, space } = input;
  const required = getRequiredSpace(piece, clearance);
  const room = space ?? {
    widthCm: required.widthCm,
    depthCm: required.depthCm,
  };

  // Where the piece stands, in plan cm.
  const px = (room.widthCm - piece.widthCm) / 2;
  const py =
    clearance.placement === 'center'
      ? room.depthCm === null
        ? clearance.back
        : (room.depthCm - piece.depthCm) / 2
      : 0;
  const roomDepth =
    room.depthCm ?? py + piece.depthCm + clearance.front + OPEN_DEPTH_CM;

  // Extents of the drawing in cm, and the room for walls and labels.
  const cm = {
    left: Math.min(0, px),
    right: Math.max(room.widthCm, px + piece.widthCm),
    top: Math.min(0, py),
    bottom: Math.max(roomDepth, py + piece.depthCm),
  };
  const overWidth = space !== null && piece.widthCm > space.widthCm;
  const overDepth = space?.depthCm != null && piece.depthCm > space.depthCm;
  const walls = space === null ? 0 : WALL;
  // Before the space is known, a piece that stands against a wall still
  // shows that wall, so the drawing reads as a floor plan.
  const backWall = space === null && clearance.placement === 'wall';
  const margin = {
    top: (backWall ? WALL : walls) + OFFSET + LABEL_GAP + LABEL_HEIGHT,
    right:
      walls +
      (space === null || space.depthCm !== null
        ? OFFSET + LABEL_GAP + LABEL_WIDTH
        : 0),
    bottom: walls + (overWidth ? OFFSET + LABEL_GAP + LABEL_HEIGHT : 0),
    left: walls + (overDepth ? OFFSET + LABEL_GAP + LABEL_WIDTH : 0),
  };
  const usableWidth = canvas.width - 2 * PADDING - margin.left - margin.right;
  const usableHeight = canvas.height - 2 * PADDING - margin.top - margin.bottom;
  const scale = Math.min(
    usableWidth / (cm.right - cm.left),
    usableHeight / (cm.bottom - cm.top),
  );
  if (!(scale > 0)) {
    throw new RangeError('The canvas is too small for the fit plan');
  }

  // Center the drawing on the canvas.
  const drawingWidth =
    margin.left + (cm.right - cm.left) * scale + margin.right;
  const drawingHeight =
    margin.top + (cm.bottom - cm.top) * scale + margin.bottom;
  const originX =
    (canvas.width - drawingWidth) / 2 + margin.left - cm.left * scale;
  const originY =
    (canvas.height - drawingHeight) / 2 + margin.top - cm.top * scale;
  const X = (x: number) => round(originX + x * scale);
  const Y = (y: number) => round(originY + y * scale);
  const rect = (x: number, y: number, width: number, height: number): Rect => ({
    x: X(x),
    y: Y(y),
    width: round(width * scale),
    height: round(height * scale),
  });

  // The recommended free space, cut by the walls.
  const clip = space
    ? {
        left: 0,
        right: space.widthCm,
        top: 0,
        bottom: space.depthCm ?? Infinity,
      }
    : { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity };
  const seating = input.seating ?? null;
  const seatsCm = seating ? placeSeats(piece, seating) : [];
  // How far the seats reach into the free space: at the heads, only where
  // there is a chair; along the table, chairs or benches.
  const reach = {
    side: seatsCm.some((seat) => seat.x < 0) ? CHAIR_CM - TUCK_CM : 0,
    front: seating ? seatReachCm(seating) : 0,
  };
  const zones = freeSpaceZones(piece, clearance, px, py)
    .map((zone) => clipRect(zone, clip))
    .filter((zone): zone is CmRect => zone !== null)
    .map((zone) => {
      // The number goes in the free part of the zone, past the seats.
      const free = pastSeats(zone, reach[zone.side]);
      const drawn = rect(free.x, free.y, free.width, free.height);
      const freeCm = Math.floor(
        zone.side === 'side' ? zone.width : zone.height,
      );
      const fits =
        drawn.width >= MIN_ZONE_LABEL && drawn.height >= MIN_ZONE_LABEL;
      const noteText =
        space === null && zone.side === 'front' && zone.y >= py
          ? clearance.purpose
          : null;
      const withNote =
        fits &&
        zone.labelled &&
        noteText !== null &&
        drawn.height >= MIN_ZONE_NOTE_HEIGHT &&
        noteText.length * NOTE_CHAR_WIDTH <= drawn.width - 8;
      const centerX = round(drawn.x + drawn.width / 2);
      const centerY = drawn.y + drawn.height / 2;
      const label: FitPlanLabel | null =
        fits && zone.labelled
          ? {
              x: centerX,
              y: round(withNote ? centerY - NOTE_GAP / 2 - 2 : centerY),
              text: String(freeCm),
              anchor: 'middle',
            }
          : null;
      const note: FitPlanLabel | null =
        withNote && noteText !== null
          ? {
              x: centerX,
              y: round(centerY + NOTE_GAP),
              text: noteText,
              anchor: 'middle',
            }
          : null;
      return {
        ...rect(zone.x, zone.y, zone.width, zone.height),
        label,
        note,
      };
    });

  // The piece from above: its parts from the lowest top to the highest, so
  // the table top covers the legs. Its front faces the room.
  const parts = buildShape(input.shape, piece, input.details)
    .sort((a, b) => a.z + a.height - (b.z + b.height))
    .map((part) => ({
      ...rect(
        px + part.x,
        py + piece.depthCm - part.y - part.depth,
        part.width,
        part.depth,
      ),
      reference: part.reference ?? false,
    }));

  const seats = seatsCm.map((seat) => ({
    ...rect(px + seat.x, py + seat.y, seat.width, seat.depth),
    kind: seat.kind,
  }));

  // What goes through the walls.
  const overflow: Rect[] = [];
  if (space && overWidth) {
    const extra = (piece.widthCm - space.widthCm) / 2;
    overflow.push(
      rect(px, py, extra, piece.depthCm),
      rect(space.widthCm, py, extra, piece.depthCm),
    );
  }
  if (space?.depthCm != null && overDepth) {
    const below = py + piece.depthCm - space.depthCm;
    overflow.push(rect(px, space.depthCm, piece.widthCm, below));
    if (py < 0) overflow.push(rect(px, py, piece.widthCm, -py));
  }

  // Walls: back, left and right, and the front one when the depth is known.
  const wallRects: Rect[] = [];
  const breaks: Point[] = [];
  if (backWall) {
    const left = X(px - clearance.sides);
    const right = X(px + piece.widthCm + clearance.sides);
    wallRects.push({
      x: left,
      y: Y(0) - WALL,
      width: right - left,
      height: WALL,
    });
  }
  if (space) {
    const left = X(0);
    const right = X(space.widthCm);
    const top = Y(0);
    const bottom = Y(roomDepth);
    wallRects.push(
      {
        x: left - WALL,
        y: top - WALL,
        width: right - left + 2 * WALL,
        height: WALL,
      },
      { x: left - WALL, y: top, width: WALL, height: round(bottom - top) },
      { x: right, y: top, width: WALL, height: round(bottom - top) },
    );
    if (space.depthCm === null) {
      breaks.push(
        { x: round(left - WALL / 2), y: bottom },
        { x: round(right + WALL / 2), y: bottom },
      );
    } else {
      wallRects.push({
        x: left - WALL,
        y: bottom,
        width: right - left + 2 * WALL,
        height: WALL,
      });
    }
  }

  // Dimensions: the space (or the space needed) on top and on the right.
  const dimensions: FitPlanDimension[] = [];
  const boxLeft = space ? X(0) : X(px - clearance.sides);
  const boxRight = space
    ? X(space.widthCm)
    : X(px + piece.widthCm + clearance.sides);
  const boxTop = Y(space ? 0 : py - clearance.back);
  // Above everything, even a piece that goes through the back wall.
  const widthY =
    Math.min(boxTop, Y(cm.top)) - (backWall ? WALL : walls) - OFFSET;
  dimensions.push(
    horizontal('space', boxLeft, boxRight, widthY, room.widthCm, -1),
  );
  if (room.depthCm !== null) {
    const depthX = boxRight + walls + OFFSET;
    dimensions.push(
      vertical('space', depthX, boxTop, Y(room.depthCm), room.depthCm, 1),
    );
  }
  // The piece itself, when it does not fit.
  if (overWidth) {
    const y = Y(cm.bottom) + walls + OFFSET;
    dimensions.push(
      horizontal('piece', X(px), X(px + piece.widthCm), y, piece.widthCm, 1),
    );
  }
  if (overDepth) {
    const x = X(cm.left) - walls - OFFSET;
    dimensions.push(
      vertical('piece', x, Y(py), Y(py + piece.depthCm), piece.depthCm, -1),
    );
  }

  return {
    width: canvas.width,
    height: canvas.height,
    scale: round(scale),
    walls: wallRects.map(roundRect),
    breaks,
    needed:
      space === null
        ? rect(
            px - clearance.sides,
            py - clearance.back,
            required.widthCm,
            required.depthCm,
          )
        : null,
    zones,
    parts,
    seats,
    overflow,
    dimensions,
  };
}

// ── Free space zones ─────────────────────────────────────────────────────────

interface CmRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Which way the free centimeters are measured. */
  readonly side: 'side' | 'front';
  /** Only one zone of each pair carries the number. */
  readonly labelled: boolean;
  /** Which way the zone goes from the piece: -1 left or back, 1 right or front. */
  readonly away: -1 | 1;
}

function freeSpaceZones(
  piece: Dimensions,
  clearance: Clearance,
  px: number,
  py: number,
): CmRect[] {
  const { sides, front, back } = clearance;
  const w = piece.widthCm;
  const d = piece.depthCm;
  const zones: CmRect[] = [];
  if (sides > 0) {
    zones.push(
      {
        x: px - sides,
        y: py,
        width: sides,
        height: d,
        side: 'side',
        labelled: true,
        away: -1,
      },
      {
        x: px + w,
        y: py,
        width: sides,
        height: d,
        side: 'side',
        labelled: false,
        away: 1,
      },
    );
  }
  if (back > 0) {
    zones.push({
      x: px - sides,
      y: py - back,
      width: w + 2 * sides,
      height: back,
      side: 'front',
      labelled: true,
      away: -1,
    });
  }
  if (front > 0) {
    zones.push({
      x: px - sides,
      y: py + d,
      width: w + 2 * sides,
      height: front,
      side: 'front',
      labelled: true,
      away: 1,
    });
  }
  return zones;
}

/** The part of a zone that the seats next to the piece leave free. */
function pastSeats(zone: CmRect, seatReach: number): CmRect {
  const reach = Math.min(
    seatReach,
    zone.side === 'side' ? zone.width : zone.height,
  );
  if (reach <= 0) return zone;
  if (zone.side === 'side') {
    return {
      ...zone,
      x: zone.away === 1 ? zone.x + reach : zone.x,
      width: zone.width - reach,
    };
  }
  return {
    ...zone,
    y: zone.away === 1 ? zone.y + reach : zone.y,
    height: zone.height - reach,
  };
}

function clipRect(
  zone: CmRect,
  bounds: { left: number; right: number; top: number; bottom: number },
): CmRect | null {
  const left = Math.max(zone.x, bounds.left);
  const right = Math.min(zone.x + zone.width, bounds.right);
  const top = Math.max(zone.y, bounds.top);
  const bottom = Math.min(zone.y + zone.height, bounds.bottom);
  if (right - left <= 0 || bottom - top <= 0) return null;
  return {
    ...zone,
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  };
}

// ── Dimension lines ──────────────────────────────────────────────────────────

/** `side` -1 puts the label above the line, 1 below it. */
function horizontal(
  kind: FitPlanDimension['kind'],
  x1: number,
  x2: number,
  y: number,
  cm: number,
  side: -1 | 1,
): FitPlanDimension {
  return {
    kind,
    line: { x1: round(x1), y1: round(y), x2: round(x2), y2: round(y) },
    ticks: [tick(x1, y), tick(x2, y)],
    label: {
      x: round((x1 + x2) / 2),
      y: round(y + side * (LABEL_GAP + LABEL_HEIGHT / 2 - 2)),
      text: `${cm} cm`,
      anchor: 'middle',
    },
  };
}

/** `side` 1 puts the label right of the line, -1 left of it. */
function vertical(
  kind: FitPlanDimension['kind'],
  x: number,
  y1: number,
  y2: number,
  cm: number,
  side: -1 | 1,
): FitPlanDimension {
  return {
    kind,
    line: { x1: round(x), y1: round(y1), x2: round(x), y2: round(y2) },
    ticks: [tick(x, y1), tick(x, y2)],
    label: {
      x: round(x + side * LABEL_GAP),
      y: round((y1 + y2) / 2),
      text: `${cm} cm`,
      anchor: side === 1 ? 'start' : 'end',
    },
  };
}

/** An oblique terminator at 45°, as in the measure plan. */
function tick(x: number, y: number): Segment {
  return {
    x1: round(x - TICK_HALF),
    y1: round(y + TICK_HALF),
    x2: round(x + TICK_HALF),
    y2: round(y - TICK_HALF),
  };
}

function roundRect(r: Rect): Rect {
  return {
    x: round(r.x),
    y: round(r.y),
    width: round(r.width),
    height: round(r.height),
  };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
