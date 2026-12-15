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
import { formatPriceFrom } from './money';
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

/** The fictitious workshop the message is addressed to (CONTENIDO.md §8). */
export const SHOP_NAME = SHOP.name;

/** Message of the floating WhatsApp button (RF-09). */
export const GENERIC_WHATSAPP_MESSAGE =
  'Hola, vi su página y quiero información';

const TO_BE_DEFINED = 'Por definir';
/** With "Otra medida", when the customer asks for help (D-49). */
const MEASURE_ADVICE = 'Quiero que me asesoren con las medidas.';
const AXES = '(ancho × fondo × alto)';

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

const OPEN_MEASURE_NAMES = {
  widthCm: 'ancho',
  depthCm: 'fondo',
  heightCm: 'alto',
} as const;

/** "por definir", or "ancho 300 cm; lo demás por definir" (D-50). */
function openMeasuresText(measures: OpenDimensions): string {
  const typed = (Object.keys(OPEN_MEASURE_NAMES) as (keyof OpenDimensions)[])
    .filter((key) => measures[key] !== null)
    .map((key) => `${OPEN_MEASURE_NAMES[key]} ${measures[key]} cm`);
  return typed.length === 0
    ? 'por definir'
    : `${typed.join(' y ')}; lo demás por definir`;
}

/** Each element is one line; `''` is a blank line and `null` is skipped. */
type Lines = (string | null)[];

function catalogLines(quote: CatalogQuote, siteUrl?: string): Lines {
  const { size } = quote;
  const sizeText =
    size.kind === 'standard'
      ? `${size.label}, ${formatDimensions(size.dimensions)} ${AXES}`
      : size.kind === 'custom'
        ? `a medida, ${formatDimensions(size.dimensions)} ${AXES}`
        : `a medida, ${openMeasuresText(size.measures)}`;
  const advice =
    size.kind === 'advice' || (size.kind === 'custom' && size.advice);

  return [
    `Hola, ${SHOP_NAME}. Quiero cotizar este mueble de su página:`,
    '',
    `*${quote.furniture.name}*`,
    `Tamaño: ${sizeText}`,
    advice ? MEASURE_ADVICE : null,
    spaceLine(quote.space),
    `Madera: ${woodName(quote.wood)}`,
    ...finishLines(quote),
    quote.furniture.upholstered ? `Tela: ${fabricName(quote.fabric)}` : null,
    `Cantidad: ${quote.quantity}`,
    quote.priceFrom === null
      ? null
      : `Precio en la página: ${formatPriceFrom(quote.priceFrom)}`,
    deliveryLine(quote.delivery),
    '',
    ...customerLines(quote),
    ...(siteUrl === undefined
      ? []
      : ['', new URL(getFurniturePath(quote.furniture), siteUrl).href]),
  ];
}

function customLines(quote: CustomQuote): Lines {
  const measures =
    quote.dimensions === null
      ? TO_BE_DEFINED
      : `${formatDimensions(quote.dimensions)} ${AXES}`;

  return [
    `Hola, ${SHOP_NAME}. Quiero cotizar un *proyecto a medida*:`,
    '',
    quote.description,
    '',
    `Medidas: ${measures}`,
    spaceLine(quote.space),
    `Madera: ${woodName(quote.wood)}`,
    ...finishLines(quote),
    `Cantidad: ${quote.quantity}`,
    deliveryLine(quote.delivery),
    '',
    ...customerLines(quote),
  ];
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

/** "Espacio disponible: 320 × 400 cm (ancho × fondo)", if given (D-48). */
function spaceLine(space: QuoteSpace | null): string | null {
  if (space === null) return null;
  const { widthCm, depthCm } = space;
  const text =
    widthCm !== null && depthCm !== null
      ? `${widthCm} × ${depthCm} cm (ancho × fondo)`
      : widthCm !== null
        ? `${widthCm} cm de ancho`
        : `${depthCm} cm de fondo`;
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
