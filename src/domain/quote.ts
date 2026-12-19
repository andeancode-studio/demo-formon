/**
 * The quote (pedido): what the form collects and how it is validated (D-31).
 *
 * The form gives a `QuoteDraft`: plain strings, as typed. `validateQuote`
 * turns it into a typed `Quote` or returns one error message per field,
 * like a DTO going through NestJS's ValidationPipe. The `Quote` type only
 * allows valid states: a catalog piece always has wood and size; only a
 * custom project may leave them "Por definir" (`null`). The tone and the
 * protection (D-51), the fabric (upholstered pieces, D-47) and the space
 * (D-48) are optional.
 */

import {
  MAX_DIMENSION_CM,
  MIN_DIMENSION_CM,
  getDeliveryOption,
  canProtect,
  getFabric,
  getPriceFrom,
  getProtection,
  getTone,
  getWood,
  isDeliveryId,
  isFabricId,
  isProtectionId,
  isToneId,
  isWoodId,
  type DeliveryId,
  type Dimensions,
  type FabricId,
  type Furniture,
  type ProtectionId,
  type ToneId,
  type WoodId,
} from './catalog';
import {
  customSizeRange,
  findPieceThatFits,
  formatRange,
  isInRange,
} from './custom-size';
import {
  formatMeters,
  lengthErrorMessage,
  parseLengthCm,
} from './length-input';
import {
  measureNames,
  spaceNames,
  type MeasureNames,
  type NamedPiece,
} from './measure-names';
import { SPACE_MAX_CM, SPACE_MIN_CM } from './space-fit';
import {
  FLOOR_LIMITS,
  asksFloor,
  isAccessId,
  type QuoteAccess,
} from './access';
import {
  asksQuantity,
  designQuestion,
  findDesign,
  isDoorPlace,
  isKitchenLayout,
  isProjectKind,
  isProjectStyle,
  isProjectTime,
  projectMeasures,
  type DoorPlace,
  type KitchenLayout,
  type ProjectKind,
  type ProjectMeasureField,
  type ProjectStyle,
  type ProjectTime,
} from './custom-project';

export const QUOTE_LIMITS = {
  quantity: { min: 1, max: 20 },
  name: { min: 2, max: 60 },
  description: { min: 10, max: 500 },
  /** "Otro mueble" already has a description of up to 500 (D-78). */
  comments: { max: 500, maxWithDescription: 400 },
  deliveryPlace: { min: 2, max: 60 },
} as const;

// ── Input: the raw form values ───────────────────────────────────────────────

export interface QuoteDraft {
  /** A catalog piece or a custom project ("proyecto a medida"). */
  readonly itemKind: 'catalog' | 'custom';
  readonly furnitureSlug: string;
  readonly description: string;
  /** Empty string = not chosen. */
  readonly wood: string;
  /** Empty = "No sé, recomiéndenme" (D-51). */
  readonly tone: string;
  readonly protection: string;
  /** Only for upholstered pieces; empty = "Por definir" (D-47). */
  readonly fabric: string;
  /** Only for catalog pieces; custom projects always use the three fields. */
  readonly sizeKind: 'standard' | 'custom';
  readonly sizeLabel: string;
  readonly widthCm: string;
  readonly depthCm: string;
  readonly heightCm: string;
  /** "Quiero que me asesoren con las medidas" (only with "Otra medida", D-49). */
  readonly measureAdvice: boolean;
  /** The space where the piece goes (optional, D-48). */
  readonly spaceWidthCm: string;
  readonly spaceDepthCm: string;
  readonly quantity: string;
  readonly delivery: string;
  readonly deliveryPlace: string;
  /** How the piece gets in (D-78); empty = not said. Not asked on pickup. */
  readonly access: string;
  /** The floor, with a lift or stairs (D-78); empty = not said. */
  readonly floor: string;
  /** "¿Para cuándo lo necesitas?" (D-67, D-78); empty = "Todavía no sé". */
  readonly when: string;
  readonly name: string;
  readonly comments: string;
  // The custom project (D-67); empty = not chosen, or "No sé".
  /** Cocina, clóset, puerta u otro mueble. */
  readonly projectKind: string;
  /** The kitchen: en una pared, en L o en U. */
  readonly kitchenLayout: string;
  /** The 2nd and 3rd walls of a kitchen (the 1st is `widthCm`). */
  readonly wallBCm: string;
  readonly wallCCm: string;
  /** The door: da a la calle o va adentro. */
  readonly doorPlace: string;
  readonly projectStyle: string;
  readonly projectDesign: string;
}

/** Fields that can carry an error message (the island links each to its input). */
export type QuoteField = Exclude<
  keyof QuoteDraft,
  'itemKind' | 'sizeKind' | 'measureAdvice'
>;
export type QuoteErrors = Partial<Record<QuoteField, string>>;

/** The part of a catalog piece the quote needs (props of the island stay small). */
export type QuotableFurniture = Pick<
  Furniture,
  | 'slug'
  | 'name'
  | 'category'
  | 'woods'
  | 'tones'
  | 'protections'
  | 'sizes'
  | 'customSizes'
  | 'upholstered'
  | 'shape'
>;

// ── Output: a valid quote ────────────────────────────────────────────────────

export type QuoteSize =
  | {
      readonly kind: 'standard';
      readonly label: string;
      readonly dimensions: Dimensions;
    }
  | {
      readonly kind: 'custom';
      readonly dimensions: Dimensions;
      /** The customer wants help with the measures (D-49). */
      readonly advice: boolean;
    }
  | {
      /**
       * "Otra medida" with help and some measures left out (D-50): the
       * workshop defines them with the customer. `null` = por definir.
       */
      readonly kind: 'advice';
      readonly measures: OpenDimensions;
    };

/** Measures that may be "por definir" (`null`). */
export type OpenDimensions = {
  readonly [K in keyof Dimensions]: number | null;
};

/** The space the customer measured; at least one of the two is given. */
export interface QuoteSpace {
  readonly widthCm: number | null;
  readonly depthCm: number | null;
}

export interface QuoteDelivery {
  readonly option: DeliveryId;
  /** The town typed by the customer (only for "ask-place" options). */
  readonly place: string | null;
}

interface QuoteBase {
  /** `null` when the customer did not give it. */
  readonly space: QuoteSpace | null;
  readonly quantity: number;
  readonly delivery: QuoteDelivery;
  /** `null` when not said, or on pickup (D-78). */
  readonly access: QuoteAccess | null;
  /** `null` = "Todavía no sé" (D-78). */
  readonly when: ProjectTime | null;
  readonly name: string;
  readonly comments: string | null;
}

export interface CatalogQuote extends QuoteBase {
  readonly kind: 'catalog';
  readonly furniture: Pick<
    Furniture,
    'slug' | 'name' | 'category' | 'upholstered' | 'shape'
  >;
  readonly wood: WoodId;
  /** `null` = "No sé, recomiéndenme": the workshop advises (D-51). */
  readonly tone: ToneId | null;
  readonly protection: ProtectionId | null;
  /** Upholstered pieces only; `null` = "Por definir" (D-47). */
  readonly fabric: FabricId | null;
  readonly size: QuoteSize;
  /** "From" price of the piece in the chosen wood, if the site shows one. */
  readonly priceFrom: number | null;
}

/** The measures of a custom project, only those the customer gave. */
export type ProjectMeasures = Readonly<
  Partial<Record<ProjectMeasureField, number>>
>;

/**
 * The custom project (D-67). Everything but the project is optional: what
 * the customer leaves out (`null`), the workshop asks or recommends.
 */
export interface CustomQuote extends QuoteBase {
  readonly kind: 'custom';
  readonly project: ProjectKind;
  /** Only "Otro mueble" describes the piece. */
  readonly description: string | null;
  readonly layout: KitchenLayout | null;
  readonly doorPlace: DoorPlace | null;
  readonly measures: ProjectMeasures;
  readonly style: ProjectStyle | null;
  /** The id of a design of `designQuestion(project)`. */
  readonly design: string | null;
  readonly wood: WoodId | null;
}

export type Quote = CatalogQuote | CustomQuote;

export type QuoteResult =
  | { readonly ok: true; readonly quote: Quote }
  | { readonly ok: false; readonly errors: QuoteErrors };

// ── Field parsers: each returns the value or an error message ────────────────

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };
const valid = <T>(value: T): Parsed<T> => ({ ok: true, value });
const invalid = <T>(error: string): Parsed<T> => ({ ok: false, error });

const WHOLE_NUMBER = /^\d+$/;

function parseWholeNumber(
  raw: string,
  min: number,
  max: number,
  messages: { empty: string; notWhole: string; outOfRange: string },
): Parsed<number> {
  const text = raw.trim();
  if (text === '') return invalid(messages.empty);
  if (!WHOLE_NUMBER.test(text)) return invalid(messages.notWhole);
  const value = Number(text);
  return value >= min && value <= max
    ? valid(value)
    : invalid(messages.outOfRange);
}

function parseText(
  raw: string,
  min: number,
  max: number,
  messages: { tooShort: string; tooLong: string },
): Parsed<string> {
  const text = raw.trim();
  if (text.length < min) return invalid(messages.tooShort);
  if (text.length > max) return invalid(messages.tooLong);
  return valid(text);
}

type DimensionField = keyof Dimensions;
const DIMENSION_FIELDS: readonly DimensionField[] = [
  'widthCm',
  'depthCm',
  'heightCm',
];

/**
 * A measure of the piece, in meters or centimeters (D-56), named as the
 * customer reads it ("el largo" of a table, D-56).
 */
function parseDimension(
  raw: string,
  field: DimensionField,
  names: MeasureNames,
): Parsed<number> {
  const { name } = names[field];
  const reading = parseLengthCm(raw);
  if (reading.kind === 'empty') return invalid(`Escribe ${name}.`);
  if (reading.kind === 'error') {
    return invalid(lengthErrorMessage(reading.reason, name));
  }
  return reading.cm >= MIN_DIMENSION_CM && reading.cm <= MAX_DIMENSION_CM
    ? valid(reading.cm)
    : invalid(
        `${capitalize(name)} debe estar entre ${MIN_DIMENSION_CM} y ${MAX_DIMENSION_CM} cm.`,
      );
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// ── The validation ───────────────────────────────────────────────────────────

/** Collects the errors of one validation run. */
class ErrorBag {
  readonly errors: QuoteErrors = {};

  /** Stores the error (if any) and returns the value (or `undefined`). */
  take<T>(field: QuoteField, parsed: Parsed<T>): T | undefined {
    if (parsed.ok) return parsed.value;
    this.errors[field] ??= parsed.error;
    return undefined;
  }

  add(field: QuoteField, message: string): void {
    this.errors[field] ??= message;
  }

  get isEmpty(): boolean {
    return Object.keys(this.errors).length === 0;
  }
}

/**
 * Validates a draft against the catalog. All fields are checked in one run,
 * so the form can show every error at once.
 */
export function validateQuote(
  draft: QuoteDraft,
  catalog: readonly QuotableFurniture[],
): QuoteResult {
  const bag = new ErrorBag();
  const piece =
    draft.itemKind === 'catalog'
      ? catalog.find((item) => item.slug === draft.furnitureSlug)
      : undefined;
  const project = isProjectKind(draft.projectKind)
    ? draft.projectKind
    : undefined;
  // A custom project asks the quantity only of doors, and never the space.
  const common = validateCommon(draft, piece, bag, {
    quantity:
      draft.itemKind === 'catalog' || (!!project && asksQuantity(project)),
    space: draft.itemKind === 'catalog',
  });

  if (draft.itemKind === 'custom') {
    const custom = validateCustom(draft, bag);
    return bag.isEmpty && common && custom
      ? { ok: true, quote: { kind: 'custom', ...custom, ...common } }
      : { ok: false, errors: bag.errors };
  }

  const chosen = validateCatalog(draft, catalog, bag);
  return bag.isEmpty && common && chosen
    ? { ok: true, quote: { kind: 'catalog', ...chosen, ...common } }
    : { ok: false, errors: bag.errors };
}

/**
 * Quantity, space, delivery, name and comments. A question that is not
 * asked counts as its default: one unit and no space.
 */
function validateCommon(
  draft: QuoteDraft,
  piece: NamedPiece | undefined,
  bag: ErrorBag,
  asked: { readonly quantity: boolean; readonly space: boolean },
): QuoteBase | undefined {
  const { quantity: q, name: n } = QUOTE_LIMITS;

  const quantity = asked.quantity
    ? bag.take(
        'quantity',
        parseWholeNumber(draft.quantity, q.min, q.max, {
          empty: 'Escribe cuántas unidades necesitas.',
          notWhole: `La cantidad debe ser un número entero entre ${q.min} y ${q.max}.`,
          outOfRange: `La cantidad debe ser un número entero entre ${q.min} y ${q.max}.`,
        }),
      )
    : 1;

  const space = asked.space ? validateSpace(draft, piece, bag) : null;
  const delivery = validateDelivery(draft, bag);
  const access = validateAccess(draft, bag);
  const when = parseOptionalId(
    draft.when,
    isProjectTime,
    'when',
    'Elige para cuándo lo necesitas, o “Todavía no sé”.',
    bag,
  );

  const name = bag.take(
    'name',
    parseText(draft.name, n.min, n.max, {
      tooShort: `Escribe tu nombre (entre ${n.min} y ${n.max} caracteres).`,
      tooLong: `Escribe tu nombre en ${n.max} caracteres o menos.`,
    }),
  );

  const commentsText = draft.comments.trim();
  const maxComments = commentsMax(draft);
  if (commentsText.length > maxComments) {
    bag.add(
      'comments',
      `Resume los comentarios en ${maxComments} caracteres o menos.`,
    );
  }

  if (
    space === undefined ||
    quantity === undefined ||
    delivery === undefined ||
    access === undefined ||
    when === undefined ||
    name === undefined
  ) {
    return undefined;
  }
  return {
    space,
    quantity,
    delivery,
    access,
    when,
    name,
    comments: commentsText === '' ? null : commentsText,
  };
}

/**
 * Both empty: `null`. Each one is optional, in meters or centimeters, and
 * named after where the piece goes (D-48, D-56).
 */
function validateSpace(
  draft: QuoteDraft,
  piece: NamedPiece | undefined,
  bag: ErrorBag,
): QuoteSpace | null | undefined {
  const names = spaceNames(piece);
  const fields = [
    ['spaceWidthCm', names.widthCm.name],
    ['spaceDepthCm', names.depthCm.name],
  ] as const;
  const [widthCm, depthCm] = fields.map(([field, name]) => {
    const reading = parseLengthCm(draft[field]);
    if (reading.kind === 'empty') return null;
    if (reading.kind === 'ok') {
      if (reading.cm >= SPACE_MIN_CM && reading.cm <= SPACE_MAX_CM) {
        return reading.cm;
      }
      bag.add(
        field,
        `Escribe ${name} entre ${SPACE_MIN_CM} y ${SPACE_MAX_CM} cm (de ${formatMeters(SPACE_MIN_CM)} a ${formatMeters(SPACE_MAX_CM)} m), o déjalo vacío.`,
      );
      return undefined;
    }
    bag.add(field, lengthErrorMessage(reading.reason, name));
    return undefined;
  });
  if (widthCm === undefined || depthCm === undefined) return undefined;
  return widthCm === null && depthCm === null ? null : { widthCm, depthCm };
}

/**
 * The most characters of the comments: fewer in "Otro mueble", which also
 * carries a description, so the wa.me link stays under 2 048 (D-78).
 */
export function commentsMax(
  draft: Pick<QuoteDraft, 'itemKind' | 'projectKind'>,
): number {
  const { max, maxWithDescription } = QUOTE_LIMITS.comments;
  return draft.itemKind === 'custom' && draft.projectKind === 'otro'
    ? maxWithDescription
    : max;
}

/**
 * The entrance and the floor (D-78): optional, and ignored when the
 * customer picks the piece up, since nothing is carried in.
 */
function validateAccess(
  draft: QuoteDraft,
  bag: ErrorBag,
): QuoteAccess | null | undefined {
  if (draft.access === '') return null;
  if (
    isDeliveryId(draft.delivery) &&
    getDeliveryOption(draft.delivery).kind === 'pickup'
  ) {
    return null;
  }
  if (!isAccessId(draft.access)) {
    bag.add('access', 'Elige cómo es la entrada de la lista.');
    return undefined;
  }
  if (!asksFloor(draft.access) || draft.floor.trim() === '') {
    return { kind: draft.access, floor: null };
  }
  const { min, max } = FLOOR_LIMITS;
  const message = `Escribe el piso con números, entre ${min} y ${max}, o déjalo vacío.`;
  const floor = bag.take(
    'floor',
    parseWholeNumber(draft.floor, min, max, {
      empty: message,
      notWhole: message,
      outOfRange: message,
    }),
  );
  return floor === undefined ? undefined : { kind: draft.access, floor };
}

function validateDelivery(
  draft: QuoteDraft,
  bag: ErrorBag,
): QuoteDelivery | undefined {
  if (!isDeliveryId(draft.delivery)) {
    bag.add('delivery', 'Elige dónde entregamos el pedido.');
    return undefined;
  }
  if (getDeliveryOption(draft.delivery).kind !== 'ask-place') {
    return { option: draft.delivery, place: null };
  }
  const { min, max } = QUOTE_LIMITS.deliveryPlace;
  const place = bag.take(
    'deliveryPlace',
    parseText(draft.deliveryPlace, min, max, {
      tooShort: 'Escribe el nombre del municipio.',
      tooLong: `Escribe el municipio en ${max} caracteres o menos.`,
    }),
  );
  return place === undefined ? undefined : { option: draft.delivery, place };
}

function validateCustom(
  draft: QuoteDraft,
  bag: ErrorBag,
): Omit<CustomQuote, 'kind' | keyof QuoteBase> | undefined {
  if (!isProjectKind(draft.projectKind)) {
    bag.add(
      'furnitureSlug',
      'Elige qué quieres hacer: una cocina, un clóset, una puerta u otro mueble.',
    );
    return undefined;
  }
  const project = draft.projectKind;

  const { min, max } = QUOTE_LIMITS.description;
  const description =
    project === 'otro'
      ? bag.take(
          'description',
          parseText(draft.description, min, max, {
            tooShort: `Cuéntanos qué mueble necesitas: qué es, para qué espacio y cualquier detalle (mínimo ${min} caracteres).`,
            tooLong: `Resume la descripción en ${max} caracteres o menos.`,
          }),
        )
      : null;

  const layout =
    project === 'cocina'
      ? parseOptionalId(
          draft.kitchenLayout,
          isKitchenLayout,
          'kitchenLayout',
          'Elige la forma de la cocina de la lista.',
          bag,
        )
      : null;
  const doorPlace =
    project === 'puerta'
      ? parseOptionalId(
          draft.doorPlace,
          isDoorPlace,
          'doorPlace',
          'Elige dónde va la puerta.',
          bag,
        )
      : null;
  const measures = parseProjectMeasures(draft, project, layout ?? '', bag);

  // Optional in a custom project: empty means "No sé, recomiéndenme".
  const style = parseOptionalId(
    draft.projectStyle,
    isProjectStyle,
    'projectStyle',
    'Elige un estilo de la lista, o “No sé, recomiéndenme”.',
    bag,
  );
  const design = parseDesign(draft.projectDesign, project, bag);
  const wood = parseOptionalId(
    draft.wood,
    isWoodId,
    'wood',
    'Elige una madera de la lista.',
    bag,
  );
  if (
    description === undefined ||
    layout === undefined ||
    doorPlace === undefined ||
    measures === undefined ||
    style === undefined ||
    design === undefined ||
    wood === undefined
  ) {
    return undefined;
  }
  return {
    project,
    description,
    layout,
    doorPlace,
    measures,
    style,
    design,
    wood,
  };
}

/** Each measure the project asks for is optional, in m or cm (D-56). */
function parseProjectMeasures(
  draft: QuoteDraft,
  project: ProjectKind,
  layout: KitchenLayout | '',
  bag: ErrorBag,
): ProjectMeasures | undefined {
  const result: Partial<Record<ProjectMeasureField, number>> = {};
  let ok = true;
  for (const measure of projectMeasures(project, layout)) {
    const reading = parseLengthCm(draft[measure.field]);
    if (reading.kind === 'empty') continue;
    if (reading.kind === 'error') {
      bag.add(measure.field, lengthErrorMessage(reading.reason, measure.name));
      ok = false;
    } else if (reading.cm < measure.min || reading.cm > measure.max) {
      bag.add(
        measure.field,
        `Escribe ${measure.name} entre ${measure.min} y ${measure.max} cm (de ${formatMeters(measure.min)} a ${formatMeters(measure.max)} m), o déjalo vacío.`,
      );
      ok = false;
    } else {
      result[measure.field] = reading.cm;
    }
  }
  return ok ? result : undefined;
}

/** A design of the project's own question, or `null` ("No sé"). */
function parseDesign(
  raw: string,
  project: ProjectKind,
  bag: ErrorBag,
): string | null | undefined {
  if (raw === '' || designQuestion(project) === null) return null;
  if (findDesign(project, raw)) return raw;
  bag.add(
    'projectDesign',
    'Elige un diseño de la lista, o “No sé, recomiéndenme”.',
  );
  return undefined;
}

/** `null` when empty, the id when valid, `undefined` (with an error) otherwise. */
function parseOptionalId<T extends string>(
  raw: string,
  isId: (value: string) => value is T,
  field: QuoteField,
  message: string,
  bag: ErrorBag,
): T | null | undefined {
  if (raw === '') return null;
  if (isId(raw)) return raw;
  bag.add(field, message);
  return undefined;
}

function parseDimensions(
  draft: QuoteDraft,
  names: MeasureNames,
  bag: ErrorBag,
): Dimensions | undefined {
  const [widthCm, depthCm, heightCm] = DIMENSION_FIELDS.map((field) =>
    bag.take(field, parseDimension(draft[field], field, names)),
  );
  if (
    widthCm === undefined ||
    depthCm === undefined ||
    heightCm === undefined
  ) {
    return undefined;
  }
  return { widthCm, depthCm, heightCm };
}

function validateCatalog(
  draft: QuoteDraft,
  catalog: readonly QuotableFurniture[],
  bag: ErrorBag,
): Omit<CatalogQuote, 'kind' | keyof QuoteBase> | undefined {
  const piece = catalog.find((item) => item.slug === draft.furnitureSlug);
  if (!piece) {
    bag.add('furnitureSlug', 'Elige un mueble del catálogo.');
    // Without the piece we can still check that wood and finish exist.
    if (draft.wood !== '' && !isWoodId(draft.wood)) {
      bag.add('wood', 'Elige una madera de la lista.');
    }
    validateFinish(draft, undefined, bag);
    return undefined;
  }

  const wood = validateWood(draft.wood, piece, bag);
  const finish = validateFinish(draft, piece, bag);
  const size = validateSize(draft, piece, catalog, bag);
  const fabric = validateFabric(draft.fabric, piece, bag);

  if (
    wood === undefined ||
    finish === undefined ||
    size === undefined ||
    fabric === undefined
  ) {
    return undefined;
  }
  return {
    furniture: {
      slug: piece.slug,
      name: piece.name,
      category: piece.category,
      upholstered: piece.upholstered,
      shape: piece.shape,
    },
    wood,
    ...finish,
    fabric,
    size,
    priceFrom: getPriceFrom(piece, wood),
  };
}

function validateWood(
  raw: string,
  piece: QuotableFurniture,
  bag: ErrorBag,
): WoodId | undefined {
  if (raw === '') {
    bag.add('wood', 'Elige una madera.');
    return undefined;
  }
  if (!isWoodId(raw)) {
    bag.add('wood', 'Elige una madera de la lista.');
    return undefined;
  }
  if (!piece.woods.some((option) => option.wood === raw)) {
    bag.add(
      'wood',
      `${piece.name} no se hace en ${getWood(raw).name}. Elige otra madera.`,
    );
    return undefined;
  }
  return raw;
}

/**
 * The tone and the protection (D-51): both optional ("No sé,
 * recomiéndenme"), offered by the piece when there is one, and the aged
 * white only under lacquer.
 */
function validateFinish(
  draft: Pick<QuoteDraft, 'tone' | 'protection'>,
  piece: QuotableFurniture | undefined,
  bag: ErrorBag,
):
  | { readonly tone: ToneId | null; readonly protection: ProtectionId | null }
  | undefined {
  const tone = parseOptionalId(
    draft.tone,
    isToneId,
    'tone',
    'Elige un tono de la lista, o “No sé, recomiéndenme”.',
    bag,
  );
  const protection = parseOptionalId(
    draft.protection,
    isProtectionId,
    'protection',
    'Elige una protección de la lista, o “No sé, recomiéndenme”.',
    bag,
  );
  if (tone === undefined || protection === undefined) return undefined;

  if (piece && tone !== null && !piece.tones.includes(tone)) {
    bag.add(
      'tone',
      `${piece.name} no se hace en tono ${getTone(tone).name.toLowerCase()}. Elige otro tono.`,
    );
    return undefined;
  }
  if (piece && protection !== null && !piece.protections.includes(protection)) {
    bag.add(
      'protection',
      `${piece.name} no se hace con ${getProtection(protection).name.toLowerCase()}. Elige otra protección.`,
    );
    return undefined;
  }
  if (tone !== null && protection !== null && !canProtect(tone, protection)) {
    bag.add(
      'protection',
      'El blanco envejecido solo se hace con laca. Elige laca mate.',
    );
    return undefined;
  }
  return { tone, protection };
}

/** Optional in upholstered pieces; ignored in the rest (D-47). */
function validateFabric(
  raw: string,
  piece: QuotableFurniture,
  bag: ErrorBag,
): FabricId | null | undefined {
  if (!piece.upholstered || raw === '') return null;
  if (isFabricId(raw)) return raw;
  bag.add('fabric', 'Elige una tela de la lista, o “Por definir”.');
  return undefined;
}

/**
 * The piece of the catalog that takes the measures typed in "Otra medida"
 * when this one cannot (D-49), for the form to offer it with a button.
 */
export function suggestOtherPiece<T extends QuotableFurniture>(
  draft: QuoteDraft,
  piece: T,
  catalog: readonly T[],
): T | undefined {
  if (draft.sizeKind !== 'custom' || !piece.customSizes) return undefined;
  const range = customSizeRange(piece);
  const names = measureNames(piece);
  const measures: { -readonly [K in keyof Dimensions]?: number } = {};
  let outside = false;
  for (const field of DIMENSION_FIELDS) {
    const parsed = parseDimension(draft[field], field, names);
    if (!parsed.ok) continue;
    measures[field] = parsed.value;
    outside ||= !isInRange(parsed.value, range[field]);
  }
  return outside ? findPieceThatFits(piece, measures, catalog) : undefined;
}

/** The fabric's visible name, or "Por definir". */
export function fabricName(fabric: FabricId | null): string {
  return fabric === null ? 'Por definir' : getFabric(fabric).name;
}

/** Each measure, or `null` when it is left empty (D-50). */
function parseOpenDimensions(
  draft: QuoteDraft,
  names: MeasureNames,
  bag: ErrorBag,
): OpenDimensions | undefined {
  const [widthCm, depthCm, heightCm] = DIMENSION_FIELDS.map((field) =>
    draft[field].trim() === ''
      ? null
      : bag.take(field, parseDimension(draft[field], field, names)),
  );
  if (
    widthCm === undefined ||
    depthCm === undefined ||
    heightCm === undefined
  ) {
    return undefined;
  }
  return { widthCm, depthCm, heightCm };
}

/**
 * Within what this piece can be (D-49); beyond, another piece of the
 * catalog or, if none takes it, a custom project. Measures left "por
 * definir" are not checked.
 */
function withinRange(
  measures: OpenDimensions,
  piece: QuotableFurniture,
  catalog: readonly QuotableFurniture[],
  bag: ErrorBag,
): boolean {
  const range = customSizeRange(piece);
  const names = measureNames(piece);
  const typed: { -readonly [K in keyof Dimensions]?: number } = {};
  const outside: DimensionField[] = [];
  for (const field of DIMENSION_FIELDS) {
    const value = measures[field];
    if (value === null) continue;
    typed[field] = value;
    if (!isInRange(value, range[field])) outside.push(field);
  }
  if (outside.length === 0) return true;
  const other = findPieceThatFits(piece, typed, catalog);
  for (const field of outside) {
    const way = other
      ? `Para ${typed[field]} cm te sirve el ${other.name}.`
      : 'Si necesitas otra medida, cuéntanos tu proyecto a medida.';
    bag.add(
      field,
      `Escribe ${names[field].name} ${formatRange(range[field])}. ${way}`,
    );
  }
  return false;
}

function validateSize(
  draft: QuoteDraft,
  piece: QuotableFurniture,
  catalog: readonly QuotableFurniture[],
  bag: ErrorBag,
): QuoteSize | undefined {
  if (draft.sizeKind === 'custom') {
    if (!piece.customSizes) {
      bag.add(
        'sizeLabel',
        `${piece.name} solo se hace en los tamaños de la lista.`,
      );
      return undefined;
    }
    // With help (D-50) each measure is optional; without it, all three
    // are needed.
    const names = measureNames(piece);
    const measures = draft.measureAdvice
      ? parseOpenDimensions(draft, names, bag)
      : parseDimensions(draft, names, bag);
    if (measures === undefined || !withinRange(measures, piece, catalog, bag)) {
      return undefined;
    }
    const { widthCm, depthCm, heightCm } = measures;
    return widthCm !== null && depthCm !== null && heightCm !== null
      ? {
          kind: 'custom',
          dimensions: { widthCm, depthCm, heightCm },
          advice: draft.measureAdvice,
        }
      : { kind: 'advice', measures };
  }

  if (draft.sizeLabel === '') {
    bag.add('sizeLabel', 'Elige un tamaño.');
    return undefined;
  }
  const size = piece.sizes.find((item) => item.label === draft.sizeLabel);
  if (!size) {
    bag.add('sizeLabel', 'Elige uno de los tamaños de la lista.');
    return undefined;
  }
  const { label, widthCm, depthCm, heightCm } = size;
  return {
    kind: 'standard',
    label,
    dimensions: { widthCm, depthCm, heightCm },
  };
}
