/**
 * The names of the measures, in the customer's words (D-56,
 * CONTENIDO.md §9). In the tests "ancho" and "fondo" sounded the same: of a
 * table people say how long it is, and of a bed they think of the mattress.
 * The data keep `widthCm`, `depthCm` and `heightCm`; only the words change.
 *
 * Pure: no Astro, Preact or browser APIs (ARQUITECTURA.md §3).
 */
import type { CategoryId, Dimensions } from './catalog';
import type { ShapeId } from './furniture-shape';

export interface MeasureName {
  /** The field's label: "Largo". */
  readonly label: string;
  /** Under the label, when the word alone may confuse: "de punta a punta". */
  readonly help?: string;
  /** In a sentence, always masculine: "el largo". */
  readonly name: string;
  /** In the axes and the message: "largo". */
  readonly short: string;
}

export type DimensionKey = keyof Dimensions;
export type MeasureNames = Readonly<Record<DimensionKey, MeasureName>>;

const measure = (short: string, help?: string): MeasureName => ({
  label: short.charAt(0).toUpperCase() + short.slice(1),
  ...(help && { help }),
  name: `el ${short}`,
  short,
});

const HEIGHT = measure('alto');

/** Dining and coffee tables: free-standing, said from end to end. */
const TABLE: MeasureNames = {
  widthCm: measure('largo', 'de punta a punta'),
  depthCm: measure('ancho'),
  heightCm: HEIGHT,
};

/** The bed: its width is the mattress's, its length goes to the feet. */
const BED: MeasureNames = {
  widthCm: measure('ancho', 'de lado a lado, como el colchón'),
  depthCm: measure('largo', 'de la cabecera a los pies'),
  heightCm: HEIGHT,
};

/** Everything that goes against a wall, consoles included. */
const AGAINST_A_WALL: MeasureNames = {
  widthCm: measure('ancho'),
  depthCm: measure('fondo', 'de la pared hacia adelante'),
  heightCm: HEIGHT,
};

export interface NamedPiece {
  readonly shape: ShapeId;
  readonly category: CategoryId;
}

/** Without a piece (the custom project), the names of a piece against a wall. */
export function measureNames(piece?: NamedPiece): MeasureNames {
  if (piece?.shape === 'bed') return BED;
  if (
    piece?.shape === 'table' &&
    (piece.category === 'comedores' || piece.category === 'salas')
  ) {
    return TABLE;
  }
  return AGAINST_A_WALL;
}

/** "largo × ancho × alto" */
export function axesText(names: MeasureNames): string {
  return `${names.widthCm.short} × ${names.depthCm.short} × ${names.heightCm.short}`;
}

// ── The customer's space ─────────────────────────────────────────────────────

export interface SpaceNames {
  readonly widthCm: MeasureName;
  readonly depthCm: MeasureName;
  /** "largo × ancho del comedor" */
  readonly axes: string;
}

const DINING_ROOM: SpaceNames = {
  widthCm: measure('largo del comedor'),
  depthCm: measure('ancho del comedor'),
  axes: 'largo × ancho del comedor',
};

const WALL: SpaceNames = {
  widthCm: measure('largo de la pared'),
  depthCm: measure(
    'espacio al frente',
    'De la pared hacia adelante, hasta donde puede llegar el mueble',
  ),
  axes: 'largo de la pared × espacio al frente',
};

/**
 * A dining table stands in the middle of a room, measured as a room; the
 * rest goes against a wall, the sideboard of the dining room included.
 */
export function spaceNames(piece?: NamedPiece): SpaceNames {
  return piece?.shape === 'table' && piece.category === 'comedores'
    ? DINING_ROOM
    : WALL;
}
