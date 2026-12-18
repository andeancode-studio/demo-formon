/**
 * Catalog domain: types, fixed lists (CONTENIDO.md §2–§5, §4b and §9) and pure helpers.
 *
 * Each fixed list starts as a `const` tuple of ids. The id type is derived from
 * it, and the details live in a `Record<Id, …>`, so TypeScript fails the build
 * if an id has no details. The Zod schema in content.config.ts reuses the same
 * tuples, so the allowed values exist in one place only.
 */

import type { FrontColumn, ShapeId } from './furniture-shape';
import { measureNames, type MeasureNames } from './measure-names';

// ── Limits shared with the content schema and the quote validation ──────────

export const MIN_DIMENSION_CM = 20;
export const MAX_DIMENSION_CM = 400;
export const SUMMARY_MAX_LENGTH = 140;
export const MAX_IMAGES = 3;

// ── Categories ───────────────────────────────────────────────────────────────

export const CATEGORY_IDS = [
  'comedores',
  'salas',
  'alcobas',
  'auxiliares',
] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  readonly id: CategoryId;
  readonly name: string;
  readonly description: string;
}

const CATEGORY_DETAILS: Readonly<Record<CategoryId, Omit<Category, 'id'>>> = {
  comedores: {
    name: 'Comedores',
    description: 'Mesas y sillas para reunir a la familia, de 4 a 10 puestos',
  },
  salas: {
    name: 'Salas',
    description: 'Sofás, poltronas y mesas en madera maciza',
  },
  alcobas: {
    name: 'Alcobas',
    description: 'Camas, nocheros, escaparates y cómodas',
  },
  auxiliares: {
    name: 'Auxiliares',
    description: 'Bancas, consolas, bibliotecas y butacos',
  },
};

export const CATEGORIES: readonly Category[] = CATEGORY_IDS.map((id) => ({
  id,
  ...CATEGORY_DETAILS[id],
}));

// ── Woods ────────────────────────────────────────────────────────────────────

export const WOOD_IDS = [
  'pino-patula',
  'flor-morado',
  'nogal-cafetero',
  'cedro',
] as const;
export type WoodId = (typeof WOOD_IDS)[number];

export interface Wood {
  readonly id: WoodId;
  readonly name: string;
  /** Reference color for the swatch (CONTENIDO.md §3). */
  readonly swatch: string;
  readonly description: string;
  /** Relative price: 1 = $, 2 = $$, 3 = $$$. */
  readonly priceTier: 1 | 2 | 3;
}

const WOOD_DETAILS: Readonly<Record<WoodId, Omit<Wood, 'id'>>> = {
  'pino-patula': {
    name: 'Pino pátula inmunizado',
    swatch: '#D9B98C',
    description:
      'Clara y liviana; la opción más económica. Inmunizada contra insectos y humedad',
    priceTier: 1,
  },
  'flor-morado': {
    name: 'Flor morado (roble)',
    swatch: '#B88A5E',
    description: 'Veta marcada y tono cálido; muy usada en comedores y alcobas',
    priceTier: 2,
  },
  'nogal-cafetero': {
    name: 'Nogal cafetero',
    swatch: '#8B6243',
    description: 'Tono medio y veta fina; elegante y resistente',
    priceTier: 2,
  },
  cedro: {
    name: 'Cedro',
    swatch: '#B3704D',
    description: 'Aromática, estable y fácil de tallar; tono rojizo',
    // Same tier as flor morado and nogal cafetero (D-40).
    priceTier: 2,
  },
};

export const WOODS: readonly Wood[] = WOOD_IDS.map((id) => ({
  id,
  ...WOOD_DETAILS[id],
}));

// ── Finishes: a tone and a protection (CONTENIDO.md §4, D-51) ─────────────

export const TONE_IDS = [
  'natural',
  'miel',
  'nogal',
  'wengue',
  'blanco-envejecido',
] as const;
export type ToneId = (typeof TONE_IDS)[number];

/**
 * The layer that simulates a tone over the grain of the wood: a stain
 * multiplies its color; the white is a veil laid on top. `null` = the wood
 * as it is.
 */
export interface ToneTint {
  readonly color: string;
  readonly blend: 'multiply' | 'normal';
  /** 0 to 1. */
  readonly opacity: number;
}

export interface Tone {
  readonly id: ToneId;
  readonly name: string;
  readonly description: string;
  readonly tint: ToneTint | null;
}

const TONE_DETAILS: Readonly<Record<ToneId, Omit<Tone, 'id'>>> = {
  natural: {
    name: 'Natural',
    description: 'El color propio de la madera, sin tinte',
    tint: null,
  },
  miel: {
    name: 'Miel',
    description: 'Dorado y cálido',
    tint: { color: '#DDB070', blend: 'multiply', opacity: 1 },
  },
  nogal: {
    name: 'Nogal',
    description: 'Café medio',
    tint: { color: '#8A6B55', blend: 'multiply', opacity: 1 },
  },
  wengue: {
    name: 'Wengué',
    description: 'Café muy oscuro, casi negro',
    tint: { color: '#3D302A', blend: 'multiply', opacity: 1 },
  },
  'blanco-envejecido': {
    name: 'Blanco envejecido',
    description:
      'Blanco suave que deja ver la veta, estilo campestre. Solo con laca',
    tint: { color: '#F1ECE2', blend: 'normal', opacity: 0.7 },
  },
};

export const TONES: readonly Tone[] = TONE_IDS.map((id) => ({
  id,
  ...TONE_DETAILS[id],
}));

export const PROTECTION_IDS = ['aceite', 'laca-mate'] as const;
export type ProtectionId = (typeof PROTECTION_IDS)[number];

export interface Protection {
  readonly id: ProtectionId;
  readonly name: string;
  readonly description: string;
}

const PROTECTION_DETAILS: Readonly<
  Record<ProtectionId, Omit<Protection, 'id'>>
> = {
  aceite: {
    name: 'Aceite',
    description: 'Se ve y se siente natural. Se renueva fácil en casa',
  },
  'laca-mate': {
    name: 'Laca mate',
    description: 'Aguanta el agua y las manchas. La mejor para comedores',
  },
};

export const PROTECTIONS: readonly Protection[] = PROTECTION_IDS.map((id) => ({
  id,
  ...PROTECTION_DETAILS[id],
}));

/**
 * Whether a tone can take a protection: oil yellows the white over time, so
 * the aged white only goes with lacquer (D-51).
 */
export function canProtect(tone: ToneId, protection: ProtectionId): boolean {
  return tone !== 'blanco-envejecido' || protection === 'laca-mate';
}

// ── Fabrics of the upholstered pieces (CONTENIDO.md §4b, D-47) ──────────────

export const FABRIC_IDS = ['lino', 'chenille', 'pana', 'antifluido'] as const;
export type FabricId = (typeof FABRIC_IDS)[number];

export interface Fabric {
  readonly id: FabricId;
  readonly name: string;
  readonly description: string;
}

const FABRIC_DETAILS: Readonly<Record<FabricId, Omit<Fabric, 'id'>>> = {
  lino: {
    name: 'Lino',
    description: 'Fresco y natural. Se arruga un poco con el uso',
  },
  chenille: {
    name: 'Chenille',
    description: 'Suave y gruesa. Aguanta el uso de todos los días',
  },
  pana: {
    name: 'Pana',
    description: 'Suave como el terciopelo, de color intenso',
  },
  antifluido: {
    name: 'Antifluido',
    description:
      'Lo que se riega no la traspasa y se limpia fácil. Buena con niños y mascotas',
  },
};

export const FABRICS: readonly Fabric[] = FABRIC_IDS.map((id) => ({
  id,
  ...FABRIC_DETAILS[id],
}));

// ── Delivery options of the quote form (CONTENIDO.md §9) ─────────────────────

export const DELIVERY_IDS = [
  'medellin',
  'valle-aburra',
  'el-retiro',
  'la-ceja',
  'rionegro',
  'llanogrande',
  'oriente',
  'otro',
  'recoger',
] as const;
export type DeliveryId = (typeof DELIVERY_IDS)[number];

/**
 * - `place`: a known place; the message uses its name.
 * - `ask-place`: the customer must type the town; `region` (if any) is added
 *   in parentheses so the workshop can estimate the shipping cost.
 * - `pickup`: the customer picks the order up at the workshop.
 */
export type DeliveryKind = 'place' | 'ask-place' | 'pickup';

export interface DeliveryOption {
  readonly id: DeliveryId;
  readonly name: string;
  readonly kind: DeliveryKind;
  readonly region?: string;
}

const DELIVERY_DETAILS: Readonly<
  Record<DeliveryId, Omit<DeliveryOption, 'id'>>
> = {
  medellin: { name: 'Medellín', kind: 'place' },
  'valle-aburra': {
    name: 'Otro municipio del Valle de Aburrá',
    kind: 'ask-place',
    region: 'Valle de Aburrá',
  },
  'el-retiro': { name: 'El Retiro', kind: 'place' },
  'la-ceja': { name: 'La Ceja', kind: 'place' },
  rionegro: { name: 'Rionegro', kind: 'place' },
  llanogrande: { name: 'Llanogrande', kind: 'place' },
  oriente: {
    name: 'Otro municipio del Oriente',
    kind: 'ask-place',
    region: 'Oriente',
  },
  otro: { name: 'Otro', kind: 'ask-place' },
  recoger: { name: 'Recojo en el taller', kind: 'pickup' },
};

export const DELIVERY_OPTIONS: readonly DeliveryOption[] = DELIVERY_IDS.map(
  (id) => ({ id, ...DELIVERY_DETAILS[id] }),
);

// ── Furniture ────────────────────────────────────────────────────────────────

export interface Dimensions {
  readonly widthCm: number;
  readonly depthCm: number;
  readonly heightCm: number;
}

export interface Size extends Dimensions {
  /** Visible name of the size, e.g. "6 puestos". */
  readonly label: string;
}

/** Lead time in weeks (CONTENIDO.md §5). */
export interface LeadTime {
  readonly min: number;
  readonly max: number;
}

export interface WoodOption {
  readonly wood: WoodId;
  /** "From" price in COP, or `null` when it is quoted on request (D-14). */
  readonly priceFrom: number | null;
}

// ── Image origin (D-33, D-35) ────────────────────────────────────────────────

export const IMAGE_SOURCE_IDS = ['photo', 'generated', 'placeholder'] as const;
export type ImageSource = (typeof IMAGE_SOURCE_IDS)[number];

const IMAGE_CAPTIONS: Readonly<Record<ImageSource, string>> = {
  photo: 'Foto de ejemplo',
  generated: 'Imagen ilustrativa generada con IA',
  placeholder: 'Ilustración provisional',
};

/** The caption that says where an image comes from (D-35). */
export function imageCaption(source: ImageSource): string {
  return IMAGE_CAPTIONS[source];
}

export interface FurnitureImage<TImage> {
  readonly src: TImage;
  readonly alt: string;
  readonly source: ImageSource;
  /** The wood the image shows: one of the piece's woods (CONTENIDO.md §1). */
  readonly wood: WoodId;
}

/**
 * A catalog piece. `TImage` is the image type of the framework (Astro's
 * `ImageMetadata` in data/), so the domain stays free of Astro imports.
 */
export interface Furniture<TImage = unknown> {
  /** The JSON file name, also the last URL segment. */
  readonly slug: string;
  readonly name: string;
  readonly category: CategoryId;
  /** Kind of silhouette drawn by the measure plan (D-34). */
  readonly shape: ShapeId;
  /** Columns of a cabinet's front, left to right (D-42). */
  readonly front?: readonly FrontColumn[];
  /** A table with a shelf between its legs (D-42). */
  readonly lowerShelf?: boolean;
  /** A dining table drawn with benches instead of chairs (D-57). */
  readonly seating?: 'benches';
  readonly summary: string;
  readonly description: string;
  readonly woods: readonly WoodOption[];
  /** The tones and protections it is made in (D-51). */
  readonly tones: readonly ToneId[];
  readonly protections: readonly ProtectionId[];
  readonly sizes: readonly Size[];
  readonly customSizes: boolean;
  readonly leadTimeWeeks: LeadTime;
  /** Cushions in a fabric the customer picks (D-47). */
  readonly upholstered: boolean;
  readonly images: readonly FurnitureImage<TImage>[];
  readonly featured: boolean;
}

/** Every image shows one of the woods the piece is offered in. */
export function imageWoodsAreOffered(
  piece: Pick<Furniture, 'woods' | 'images'>,
): boolean {
  const offered = new Set(piece.woods.map((option) => option.wood));
  return piece.images.every((image) => offered.has(image.wood));
}

/** Every tone the piece offers has a protection it can take (D-51). */
export function tonesCanBeProtected(
  piece: Pick<Furniture, 'tones' | 'protections'>,
): boolean {
  return piece.tones.every((tone) =>
    piece.protections.some((protection) => canProtect(tone, protection)),
  );
}

/**
 * The wood checked when the page opens: the one the cover image shows, so
 * the photo and the chosen wood match. The first offered wood if the cover
 * shows another one (the schema does not allow it).
 */
export function coverWood(
  piece: Pick<Furniture, 'woods' | 'images'>,
): WoodId | undefined {
  const shown = piece.images[0]?.wood;
  const offered = piece.woods.some((option) => option.wood === shown);
  return offered ? shown : piece.woods[0]?.wood;
}

// ── Slugs ────────────────────────────────────────────────────────────────────

/** Lowercase letters and digits in words joined by single hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * The slug of a catalog file: its name without ".json" (CONTENIDO.md §1).
 * Only kebab-case names are accepted, so the slug is exactly the file name
 * and the file system makes it unique. The content loader calls this, so a
 * bad name fails the build.
 */
export function slugFromFileName(fileName: string): string {
  const slug = fileName.replace(/\.json$/, '');
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(
      `"${fileName}": el nombre del archivo es el slug del mueble. Escríbelo en minúsculas, sin tildes ni espacios y con guiones (por ejemplo, comedor-clasico.json).`,
    );
  }
  return slug;
}

// ── Lookups and type guards ──────────────────────────────────────────────────

export function getCategory(id: CategoryId): Category {
  return { id, ...CATEGORY_DETAILS[id] };
}

export function getWood(id: WoodId): Wood {
  return { id, ...WOOD_DETAILS[id] };
}

export function getTone(id: ToneId): Tone {
  return { id, ...TONE_DETAILS[id] };
}

export function getProtection(id: ProtectionId): Protection {
  return { id, ...PROTECTION_DETAILS[id] };
}

export function getFabric(id: FabricId): Fabric {
  return { id, ...FABRIC_DETAILS[id] };
}

export function getDeliveryOption(id: DeliveryId): DeliveryOption {
  return { id, ...DELIVERY_DETAILS[id] };
}

/** Narrows a form value (a plain string) to a known id. */
function isOneOf<T extends string>(
  ids: readonly T[],
  value: string,
): value is T {
  return (ids as readonly string[]).includes(value);
}

export const isCategoryId = (value: string): value is CategoryId =>
  isOneOf(CATEGORY_IDS, value);
export const isWoodId = (value: string): value is WoodId =>
  isOneOf(WOOD_IDS, value);
export const isToneId = (value: string): value is ToneId =>
  isOneOf(TONE_IDS, value);
export const isProtectionId = (value: string): value is ProtectionId =>
  isOneOf(PROTECTION_IDS, value);
export const isFabricId = (value: string): value is FabricId =>
  isOneOf(FABRIC_IDS, value);
export const isDeliveryId = (value: string): value is DeliveryId =>
  isOneOf(DELIVERY_IDS, value);

// ── Furniture helpers ────────────────────────────────────────────────────────

type Priced = Pick<Furniture, 'woods'>;

/** "From" price of a piece in one wood; `null` if not offered or on request. */
export function getPriceFrom(furniture: Priced, wood: WoodId): number | null {
  return (
    furniture.woods.find((option) => option.wood === wood)?.priceFrom ?? null
  );
}

/** Lowest known "from" price of a piece, for cards; `null` if none is known. */
export function getLowestPriceFrom(furniture: Priced): number | null {
  const prices = furniture.woods
    .map((option) => option.priceFrom)
    .filter((price): price is number => price !== null);
  return prices.length > 0 ? Math.min(...prices) : null;
}

/** Whether a piece is made in a wood. */
export function offersWood(furniture: Priced, wood: WoodId): boolean {
  return furniture.woods.some((option) => option.wood === wood);
}

/** Site path of a piece: /catalogo/<category>/<slug>. */
export function getFurniturePath(
  furniture: Pick<Furniture, 'category' | 'slug'>,
): string {
  return `/catalogo/${furniture.category}/${furniture.slug}`;
}

/**
 * Largest width, depth and height among the sizes (each one on its own).
 * The measure plan uses it as `fitTo`, so every size shares one scale.
 */
export function getLargestDimensions(sizes: readonly Dimensions[]): Dimensions {
  if (sizes.length === 0) {
    throw new RangeError('getLargestDimensions needs at least one size');
  }
  return {
    widthCm: Math.max(...sizes.map((size) => size.widthCm)),
    depthCm: Math.max(...sizes.map((size) => size.depthCm)),
    heightCm: Math.max(...sizes.map((size) => size.heightCm)),
  };
}

/** "De 3 a 5 semanas", or "2 semanas" when both ends match (CONTENIDO.md §5). */
export function formatLeadTime({ min, max }: LeadTime): string {
  const weeks = (count: number) => (count === 1 ? 'semana' : 'semanas');
  return min === max
    ? `${min} ${weeks(min)}`
    : `De ${min} a ${max} ${weeks(max)}`;
}

/** "180 × 90 × 76 cm" (width × depth × height). */
export function formatDimensions(dimensions: Dimensions): string {
  const { widthCm, depthCm, heightCm } = dimensions;
  return `${widthCm} × ${depthCm} × ${heightCm} cm`;
}

const SEATS_LABEL = /^(\d+) puestos?$/i;

/**
 * Spanish writes "u" instead of "o" before a word that sounds with "o":
 * among numbers, the ones read as "ocho…" (8, 80–89, 800–899, 8 000…) and
 * "once" (11, 11 000–11 999).
 */
function orBefore(seats: number): 'o' | 'u' {
  const digits = String(seats);
  return digits.startsWith('8') || seats === 11 || /^11\d{3}$/.test(digits)
    ? 'u'
    : 'o';
}

/**
 * How many people fit, from the size labels "N puestos" (CONTENIDO.md §6,
 * D-54): "4 puestos", "6 u 8 puestos", "4, 6 u 8 puestos". Null when no
 * label says it, or when the name already does ("Comedor compacto 4
 * puestos"), so it is never invented nor repeated.
 */
export function seatingLabel(
  furniture: Pick<Furniture, 'name' | 'sizes'>,
): string | null {
  if (/\bpuestos?\b/i.test(furniture.name)) return null;
  const seats = [
    ...new Set(
      furniture.sizes.flatMap((size) => {
        const match = SEATS_LABEL.exec(size.label.trim());
        return match ? [Number(match[1])] : [];
      }),
    ),
  ].sort((a, b) => a - b);
  const last = seats.at(-1);
  if (last === undefined) return null;
  const unit = last === 1 && seats.length === 1 ? 'puesto' : 'puestos';
  if (seats.length === 1) return `${last} ${unit}`;
  const rest = seats.slice(0, -1).join(', ');
  return `${rest} ${orBefore(last)} ${last} ${unit}`;
}

/**
 * "180 cm de largo, 90 de ancho y 76 de alto": accessible text of the plan,
 * with the names of the piece's measures (D-56).
 */
export function describeDimensions(
  dimensions: Dimensions,
  names: MeasureNames = measureNames(),
): string {
  const { widthCm, depthCm, heightCm } = dimensions;
  return `${widthCm} cm de ${names.widthCm.short}, ${depthCm} de ${names.depthCm.short} y ${heightCm} de ${names.heightCm.short}`;
}
