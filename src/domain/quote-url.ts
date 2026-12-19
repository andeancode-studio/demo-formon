/**
 * The URL of the quote form (CONTENIDO.md §9, D-45): what it accepts and how
 * the piece page builds the link. Pure: it receives the query string and the
 * catalog, and never trusts a value it cannot find there.
 *
 * /cotizar?mueble=comedor-clasico&madera=cedro&tamano=8+puestos
 * /cotizar?espacio-ancho=320&espacio-fondo=400   (from A medida, B6)
 * /cotizar?proyecto=cocina                      (the custom project, D-67)
 */

import { isWoodId, type WoodId } from './catalog';
import type { QuotableFurniture } from './quote';
import { SPACE_MAX_CM, SPACE_MIN_CM } from './space-fit';
import { isProjectKind, type ProjectKind } from './custom-project';

export const QUOTE_PATH = '/cotizar';

/** The names of the parameters, in one place for the form and the links. */
export const QUOTE_PARAMS = {
  piece: 'mueble',
  wood: 'madera',
  size: 'tamano',
  spaceWidth: 'espacio-ancho',
  spaceDepth: 'espacio-fondo',
  project: 'proyecto',
} as const;

/** `proyecto=a-medida`: the "A medida" group of step 1, nothing chosen. */
export const ANY_PROJECT_PARAM = 'a-medida';

/** `tamano=otra-medida`: "Otra medida" chosen (the piece page link, D-49). */
export const CUSTOM_SIZE_PARAM = 'otra-medida';

/** What the URL chose; a value that is unknown or out of range is left out. */
export interface QuotePrefill {
  readonly furnitureSlug?: string;
  readonly wood?: WoodId;
  readonly sizeLabel?: string;
  /** "Otra medida", if the piece takes custom sizes. */
  readonly customSize?: true;
  readonly spaceWidthCm?: number;
  readonly spaceDepthCm?: number;
  /** A custom project, or `a-medida` to choose one at step 1 (D-67). */
  readonly project?: ProjectKind | typeof ANY_PROJECT_PARAM;
}

type PrefillPiece = Pick<
  QuotableFurniture,
  'slug' | 'woods' | 'sizes' | 'customSizes'
>;

/** Reads the query string of /cotizar (with or without the leading "?"). */
export function parseQuoteParams(
  search: string,
  catalog: readonly PrefillPiece[],
): QuotePrefill {
  const params = new URLSearchParams(search);
  const read = (name: string) => params.get(name)?.trim() ?? '';

  const piece = catalog.find((item) => item.slug === read(QUOTE_PARAMS.piece));
  const wood = read(QUOTE_PARAMS.wood);
  const sizeLabel = read(QUOTE_PARAMS.size);
  const spaceWidthCm = readSpace(read(QUOTE_PARAMS.spaceWidth));
  const spaceDepthCm = readSpace(read(QUOTE_PARAMS.spaceDepth));
  const project = read(QUOTE_PARAMS.project);
  // A piece wins: its page chose it.
  const projectChosen =
    !piece && (isProjectKind(project) || project === ANY_PROJECT_PARAM);

  return {
    ...(piece && { furnitureSlug: piece.slug }),
    ...(piece &&
      isWoodId(wood) &&
      piece.woods.some((option) => option.wood === wood) && { wood }),
    ...(piece &&
      piece.sizes.some((size) => size.label === sizeLabel) && { sizeLabel }),
    ...(piece?.customSizes &&
      sizeLabel === CUSTOM_SIZE_PARAM && { customSize: true as const }),
    ...(spaceWidthCm !== null && { spaceWidthCm }),
    ...(spaceDepthCm !== null && { spaceDepthCm }),
    ...(projectChosen && { project }),
  };
}

/**
 * Whole centimeters from 50 to 1000, like "¿Qué tamaño me cabe?"; anything
 * else is ignored. Only centimeters: the links are written by the site,
 * and a "5" here must not become 5 m (D-56 is for what people type).
 */
function readSpace(raw: string): number | null {
  const match = /^(\d+)\s*(?:cm)?$/i.exec(raw.trim());
  if (!match) return null;
  const value = Number(match[1]);
  return value >= SPACE_MIN_CM && value <= SPACE_MAX_CM ? value : null;
}

export interface QuoteLink {
  readonly furnitureSlug?: string;
  readonly wood?: string;
  readonly sizeLabel?: string;
  /** "Otra medida" instead of a size label. */
  readonly customSize?: boolean;
  readonly spaceWidthCm?: number;
  readonly spaceDepthCm?: number;
  readonly project?: ProjectKind | typeof ANY_PROJECT_PARAM;
}

/** "/cotizar?mueble=…&madera=…&tamano=…", with only the values given. */
export function buildQuoteHref(link: QuoteLink = {}): string {
  const params = new URLSearchParams();
  const add = (name: string, value: string | number | undefined) => {
    if (value !== undefined && value !== '') params.set(name, String(value));
  };
  add(QUOTE_PARAMS.piece, link.furnitureSlug);
  add(QUOTE_PARAMS.wood, link.wood);
  add(QUOTE_PARAMS.size, link.customSize ? CUSTOM_SIZE_PARAM : link.sizeLabel);
  add(QUOTE_PARAMS.spaceWidth, link.spaceWidthCm);
  add(QUOTE_PARAMS.spaceDepth, link.spaceDepthCm);
  add(QUOTE_PARAMS.project, link.project);
  const query = params.toString();
  return query === '' ? QUOTE_PATH : `${QUOTE_PATH}?${query}`;
}
