/**
 * Silhouettes of the measure plan (D-34): each kind of piece is a parametric
 * model made of boxes ("parts") in centimeters, built for any width, depth
 * and height. measure-plan.ts projects them like the envelope.
 *
 * Axes, in cm: x from the left side to the right, y from the front to the
 * back, z from the floor up. Every part stays inside the envelope
 * (0..width, 0..depth, 0..height), because the dimensions measure it.
 */

import type { Dimensions } from './catalog';

export const SHAPE_IDS = [
  'table',
  'cabinet',
  'drawers',
  'bed',
  'sofa',
  'bench',
  'shelf',
] as const;
export type ShapeId = (typeof SHAPE_IDS)[number];

export const isShapeId = (value: string): value is ShapeId =>
  (SHAPE_IDS as readonly string[]).includes(value);

/** A line on the front face of a part, relative to its front-bottom-left corner. */
export interface FrontLine {
  readonly x1: number;
  readonly z1: number;
  readonly x2: number;
  readonly z2: number;
}

export interface ShapePart {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  /** Doors, drawers, slats: lines drawn on the front face. */
  readonly lines?: readonly FrontLine[];
  /** Drawn as a reference only (dashed), e.g. the mattress of a bed. */
  readonly reference?: boolean;
}

// ── Composition from the data (D-42) ─────────────────────────────────────────

/** A column of a cabinet's front: a door, an open niche or a stack of drawers. */
export type FrontColumn = 'door' | 'open' | { readonly drawers: number };

export const MAX_FRONT_COLUMNS = 6;
export const MAX_DRAWERS_PER_COLUMN = 8;

/**
 * Optional details of a piece that the kind alone does not tell, so the plan
 * matches the images: the front of a cabinet and the lower shelf of a table.
 */
export interface ShapeDetails {
  /** Columns of a cabinet's front, left to right, all the same width. */
  readonly front?: readonly FrontColumn[] | undefined;
  /** A table with a shelf between its legs (e.g. the coffee table). */
  readonly lowerShelf?: boolean | undefined;
}

type ShapeBuilder = (dims: Dimensions, details: ShapeDetails) => ShapePart[];

const BUILDERS: Readonly<Record<ShapeId, ShapeBuilder>> = {
  table,
  cabinet,
  drawers,
  bed,
  sofa,
  bench,
  shelf,
};

/** The parts of a piece of the given kind and size. */
export function buildShape(
  shape: ShapeId,
  dims: Dimensions,
  details: ShapeDetails = {},
): ShapePart[] {
  return BUILDERS[shape](dims, details);
}

// ── What the drawing writes on the front (DISENO.md §7, v2.3) ───────────────

/** A callout: a point of the piece (cm, like ShapePart) and its name. */
export interface FrontNote {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly text: string;
}

export interface FrontAnnotations {
  /**
   * Widths along the front, left to right, in whole cm that add up to the
   * width: the chained dimensions (one per column of a cabinet). Empty when
   * the front is not divided.
   */
  readonly segments: readonly number[];
  readonly notes: readonly FrontNote[];
}

/** The chained widths and the callouts of a piece, for its measure plan. */
export function describeFront(
  shape: ShapeId,
  dims: Dimensions,
  details: ShapeDetails = {},
): FrontAnnotations {
  const { widthCm: w, depthCm: d, heightCm: h } = dims;
  switch (shape) {
    case 'cabinet': {
      const columns = cabinetColumns(w, details.front);
      const columnWidth = w / columns.length;
      const legHeight = Math.min(10, h * 0.12);
      const bodyHeight = h - legHeight - Math.min(3, h * 0.05);
      const names: Readonly<Record<string, string>> = {
        door: 'puerta',
        open: 'nicho',
        drawers: 'cajones',
      };
      // The first column of each kind gets a note.
      const seen = new Set<string>();
      const notes: FrontNote[] = [];
      columns.forEach((column, index) => {
        const kind = typeof column === 'object' ? 'drawers' : column;
        if (seen.has(kind)) return;
        seen.add(kind);
        notes.push({
          x: (index + 0.5) * columnWidth,
          y: 0,
          z: legHeight + bodyHeight * 0.62,
          text: names[kind] ?? kind,
        });
      });
      return {
        segments: columns.length > 1 ? splitWhole(w, columns.length) : [],
        notes,
      };
    }
    case 'drawers':
      return {
        segments: [],
        notes: [{ x: w / 2, y: 0, z: h * 0.55, text: 'cajones' }],
      };
    case 'shelf': {
      const plinth = Math.min(8, h * 0.06);
      const board = Math.min(3, h * 0.03);
      const spaces = Math.max(1, Math.round((h - plinth - board) / 35));
      const pitch = (h - plinth - board) / spaces;
      return {
        segments: [],
        notes: [
          {
            x: w * 0.6,
            y: 0,
            z: plinth + Math.min(1, spaces - 1) * pitch + board,
            text: 'entrepaño',
          },
        ],
      };
    }
    case 'table':
      return {
        segments: [],
        notes: [
          {
            x: w * 0.3,
            y: 0,
            z: h - Math.min(4, h * 0.15) / 2,
            text: 'tablero',
          },
        ],
      };
    case 'bed':
      return {
        segments: [],
        notes: [{ x: w * 0.25, y: d - 4, z: h * 0.85, text: 'cabecero' }],
      };
    case 'sofa':
    case 'bench':
      return { segments: [], notes: [] };
  }
}

/** `total` split in `parts` whole numbers that add up to it. */
function splitWhole(total: number, parts: number): number[] {
  const base = Math.round(total / parts);
  const list = Array.from({ length: parts }, () => base);
  list[parts - 1] = total - base * (parts - 1);
  return list;
}

function cabinetColumns(
  w: number,
  front: readonly FrontColumn[] | undefined,
): readonly FrontColumn[] {
  return front && front.length > 0
    ? front
    : Array.from({ length: Math.max(1, Math.round(w / 50)) }, () => 'door');
}

// ── The seven kinds ──────────────────────────────────────────────────────────

/**
 * A top on four legs, with an apron under the top (tables, console) and,
 * if the piece has one, a shelf between the legs near the floor.
 */
function table(
  { widthCm: w, depthCm: d, heightCm: h }: Dimensions,
  { lowerShelf = false }: ShapeDetails,
) {
  const top = Math.min(4, h * 0.15);
  const leg = Math.min(7, w * 0.12, d * 0.12);
  const inset = Math.min(3, w * 0.04, d * 0.04);
  const legHeight = h - top;
  const apron = Math.min(8, legHeight * 0.18);
  const shelf = Math.min(2.5, legHeight * 0.05);
  return [
    ...fourLegs(w, d, leg, inset, legHeight),
    ...betweenLegs(w, d, leg, inset, legHeight - apron, apron, 2),
    // Between the legs (it touches them, never overlaps them).
    ...(lowerShelf
      ? [
          box(
            inset + leg,
            inset,
            legHeight * 0.18,
            w - 2 * (inset + leg),
            d - 2 * inset,
            shelf,
          ),
        ]
      : []),
    box(0, 0, legHeight, w, d, top),
  ];
}

/** A seat on four legs with a low stretcher (entry bench, bar stools). */
function bench({ widthCm: w, depthCm: d, heightCm: h }: Dimensions) {
  const seat = Math.min(5, h * 0.12);
  const leg = Math.min(5, w * 0.12, d * 0.12);
  const inset = Math.min(3, w * 0.05, d * 0.05);
  const legHeight = h - seat;
  const rail = Math.min(3, legHeight * 0.08);
  const railZ = legHeight * 0.3;
  return [
    ...fourLegs(w, d, leg, inset, legHeight),
    ...betweenLegs(w, d, leg, inset, railZ, rail, Math.min(3, leg)),
    box(0, 0, legHeight, w, d, seat),
  ];
}

/**
 * A body on short legs whose front is made of columns of the same width
 * (D-42): doors, open niches or stacks of drawers. Without a `front`, one
 * door per ~50 cm of width.
 */
function cabinet(
  { widthCm: w, depthCm: d, heightCm: h }: Dimensions,
  { front }: ShapeDetails,
) {
  const legHeight = Math.min(10, h * 0.12);
  const top = Math.min(3, h * 0.05);
  const bodyHeight = h - legHeight - top;
  const columns = cabinetColumns(w, front);
  const columnWidth = w / columns.length;
  const knobSides = doorKnobSides(columns);

  const body = columns.flatMap((column, index) => {
    const x = index * columnWidth;
    if (column === 'open') {
      return openNiche(x, legHeight, columnWidth, d, bodyHeight);
    }
    const lines =
      column === 'door'
        ? doorLines(columnWidth, bodyHeight, knobSides[index] ?? 'right')
        : drawerLines(columnWidth, bodyHeight, column.drawers);
    return [box(x, 0, legHeight, columnWidth, d, bodyHeight, lines)];
  });

  return [
    ...shortLegs(w, d, legHeight),
    ...body,
    box(0, 0, h - top, w, d, top),
  ];
}

/**
 * Where each door has its knob: two doors side by side open from the middle
 * (their knobs meet); a door on its own has the knob on the side nearer the
 * center of the piece.
 */
function doorKnobSides(columns: readonly FrontColumn[]): ('left' | 'right')[] {
  const sides: ('left' | 'right')[] = columns.map((_, index) =>
    (index + 0.5) / columns.length <= 0.5 ? 'right' : 'left',
  );
  for (let i = 0; i < columns.length - 1; i++) {
    if (columns[i] === 'door' && columns[i + 1] === 'door') {
      sides[i] = 'right';
      sides[i + 1] = 'left';
      i++;
    }
  }
  return sides;
}

/** A door: its outline inset from the edge and a knob where it opens. */
function doorLines(
  width: number,
  height: number,
  knobSide: 'left' | 'right',
): FrontLine[] {
  const margin = Math.min(2, width * 0.04);
  const knob = Math.min(8, height * 0.15);
  const knobZ = height * 0.55;
  const fromEdge = margin + Math.min(4, width * 0.12);
  const x = knobSide === 'right' ? width - fromEdge : fromEdge;
  return [
    ...frame(width, height, margin),
    { x1: x, z1: knobZ - knob / 2, x2: x, z2: knobZ + knob / 2 },
  ];
}

/** A stack of drawers: their outline, the dividers and a handle each. */
function drawerLines(
  width: number,
  height: number,
  count: number,
): FrontLine[] {
  const margin = Math.min(2, width * 0.03);
  const drawerHeight = (height - 2 * margin) / count;
  const lines = frame(width, height, margin);
  for (let i = 1; i < count; i++) {
    const z = margin + i * drawerHeight;
    lines.push({ x1: margin, z1: z, x2: width - margin, z2: z });
  }
  lines.push(...drawerHandles(width, margin, drawerHeight, count));
  return lines;
}

/** Two handles on wide drawers, one on narrow ones. */
function drawerHandles(
  width: number,
  margin: number,
  drawerHeight: number,
  count: number,
): FrontLine[] {
  const handle = Math.min(10, width * 0.12);
  const xs = width > 70 ? [width * 0.25, width * 0.75] : [width / 2];
  const lines: FrontLine[] = [];
  for (let i = 0; i < count; i++) {
    const z = margin + (i + 0.5) * drawerHeight;
    for (const x of xs) {
      lines.push({ x1: x - handle / 2, z1: z, x2: x + handle / 2, z2: z });
    }
  }
  return lines;
}

/**
 * An open niche: its two sides, the back, the bottom and a shelf at mid
 * height. Seen from the front-right, its inside shows its depth.
 */
function openNiche(
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
): ShapePart[] {
  const side = Math.min(2, width * 0.05);
  const board = Math.min(2, height * 0.05);
  const back = Math.min(1.5, depth * 0.05);
  const inner = width - 2 * side;
  const shelfDepth = depth - back;
  return [
    box(x + side, depth - back, z, inner, back, height),
    box(x, 0, z, side, depth, height),
    box(x + side, 0, z, inner, shelfDepth, board),
    box(x + side, 0, z + (height - board) / 2, inner, shelfDepth, board),
    box(x + width - side, 0, z, side, depth, height),
  ];
}

/** A body on short legs, with one drawer per ~20 cm of height. */
function drawers({ widthCm: w, depthCm: d, heightCm: h }: Dimensions) {
  const legHeight = Math.min(10, h * 0.15);
  const top = Math.min(3, h * 0.05);
  const bodyHeight = h - legHeight - top;
  const count = Math.max(1, Math.round(bodyHeight / 20));
  return [
    ...shortLegs(w, d, legHeight),
    box(0, 0, legHeight, w, d, bodyHeight, drawerLines(w, bodyHeight, count)),
    box(0, 0, h - top, w, d, top),
  ];
}

/**
 * A bed seen from its foot: a slatted headboard at the back (its height is
 * the height of the piece), the base on legs and the mattress as a reference.
 */
function bed({ widthCm: w, depthCm: d, heightCm: h }: Dimensions) {
  const head = Math.min(6, d * 0.05);
  const legHeight = Math.min(12, h * 0.12);
  const baseTop = Math.min(40, h * 0.4);
  const leg = Math.min(7, w * 0.06, d * 0.06);
  const mattressTop = Math.min(baseTop + 22, h * 0.75);
  const baseDepth = d - head;

  // Slats of the headboard, ~12 cm apart, above the base.
  const slats: FrontLine[] = [];
  const post = Math.min(8, w * 0.06);
  const rail = Math.min(10, h * 0.1);
  const count = Math.max(2, Math.round((w - 2 * post) / 12));
  const step = (w - 2 * post) / count;
  for (let i = 1; i < count; i++) {
    const x = post + i * step;
    slats.push({ x1: x, z1: baseTop, x2: x, z2: h - rail });
  }
  slats.push(
    { x1: post, z1: baseTop, x2: post, z2: h - rail },
    { x1: w - post, z1: baseTop, x2: w - post, z2: h - rail },
    { x1: post, z1: h - rail, x2: w - post, z2: h - rail },
  );

  return [
    box(0, d - head, 0, w, head, h, slats),
    box(0, 0, 0, leg, leg, legHeight),
    box(w - leg, 0, 0, leg, leg, legHeight),
    box(0, 0, legHeight, w, baseDepth, baseTop - legHeight),
    {
      ...box(
        Math.min(3, w * 0.03),
        Math.min(3, d * 0.03),
        baseTop,
        w - 2 * Math.min(3, w * 0.03),
        baseDepth - Math.min(3, d * 0.03),
        mattressTop - baseTop,
      ),
      reference: true,
    },
  ];
}

/** A wooden frame with arms, a backrest and seat cushions. */
function sofa({ widthCm: w, depthCm: d, heightCm: h }: Dimensions) {
  const legHeight = Math.min(14, h * 0.16);
  const arm = Math.min(12, w * 0.12);
  const armHeight = Math.min(62, h * 0.72);
  const seatZ = Math.min(42, h * 0.5);
  const frameTop = seatZ - Math.min(12, h * 0.14);
  const back = Math.min(10, d * 0.12);
  const backCushion = Math.min(16, d * 0.18);
  const inner = w - 2 * arm;
  const seats = Math.max(1, Math.round(inner / 60));
  const cushionWidth = inner / seats;
  const cushionLines: FrontLine[] = [];
  for (let i = 1; i < seats; i++) {
    const x = i * cushionWidth;
    cushionLines.push({ x1: x, z1: 0, x2: x, z2: seatZ - frameTop });
  }
  const leg = Math.min(5, w * 0.05, d * 0.05);
  return [
    box(arm, d - back, legHeight, inner, back, h - legHeight),
    box(
      arm,
      d - back - backCushion,
      seatZ,
      inner,
      backCushion,
      (h - seatZ) * 0.8,
    ),
    ...fourLegs(w, d, leg, 0, legHeight),
    box(0, 0, legHeight, arm, d, armHeight - legHeight),
    box(arm, 0, legHeight, inner, d - back, frameTop - legHeight),
    box(
      arm,
      0,
      frameTop,
      inner,
      d - back - backCushion,
      seatZ - frameTop,
      cushionLines,
    ),
    box(w - arm, 0, legHeight, arm, d, armHeight - legHeight),
  ];
}

/** An open bookcase: sides, top, plinth, a back panel and shelves ~35 cm apart. */
function shelf({ widthCm: w, depthCm: d, heightCm: h }: Dimensions) {
  const side = Math.min(3, w * 0.05);
  const board = Math.min(3, h * 0.03);
  const plinth = Math.min(8, h * 0.06);
  const back = Math.min(1.5, d * 0.05);
  const inner = w - 2 * side;
  const spaces = Math.max(1, Math.round((h - plinth - board) / 35));
  const pitch = (h - plinth - board) / spaces;
  const parts: ShapePart[] = [
    box(side, d - back, plinth, inner, back, h - plinth - board),
    box(
      side,
      Math.min(2, d * 0.05),
      0,
      inner,
      d - back - Math.min(2, d * 0.05),
      plinth,
    ),
    box(0, 0, 0, side, d, h),
  ];
  for (let i = 0; i < spaces; i++) {
    parts.push(box(side, 0, plinth + i * pitch, inner, d - back, board));
  }
  parts.push(
    box(side, 0, h - board, inner, d, board),
    box(w - side, 0, 0, side, d, h),
  );
  return parts;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function box(
  x: number,
  y: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  ...lineGroups: (readonly FrontLine[])[]
): ShapePart {
  const lines = lineGroups.flat();
  return lines.length > 0
    ? { x, y, z, width, depth, height, lines }
    : { x, y, z, width, depth, height };
}

function fourLegs(
  w: number,
  d: number,
  leg: number,
  inset: number,
  height: number,
) {
  return [
    box(inset, d - inset - leg, 0, leg, leg, height),
    box(w - inset - leg, d - inset - leg, 0, leg, leg, height),
    box(inset, inset, 0, leg, leg, height),
    box(w - inset - leg, inset, 0, leg, leg, height),
  ];
}

/** Front and back boards between the legs (an apron or a stretcher). */
function betweenLegs(
  w: number,
  d: number,
  leg: number,
  inset: number,
  z: number,
  height: number,
  thickness: number,
) {
  const x = inset + leg;
  const length = w - 2 * x;
  return [
    box(x, d - inset - thickness, z, length, thickness, height),
    box(x, inset, z, length, thickness, height),
  ];
}

/** Four short legs at the corners of a cabinet. */
function shortLegs(w: number, d: number, height: number) {
  const leg = Math.min(5, w * 0.08, d * 0.08);
  const inset = Math.min(2, w * 0.02, d * 0.02);
  return fourLegs(w, d, leg, inset, height);
}

/** The outline of the doors or drawers, inset from the edge of the body. */
function frame(width: number, height: number, margin: number): FrontLine[] {
  return [
    { x1: margin, z1: margin, x2: width - margin, z2: margin },
    { x1: width - margin, z1: margin, x2: width - margin, z2: height - margin },
    {
      x1: width - margin,
      z1: height - margin,
      x2: margin,
      z2: height - margin,
    },
    { x1: margin, z1: height - margin, x2: margin, z2: margin },
  ];
}
