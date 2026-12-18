/**
 * "¿Me cabe?" (RF-13): does a piece fit in the customer's space, with the
 * free space it needs around it to be used (CONTENIDO.md §10)?
 *
 * The space is measured from above: its width (wall to wall, where the piece
 * goes) and, optionally, its depth. Heights do not matter here.
 */

import type { CategoryId, Dimensions } from './catalog';
import type { FrontColumn, ShapeId } from './furniture-shape';
import {
  formatMeters,
  lengthErrorMessage,
  parseLengthCm,
} from './length-input';

export const SPACE_MIN_CM = 50;
export const SPACE_MAX_CM = 1000;

// ── Clearances (CONTENIDO.md §10, D-42) ──────────────────────────────────────

/**
 * Free space recommended around a piece, in cm. `sides` is on each side;
 * `front` in front of it and `back` behind it (only the dining table, which
 * has chairs all around).
 */
export interface Clearance {
  readonly sides: number;
  readonly front: number;
  readonly back: number;
  /** Below this, the sides are too narrow even for a tight fit. */
  readonly minSides?: number;
  /** What the free space is for: "para correr las sillas y pasar". */
  readonly purpose: string;
  /** How the free space in front is called: "al frente", "al pie"… */
  readonly frontLabel: string;
  /** Against the back wall, or in the middle of the space (dining table). */
  readonly placement: 'wall' | 'center';
}

/** What `getClearance` needs to know about a piece. */
export interface FitPiece {
  readonly shape: ShapeId;
  readonly category: CategoryId;
  readonly front?: readonly FrontColumn[];
}

const atWall = (
  front: number,
  purpose: string,
  frontLabel = 'al frente',
): Clearance => ({
  sides: 0,
  front,
  back: 0,
  purpose,
  frontLabel,
  placement: 'wall',
});

/**
 * The clearance of a piece, from its kind and, for tables, its category: a
 * table in "comedores" is a dining table, in "salas" a coffee table and in
 * "auxiliares" a console (D-42).
 */
export function getClearance(piece: FitPiece): Clearance {
  switch (piece.shape) {
    case 'table':
      if (piece.category === 'comedores') {
        return {
          sides: 90,
          front: 90,
          back: 90,
          minSides: 75,
          purpose: 'para correr las sillas y pasar',
          frontLabel: 'adelante y atrás',
          placement: 'center',
        };
      }
      return piece.category === 'salas'
        ? atWall(45, 'entre la mesa y el sofá')
        : atWall(60, 'para pasar');
    case 'bed':
      return {
        sides: 60,
        front: 60,
        back: 0,
        minSides: 56,
        purpose: 'para pasar y tender la cama',
        frontLabel: 'al pie',
        placement: 'wall',
      };
    case 'cabinet':
      return atWall(
        60,
        piece.front?.some((column) => typeof column === 'object')
          ? 'para abrir las puertas y los cajones'
          : 'para abrir las puertas',
      );
    case 'drawers':
      return atWall(60, 'para abrir los cajones');
    case 'sofa':
      return atWall(45, 'hasta la mesa de centro');
    case 'bench':
    case 'shelf':
      return atWall(60, 'para pasar');
  }
}

/** The space a piece needs to be used comfortably (width × depth, in cm). */
export function getRequiredSpace(
  piece: Pick<Dimensions, 'widthCm' | 'depthCm'>,
  clearance: Clearance,
): { readonly widthCm: number; readonly depthCm: number } {
  return {
    widthCm: piece.widthCm + 2 * clearance.sides,
    depthCm: piece.depthCm + clearance.front + clearance.back,
  };
}

/**
 * "con 90 cm alrededor para correr las sillas y pasar". Free space behind
 * the piece only exists all around it (the dining table), with one value.
 */
export function describeClearance(clearance: Clearance): string {
  const { sides, front, back, purpose, frontLabel } = clearance;
  if (back > 0) return `con ${sides} cm alrededor ${purpose}`;
  if (sides > 0) {
    return `con ${sides} cm a cada lado y ${front} ${frontLabel} ${purpose}`;
  }
  return `con ${front} cm ${frontLabel} ${purpose}`;
}

// ── What the customer types ──────────────────────────────────────────────────

export type SpaceField = 'width' | 'depth';

export type ParsedSpace =
  | { readonly ok: true; readonly value: number | null }
  | { readonly ok: false; readonly error: string };

const SPACE_NAMES: Readonly<Record<SpaceField, string>> = {
  width: 'el ancho',
  depth: 'el fondo',
};

const SPACE_RANGE = `entre ${SPACE_MIN_CM} y ${SPACE_MAX_CM} cm (de ${formatMeters(SPACE_MIN_CM)} a ${formatMeters(SPACE_MAX_CM)} m)`;

const SPACE_RANGE_ERRORS: Readonly<Record<SpaceField, string>> = {
  width: `Escribe el ancho ${SPACE_RANGE}.`,
  depth: `Escribe el fondo ${SPACE_RANGE}, o déjalo vacío.`,
};

/**
 * Reads a measure of the space, from 50 to 1000 cm, in meters or centimeters
 * (D-56, `parseLengthCm`). The width is required; an empty depth means "not
 * given".
 */
export function parseSpaceMeasure(raw: string, field: SpaceField): ParsedSpace {
  const reading = parseLengthCm(raw);
  if (reading.kind === 'empty') {
    return field === 'depth'
      ? { ok: true, value: null }
      : { ok: false, error: 'Escribe el ancho de tu espacio.' };
  }
  if (reading.kind === 'error') {
    return {
      ok: false,
      error: lengthErrorMessage(reading.reason, SPACE_NAMES[field]),
    };
  }
  if (reading.cm < SPACE_MIN_CM || reading.cm > SPACE_MAX_CM) {
    return { ok: false, error: SPACE_RANGE_ERRORS[field] };
  }
  return { ok: true, value: reading.cm };
}

// ── The check ────────────────────────────────────────────────────────────────

/** From best to worst. */
export const FIT_STATUSES = ['roomy', 'tight', 'too-small'] as const;
export type FitStatus = (typeof FIT_STATUSES)[number];

export interface Space {
  readonly widthCm: number;
  /** `null` when the customer only knows the width. */
  readonly depthCm: number | null;
}

/** One axis of the check: the space, the piece and what it needs. */
export interface AxisFit {
  readonly status: FitStatus;
  readonly spaceCm: number;
  readonly pieceCm: number;
  readonly requiredCm: number;
}

export interface FitResult {
  /** The worst of both axes. */
  readonly status: FitStatus;
  readonly width: AxisFit;
  /** `null` when the depth was not given. */
  readonly depth: AxisFit | null;
}

function checkAxis(spaceCm: number, pieceCm: number, requiredCm: number) {
  const status: FitStatus =
    spaceCm < pieceCm ? 'too-small' : spaceCm < requiredCm ? 'tight' : 'roomy';
  return { status, spaceCm, pieceCm, requiredCm };
}

const worst = (statuses: readonly FitStatus[]): FitStatus =>
  FIT_STATUSES[Math.max(...statuses.map((s) => FIT_STATUSES.indexOf(s)))] ??
  'too-small';

/**
 * Roomy: the space holds the piece and all its free space. Tight: the piece
 * goes in, but part of the free space is missing. Too small: the space is
 * smaller than the piece.
 */
export function checkFit(
  piece: Pick<Dimensions, 'widthCm' | 'depthCm'>,
  clearance: Clearance,
  space: Space,
): FitResult {
  const required = getRequiredSpace(piece, clearance);
  const width = checkAxis(space.widthCm, piece.widthCm, required.widthCm);
  const depth =
    space.depthCm === null
      ? null
      : checkAxis(space.depthCm, piece.depthCm, required.depthCm);
  return {
    status: worst(depth ? [width.status, depth.status] : [width.status]),
    width,
    depth,
  };
}

// ── The text of the result ───────────────────────────────────────────────────

export const FIT_TITLES: Readonly<Record<FitStatus, string>> = {
  roomy: 'Cabe con holgura',
  tight: 'Cabe justo',
  'too-small': 'No cabe',
};

const DEPTH_HINT = 'Para saber si cabe de fondo, escribe también el fondo.';

/** The title and the explanation of a result, in plain Spanish. */
export function describeFit(
  result: FitResult,
  clearance: Clearance,
): { readonly title: string; readonly detail: string } {
  const sentences =
    result.status === 'roomy'
      ? [roomyText(result, clearance)]
      : result.status === 'tight'
        ? [tightText(result, clearance)]
        : [tooSmallText(result)];
  if (result.depth === null) sentences.push(DEPTH_HINT);
  return { title: FIT_TITLES[result.status], detail: sentences.join(' ') };
}

function roomyText({ width, depth }: FitResult, clearance: Clearance): string {
  const spareWidth = width.spaceCm - width.requiredCm;
  const spareDepth = depth ? depth.spaceCm - depth.requiredCm : 0;
  const withClearance = clearance.sides > 0 || depth !== null;
  const spare =
    spareWidth > 0 && spareDepth > 0
      ? `${spareWidth} cm de ancho y ${spareDepth} de fondo`
      : spareWidth > 0
        ? `${spareWidth} cm de ancho`
        : spareDepth > 0
          ? `${spareDepth} cm de fondo`
          : null;
  if (spare === null) {
    return withClearance
      ? 'Queda exactamente el espacio libre recomendado.'
      : 'Queda exacto de ancho.';
  }
  return withClearance
    ? `Te sobran ${spare}, además del espacio libre recomendado.`
    : `Te sobran ${spare}.`;
}

function tightText({ width, depth }: FitResult, clearance: Clearance): string {
  const shortfalls: string[] = [];
  let belowMinimum = false;
  if (width.status === 'tight') {
    const free = Math.floor((width.spaceCm - width.pieceCm) / 2);
    shortfalls.push(
      `a cada lado quedan ${free} cm de los ${clearance.sides} recomendados`,
    );
    belowMinimum =
      clearance.minSides !== undefined && free < clearance.minSides;
  }
  if (depth?.status === 'tight') {
    const room = depth.spaceCm - depth.pieceCm;
    const free =
      clearance.placement === 'center'
        ? Math.floor(room / 2)
        : Math.floor(room);
    shortfalls.push(
      `${clearance.frontLabel} quedan ${free} cm de los ${clearance.front} recomendados`,
    );
  }
  const minimum =
    belowMinimum && clearance.minSides !== undefined
      ? ` (a los lados, el mínimo es ${clearance.minSides})`
      : '';
  return `El mueble entra, pero ${shortfalls.join(' y ')} ${clearance.purpose}${minimum}.`;
}

function tooSmallText({ width, depth }: FitResult): string {
  const missing = [
    width.status === 'too-small'
      ? `${width.pieceCm - width.spaceCm} cm de ancho`
      : '',
    depth?.status === 'too-small'
      ? `${depth.pieceCm - depth.spaceCm} cm de fondo`
      : '',
  ].filter(Boolean);
  return `Al espacio le faltan ${missing.join(' y ')} para el mueble.`;
}

// ── A better size ────────────────────────────────────────────────────────────

/**
 * Another standard size that fits better than the current one: the largest
 * of those with the best result. `null` if none is better.
 */
export function suggestSize<T extends Pick<Dimensions, 'widthCm' | 'depthCm'>>(
  sizes: readonly T[],
  current: number,
  clearance: Clearance,
  space: Space,
): { readonly index: number; readonly status: FitStatus } | null {
  const rank = (status: FitStatus) => FIT_STATUSES.indexOf(status);
  const currentSize = sizes[current];
  if (!currentSize) return null;
  const currentRank = rank(checkFit(currentSize, clearance, space).status);

  let best: { index: number; status: FitStatus; area: number } | null = null;
  for (const [index, size] of sizes.entries()) {
    const { status } = checkFit(size, clearance, space);
    const area = size.widthCm * size.depthCm;
    if (index === current || rank(status) >= currentRank) continue;
    if (
      !best ||
      rank(status) < rank(best.status) ||
      (rank(status) === rank(best.status) && area > best.area)
    ) {
      best = { index, status, area };
    }
  }
  return best && { index: best.index, status: best.status };
}
