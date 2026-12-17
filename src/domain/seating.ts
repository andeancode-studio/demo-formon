/**
 * The chairs and benches around a dining table (D-57), drawn in the floor
 * plan of "Espacio que necesitas": they show what the 90 cm of free space
 * around the table are for, and how many people fit.
 *
 * Coordinates in cm, relative to the table's top-left corner seen from
 * above: x along its length, y across it (towards the room). Seats stand
 * outside the table, with a little of them under its top.
 */

import type { CategoryId, Dimensions } from './catalog';
import type { ShapeId } from './furniture-shape';

export type SeatingKind = 'chairs' | 'benches';

/** A chair is drawn as a 45 × 45 cm square. */
export const CHAIR_CM = 45;
/** One chair for every 60 cm of each long side. */
export const CHAIR_EVERY_CM = 60;
/** From this length on, a table also has a chair at each head. */
export const HEADS_FROM_CM = 200;
/** How far a seat goes under the table top. */
export const TUCK_CM = 10;
export const BENCH_DEPTH_CM = 35;
/** A bench is this much shorter than the table at each end. */
export const BENCH_INSET_CM = 15;

export interface Seat {
  readonly kind: 'chair' | 'bench';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly depth: number;
}

/** What a piece needs to say how it is sat at. */
export interface SeatedPiece {
  readonly shape: ShapeId;
  readonly category: CategoryId;
  readonly seating?: 'benches';
}

/** How a piece is sat at; `null` if it is not a dining table. */
export function seatingOf(piece: SeatedPiece): SeatingKind | null {
  if (piece.shape !== 'table' || piece.category !== 'comedores') return null;
  return piece.seating ?? 'chairs';
}

/** How far a seat reaches out from the edge of the table. */
export function seatReachCm(kind: SeatingKind): number {
  return (kind === 'benches' ? BENCH_DEPTH_CM : CHAIR_CM) - TUCK_CM;
}

const chairsPerSide = (lengthCm: number): number =>
  Math.max(1, Math.floor(lengthCm / CHAIR_EVERY_CM));

const hasHeads = (lengthCm: number, kind: SeatingKind): boolean =>
  kind === 'benches' || lengthCm >= HEADS_FROM_CM;

/** How many people sit at the table: chairs, or places on the benches. */
export function seatCount(table: Dimensions, kind: SeatingKind): number {
  const length = table.widthCm;
  const perSide =
    kind === 'benches'
      ? Math.max(1, Math.floor((length - 2 * BENCH_INSET_CM) / CHAIR_EVERY_CM))
      : chairsPerSide(length);
  return 2 * perSide + (hasHeads(length, kind) ? 2 : 0);
}

/** The seats around a table, in cm from its top-left corner. */
export function placeSeats(table: Dimensions, kind: SeatingKind): Seat[] {
  const length = table.widthCm;
  const width = table.depthCm;
  const backY = TUCK_CM - (kind === 'benches' ? BENCH_DEPTH_CM : CHAIR_CM);
  const frontY = width - TUCK_CM;
  const seats: Seat[] = [];

  if (kind === 'benches') {
    for (const y of [backY, frontY]) {
      seats.push({
        kind: 'bench',
        x: BENCH_INSET_CM,
        y,
        width: length - 2 * BENCH_INSET_CM,
        depth: BENCH_DEPTH_CM,
      });
    }
  } else {
    const perSide = chairsPerSide(length);
    for (const y of [backY, frontY]) {
      for (let i = 0; i < perSide; i++) {
        const center = ((i + 0.5) * length) / perSide;
        seats.push(chair(center - CHAIR_CM / 2, y));
      }
    }
  }

  if (hasHeads(length, kind)) {
    const y = (width - CHAIR_CM) / 2;
    seats.push(chair(TUCK_CM - CHAIR_CM, y), chair(length - TUCK_CM, y));
  }
  return seats;
}

/** For the drawing's description: "6 sillas", "dos bancas y una silla en cada cabecera". */
export function describeSeats(table: Dimensions, kind: SeatingKind): string {
  return kind === 'benches'
    ? `dos bancas y una silla en cada cabecera (${seatCount(table, kind)} puestos)`
    : `${seatCount(table, kind)} sillas`;
}

const chair = (x: number, y: number): Seat => ({
  kind: 'chair',
  x,
  y,
  width: CHAIR_CM,
  depth: CHAIR_CM,
});
