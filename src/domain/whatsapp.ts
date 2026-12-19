/**
 * The WhatsApp order message (CONTENIDO.md §9) and its wa.me link (D-12).
 *
 * Fixed labels in a fixed order, so the carpenter reads it at a glance.
 * Optional lines are left out when empty. No emojis; only *bold*.
 */

import {
  formatDimensions,
  getDeliveryOption,
  getFurniturePath,
  getProtection,
  getTone,
  getWood,
  type ProtectionId,
  type ToneId,
  type WoodId,
} from './catalog';
import {
  axesText,
  measureNames,
  spaceNames,
  type MeasureNames,
  type NamedPiece,
} from './measure-names';
import { REFERENCE_PRICE_LABEL, formatReferencePrice } from './money';
import {
  fabricName,
  type CatalogQuote,
  type CustomQuote,
  type Quote,
  type QuoteDelivery,
  type OpenDimensions,
  type QuoteSpace,
} from './quote';
import { SHOP } from './shop';
import {
  DOOR_PLACE_TEXT,
  KITCHEN_LAYOUT_TEXT,
  PROJECT_STYLES,
  PROJECT_TIMES,
  findDesign,
  getOption,
  getProject,
  projectMeasures,
  type ProjectMeasure,
} from './custom-project';

/** The fictitious workshop the message is addressed to (CONTENIDO.md §8). */
export const SHOP_NAME = SHOP.name;

/** Message of the floating WhatsApp button (RF-09). */
export const GENERIC_WHATSAPP_MESSAGE =
  'Hola, vi su página y quiero información';

const TO_BE_DEFINED = 'Por definir';
/** With "Otra medida", when the customer asks for help (D-49). */
const MEASURE_ADVICE = 'Quiero que me asesoren con las medidas.';

export interface QuoteMessageOptions {
  /** Absolute site URL (e.g. https://demo-formon.andeancode.workers.dev). With it,
   * a catalog quote ends with the link to the piece, and WhatsApp shows its photo. */
  readonly siteUrl?: string;
}

export function buildQuoteMessage(
  quote: Quote,
  options: QuoteMessageOptions = {},
): string {
  const lines =
    quote.kind === 'catalog'
      ? catalogLines(quote, options.siteUrl)
      : customLines(quote);
  return lines.filter((line): line is string => line !== null).join('\n');
}

/** "por definir", or "largo 300 cm; lo demás por definir" (D-50, D-56). */
function openMeasuresText(
  measures: OpenDimensions,
  names: MeasureNames,
): string {
  const keys: readonly (keyof OpenDimensions)[] = [
    'widthCm',
    'depthCm',
    'heightCm',
  ];
  const typed = keys
    .filter((key) => measures[key] !== null)
    .map((key) => `${names[key].short} ${measures[key]} cm`);
  return typed.length === 0
    ? 'por definir'
    : `${typed.join(' y ')}; lo demás por definir`;
}

/** Each element is one line; `''` is a blank line and `null` is skipped. */
type Lines = (string | null)[];

/** "(largo × ancho × alto)": the measures as the customer named them (D-56). */
const axes = (names: MeasureNames) => `(${axesText(names)})`;

function catalogLines(quote: CatalogQuote, siteUrl?: string): Lines {
  const { size, furniture } = quote;
  const names = measureNames(furniture);
  const sizeText =
    size.kind === 'standard'
      ? `${size.label}, ${formatDimensions(size.dimensions)} ${axes(names)}`
      : size.kind === 'custom'
        ? `a medida, ${formatDimensions(size.dimensions)} ${axes(names)}`
        : `a medida, ${openMeasuresText(size.measures, names)}`;
  const advice =
    size.kind === 'advice' || (size.kind === 'custom' && size.advice);

  return [
    `Hola, ${SHOP_NAME}. Quiero cotizar este mueble de su página:`,
    '',
    `*${quote.furniture.name}*`,
    `Tamaño: ${sizeText}`,
    advice ? MEASURE_ADVICE : null,
    spaceLine(quote.space, furniture),
    `Madera: ${woodName(quote.wood)}`,
    ...finishLines(quote),
    quote.furniture.upholstered ? `Tela: ${fabricName(quote.fabric)}` : null,
    `Cantidad: ${quote.quantity}`,
    quote.priceFrom === null
      ? null
      : `${REFERENCE_PRICE_LABEL}: ${formatReferencePrice(quote.priceFrom, {
          quantity: quote.quantity,
          customSize: size.kind !== 'standard',
        })}`,
    deliveryLine(quote.delivery),
    '',
    ...customerLines(quote),
    ...(siteUrl === undefined
      ? []
      : ['', new URL(getFurniturePath(quote.furniture), siteUrl).href]),
  ];
}

/** Closes the custom project: the photos go in the same chat (D-67). */
export const PHOTOS_OFFER = 'Puedo mandarles fotos del espacio por este chat.';

function customLines(quote: CustomQuote): Lines {
  const { inMessage } = getProject(quote.project);
  const design =
    quote.design === null ? undefined : findDesign(quote.project, quote.design);
  const style =
    quote.style === null ? null : getOption(PROJECT_STYLES, quote.style).name;

  return [
    inMessage === null
      ? `Hola, ${SHOP_NAME}. Quiero cotizar un *proyecto a medida*:`
      : `Hola, ${SHOP_NAME}. Quiero cotizar un *proyecto a medida*: ${inMessage}.`,
    '',
    ...(quote.description === null ? [] : [quote.description, '']),
    quote.layout === null
      ? null
      : `Forma: ${KITCHEN_LAYOUT_TEXT[quote.layout]}`,
    quote.doorPlace === null ? null : `Va: ${DOOR_PLACE_TEXT[quote.doorPlace]}`,
    projectMeasuresLine(quote),
    ...(style === null && design === undefined
      ? [`Diseño: ${RECOMMEND}`]
      : [
          style === null ? null : `Estilo: ${style}`,
          design === undefined ? null : `Diseño: ${design.inMessage}`,
        ]),
    `Madera: ${quote.wood === null ? RECOMMEND : getWood(quote.wood).name}`,
    quote.project === 'puerta' ? `Cantidad: ${quote.quantity}` : null,
    quote.when === null
      ? null
      : `Para cuándo: ${getOption(PROJECT_TIMES, quote.when).name}`,
    deliveryLine(quote.delivery),
    '',
    ...customerLines(quote),
    '',
    PHOTOS_OFFER,
  ];
}

/**
 * "Medidas: pared 1 de 320 cm; alto hasta el techo de 240 cm", the door
 * as "Medidas del hueco: 100 × 220 cm (ancho × alto)" and another piece as
 * the catalog does (CONTENIDO.md §9); "por definir" without measures.
 */
function projectMeasuresLine(quote: CustomQuote): string {
  const asked = projectMeasures(quote.project, quote.layout ?? '');
  const given = asked.filter(
    (measure) => quote.measures[measure.field] !== undefined,
  );
  const cm = (measure: ProjectMeasure) => quote.measures[measure.field];
  const label = quote.project === 'puerta' ? 'Medidas del hueco' : 'Medidas';
  if (given.length === 0) return `${label}: por definir`;

  // A door and another piece read like a size: "100 × 220 cm (ancho × alto)".
  const likeASize = quote.project === 'puerta' || quote.project === 'otro';
  if (likeASize && given.length === asked.length) {
    const figures = given.map(cm).join(' × ');
    const axes = given.map((measure) => measure.short).join(' × ');
    return `${label}: ${figures} cm (${axes})`;
  }
  if (quote.project === 'otro') {
    const typed = given.map((measure) => `${measure.short} ${cm(measure)} cm`);
    return `${label}: ${typed.join(' y ')}; lo demás por definir`;
  }
  return `${label}: ${given
    .map((measure) => `${measure.short} de ${cm(measure)} cm`)
    .join('; ')}`;
}

function customerLines(quote: Quote): Lines {
  return [
    `Nombre: ${quote.name}`,
    quote.comments === null ? null : `Comentarios: ${quote.comments}`,
  ];
}

function woodName(wood: WoodId | null): string {
  return wood === null ? TO_BE_DEFINED : getWood(wood).name;
}

/** What the customer says when they leave the finish to the workshop (D-51). */
export const RECOMMEND = 'Que el taller me recomiende';

/**
 * "Tono: Miel" and "Protección: Laca mate"; a missing one says
 * "Que el taller me recomiende", and both missing make one line (D-51).
 */
function finishLines(quote: {
  readonly tone: ToneId | null;
  readonly protection: ProtectionId | null;
}): Lines {
  if (quote.tone === null && quote.protection === null) {
    return [`Acabado: ${RECOMMEND}`];
  }
  return [
    `Tono: ${quote.tone === null ? RECOMMEND : getTone(quote.tone).name}`,
    `Protección: ${
      quote.protection === null
        ? RECOMMEND
        : getProtection(quote.protection).name
    }`,
  ];
}

/**
 * "Espacio disponible: 320 × 400 cm (largo × ancho del comedor)", if given
 * (D-48), named after where the piece goes and always in centimeters (D-56).
 */
function spaceLine(
  space: QuoteSpace | null,
  piece?: NamedPiece,
): string | null {
  if (space === null) return null;
  const { widthCm, depthCm } = space;
  const names = spaceNames(piece);
  const text =
    widthCm !== null && depthCm !== null
      ? `${widthCm} × ${depthCm} cm (${names.axes})`
      : widthCm !== null
        ? `${widthCm} cm de ${names.widthCm.short}`
        : `${depthCm} cm de ${names.depthCm.short}`;
  return `Espacio disponible: ${text}`;
}

/** "Entrega en: Guarne (Oriente)", or the pickup line. */
function deliveryLine(delivery: QuoteDelivery): string {
  const option = getDeliveryOption(delivery.option);
  if (option.kind === 'pickup') return 'Entrega: lo recojo en el taller';
  if (option.kind === 'place' || delivery.place === null) {
    return `Entrega en: ${option.name}`;
  }
  return option.region === undefined
    ? `Entrega en: ${delivery.place}`
    : `Entrega en: ${delivery.place} (${option.region})`;
}

/**
 * wa.me link with the message (RF-07). With a phone number the chat opens
 * with that number; without one (D-12), WhatsApp lets the visitor pick the
 * chat. `encodeURIComponent` encodes accents, ñ and line breaks (%0A).
 */
export function buildWhatsAppUrl(message: string, phone?: string): string {
  const digits = (phone ?? '').replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
