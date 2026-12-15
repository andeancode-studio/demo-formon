/**
 * The measures a piece can be made in with "Otra medida" (D-49). Each range
 * comes from the piece's own catalog sizes, stretched as far as its type
 * allows: the height of a dining table hardly changes (people sit at it),
 * while its length can grow a lot. Outside the range it is another piece of
 * furniture, so the quote form offers the custom project instead.
 */
import {
  MAX_DIMENSION_CM,
  MIN_DIMENSION_CM,
  type Dimensions,
  type Size,
} from './catalog';
import type { ShapeId } from './furniture-shape';

export type DimensionKey = keyof Dimensions;
export const DIMENSION_KEYS: readonly DimensionKey[] = [
  'widthCm',
  'depthCm',
  'heightCm',
];

/**
 * How one measure may change, from the smallest and largest catalog size:
 * - `scale`: multiplied (lengths, which grow with the piece);
 * - `add`: centimeters less and more (measures fixed by the body or by
 *   what goes inside: the height of a table, the depth of a wardrobe).
 */
type Stretch =
  | {
      readonly kind: 'scale';
      readonly down: number;
      readonly up: number;
      readonly cap?: number;
    }
  | {
      readonly kind: 'add';
      readonly down: number;
      readonly up: number;
      readonly cap?: number;
    };

const scale = (down: number, up: number, cap?: number): Stretch => ({
  kind: 'scale',
  down,
  up,
  cap,
});
const add = (down: number, up: number): Stretch => ({ kind: 'add', down, up });

/** The ergonomics of each type of piece. */
const STRETCH: Readonly<Record<ShapeId, Record<DimensionKey, Stretch>>> = {
  // Dining, coffee and console tables: the height stays (±5 cm). Up to
  // 3.5 m long: beyond, the top needs joints and other legs (D-49).
  table: {
    widthCm: scale(0.6, 1.4, 350),
    depthCm: add(10, 20),
    heightCm: add(5, 5),
  },
  // Sideboards, wardrobes, TV units: the depth follows what goes inside.
  cabinet: {
    widthCm: scale(0.6, 1.4),
    depthCm: add(10, 10),
    heightCm: scale(0.8, 1.2),
  },
  drawers: {
    widthCm: scale(0.6, 1.4),
    depthCm: add(10, 10),
    heightCm: scale(0.8, 1.2),
  },
  // Beds: the width and length follow the mattress.
  bed: {
    widthCm: scale(0.75, 1.05),
    depthCm: add(10, 10),
    heightCm: scale(0.8, 1.3),
  },
  // Sofas and armchairs: at least one seat wide; seat and back stay close.
  sofa: {
    widthCm: scale(0.75, 1.4),
    depthCm: add(15, 15),
    heightCm: add(15, 15),
  },
  // Benches and stools: the seat height stays (±5 cm).
  bench: {
    widthCm: scale(0.75, 1.4),
    depthCm: add(10, 10),
    heightCm: add(5, 5),
  },
  // Bookcases: from a low shelf to the ceiling.
  shelf: {
    widthCm: scale(0.6, 1.4),
    depthCm: add(10, 10),
    heightCm: scale(0.5, 1.25),
  },
};

export interface MeasureRange {
  readonly min: number;
  readonly max: number;
}
export type CustomSizeRange = Readonly<Record<DimensionKey, MeasureRange>>;

const STEP_CM = 5;
const clamp = (value: number) =>
  Math.min(MAX_DIMENSION_CM, Math.max(MIN_DIMENSION_CM, value));

function stretch(rule: Stretch, smallest: number, largest: number) {
  const low =
    rule.kind === 'scale' ? smallest * rule.down : smallest - rule.down;
  const high = rule.kind === 'scale' ? largest * rule.up : largest + rule.up;
  // To the nearest 5 cm, so the range is easy to read and say.
  const max = clamp(Math.round(high / STEP_CM) * STEP_CM);
  return {
    min: clamp(Math.round(low / STEP_CM) * STEP_CM),
    max: rule.cap === undefined ? max : Math.min(max, rule.cap),
  };
}

/** What the range needs to know about a piece. */
export interface SizedPiece {
  readonly shape: ShapeId;
  readonly sizes: readonly Size[];
}

/** The range of each measure for "Otra medida" of this piece. */
export function customSizeRange(piece: SizedPiece): CustomSizeRange {
  if (piece.sizes.length === 0) throw new Error('A piece needs a size');
  const rules = STRETCH[piece.shape];
  const range = (key: DimensionKey) => {
    const values = piece.sizes.map((size) => size[key]);
    return stretch(rules[key], Math.min(...values), Math.max(...values));
  };
  return {
    widthCm: range('widthCm'),
    depthCm: range('depthCm'),
    heightCm: range('heightCm'),
  };
}

export const isInRange = (value: number, range: MeasureRange): boolean =>
  value >= range.min && value <= range.max;

/** "entre 110 y 310 cm" */
export const formatRange = (range: MeasureRange): string =>
  `entre ${range.min} y ${range.max} cm`;

/** A piece of the catalog that may take the measures instead. */
export interface CandidatePiece extends SizedPiece {
  readonly slug: string;
  readonly category: string;
  readonly customSizes: boolean;
}

/**
 * When a measure is beyond what the piece can be, another piece of the same
 * category may take it (D-49): 350 cm is too long for the Comedor clásico,
 * not for the Comedor de tablón. Only the measures already typed count; the
 * closest to its catalog sizes wins, so the suggestion looks like the piece.
 */
export function findPieceThatFits<T extends CandidatePiece>(
  piece: T,
  measures: Partial<Dimensions>,
  catalog: readonly T[],
): T | undefined {
  const typed = DIMENSION_KEYS.flatMap((key) => {
    const value = measures[key];
    return value === undefined ? [] : [{ key, value }];
  });
  if (typed.length === 0) return undefined;

  const fits = (other: T) => {
    const range = customSizeRange(other);
    return typed.every(({ key, value }) => isInRange(value, range[key]));
  };
  // How far the measures are from the sizes the other piece already has.
  const distance = (other: T) =>
    typed.reduce((total, { key, value }) => {
      const values = other.sizes.map((size) => size[key]);
      const low = Math.min(...values);
      const high = Math.max(...values);
      return total + Math.max(0, low - value, value - high);
    }, 0);

  let best: T | undefined;
  for (const other of catalog) {
    if (
      other.slug === piece.slug ||
      other.category !== piece.category ||
      !other.customSizes ||
      !fits(other)
    ) {
      continue;
    }
    if (!best || distance(other) < distance(best)) best = other;
  }
  return best;
}
