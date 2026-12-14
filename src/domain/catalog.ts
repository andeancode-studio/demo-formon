/**
 * Catalog domain: types, fixed lists (CONTENIDO.md §2–§5, §4b and §9) and pure helpers.
 *
 * Each fixed list starts as a `const` tuple of ids. The id type is derived from
 * it, and the details live in a `Record<Id, …>`, so TypeScript fails the build
 * if an id has no details. The Zod schema in content.config.ts reuses the same
 * tuples, so the allowed values exist in one place only.
 */

import type { FrontColumn, ShapeId } from './furniture-shape';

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
    swatch: '#9C5B3C',
    description: 'Aromática, estable y fácil de tallar; tono rojizo',
    // Same tier as flor morado and nogal cafetero (D-40).
    priceTier: 2,
  },
};

export const WOODS: readonly Wood[] = WOOD_IDS.map((id) => ({
  id,
  ...WOOD_DETAILS[id],
}));

// ── Finishes ─────────────────────────────────────────────────────────────────

export const FINISH_IDS = [
  'natural',
  'laca-mate',
  'entintado',
  'patinado',
] as const;
export type FinishId = (typeof FINISH_IDS)[number];

export interface Finish {
  readonly id: FinishId;
  readonly name: string;
  readonly description: string;
}

const FINISH_DETAILS: Readonly<Record<FinishId, Omit<Finish, 'id'>>> = {
  natural: {
    name: 'Natural al aceite',
    description: 'Mate, deja ver la veta; se renueva fácil',
  },
  'laca-mate': {
    name: 'Laca catalizada mate',
    description: 'Protege del agua y las manchas; ideal para comedores',
  },
  entintado: {
    name: 'Entintado (miel, nogal o wengué)',
    description: 'Cambia el tono de la madera sin tapar la veta',
  },
  patinado: {
    name: 'Patinado blanco hueso',
    description: 'Envejecido suave, estilo campestre',
  },
};

export const FINISHES: readonly Finish[] = FINISH_IDS.map((id) => ({
  id,
  ...FINISH_DETAILS[id],
}));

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
    description:
      'Fresco y natural, de textura suave; se arruga un poco con el uso',
  },
  chenille: {
    name: 'Chenille',
    description: 'Suave al tacto y resistente al uso diario',
  },
  pana: {
    name: 'Pana',
    description: 'Aterciopelada, de tono profundo',
  },
  antifluido: {
    name: 'Antifluido',
    description: 'Repele líquidos y manchas; ideal con niños y mascotas',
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
  readonly summary: string;
  readonly description: string;
  readonly woods: readonly WoodOption[];
  readonly finishes: readonly FinishId[];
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

export function getFinish(id: FinishId): Finish {
  return { id, ...FINISH_DETAILS[id] };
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
export const isFinishId = (value: string): value is FinishId =>
  isOneOf(FINISH_IDS, value);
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

/** "180 cm de ancho, 90 de fondo y 76 de alto": accessible text of the plan. */
export function describeDimensions(dimensions: Dimensions): string {
  const { widthCm, depthCm, heightCm } = dimensions;
  return `${widthCm} cm de ancho, ${depthCm} de fondo y ${heightCm} de alto`;
}
