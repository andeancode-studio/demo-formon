/**
 * The WhatsApp order message (CONTENIDO.md §9, D-78) and its wa.me link
 * (D-12).
 *
 * The customer writes it, so it speaks in the first person. It goes in
 * sections with a *bold* title, and keeps apart what the customer chose
 * from what they want the workshop to recommend, so the owner can answer
 * with a price or a proposal without asking the same things again. Lines
 * and sections without data are left out. No emojis: each one adds 12
 * characters to the link.
 */

import {
  describeDimensions,
  getDeliveryOption,
  getFurniturePath,
  getProtection,
  getTone,
  getWood,
} from './catalog';
import { accessText } from './access';
import { formatMeters } from './length-input';
import { measureNames, spaceNames, type MeasureNames } from './measure-names';
import { REFERENCE_PRICE_LABEL, formatReferencePrice } from './money';
import {
  fabricName,
  type CatalogQuote,
  type CustomQuote,
  type OpenDimensions,
  type Quote,
} from './quote';
import { SHOP } from './shop';
import {
  DOOR_PLACE_TEXT,
  KITCHEN_LAYOUT_TEXT,
  PROJECT_STYLES,
  PROJECT_TIMES,
  designQuestion,
  findDesign,
  getOption,
  getProject,
  projectMeasures,
  type ProjectKind,
} from './custom-project';

/** The fictitious workshop the message is addressed to (CONTENIDO.md §8). */
export const SHOP_NAME = SHOP.name;

/** Message of the floating WhatsApp button (RF-09). */
export const GENERIC_WHATSAPP_MESSAGE =
  'Hola, vi su página y quiero información';

/** What the form shows when the customer leaves a choice to the workshop. */
export const RECOMMEND = 'Que el taller me recomiende';

/** Closes the custom project: the photos go in the same chat (D-67). */
export const PHOTOS_OFFER = 'Puedo mandarles fotos del espacio por este chat.';

export interface QuoteMessageOptions {
  /** Absolute site URL (e.g. https://demo-formon.andeancode.workers.dev). With it,
   * a catalog quote carries the link to the piece, and WhatsApp shows its photo. */
  readonly siteUrl?: string;
}

/** One paragraph of the message: its lines; `null` lines are skipped. */
type Block = readonly (string | null)[];

export function buildQuoteMessage(
  quote: Quote,
  options: QuoteMessageOptions = {},
): string {
  const blocks =
    quote.kind === 'catalog'
      ? catalogBlocks(quote, options.siteUrl)
      : customBlocks(quote);
  return blocks
    .map((block) => block.filter((line): line is string => line !== null))
    .filter((lines) => lines.length > 0)
    .map((lines) => lines.join('\n'))
    .join('\n\n');
}

/** A titled section; without lines it disappears. */
function section(title: string, lines: Block): Block {
  const kept = lines.filter((line): line is string => line !== null);
  return kept.length === 0 ? [] : [`*${title}*`, ...kept];
}

const item = (text: string) => `- ${text}`;

// ── A catalog piece ──────────────────────────────────────────────────────────

function catalogBlocks(quote: CatalogQuote, siteUrl?: string): Block[] {
  const { size, furniture } = quote;
  const names = measureNames(furniture);
  const advice =
    size.kind === 'advice' || (size.kind === 'custom' && size.advice);

  return [
    [
      `Hola, ${SHOP_NAME}. Soy ${quote.name} y quiero cotizar este mueble de su página:`,
    ],
    // The link right under the name: WhatsApp builds the preview, with the
    // photo, from the first link of the message.
    [
      `*${furniture.name}*`,
      siteUrl === undefined
        ? null
        : new URL(getFurniturePath(furniture), siteUrl).href,
    ],
    section('Lo que elegí', [
      `Tamaño: ${size.kind === 'standard' ? size.label : 'a mi medida'}`,
      size.kind === 'advice'
        ? openMeasuresLine(size.measures, names)
        : `Medidas: ${describeDimensions(size.dimensions, names)}`,
      `Madera: ${getWood(quote.wood).name}`,
      quote.tone === null ? null : `Tono: ${getTone(quote.tone).name}`,
      quote.protection === null
        ? null
        : `Protección: ${getProtection(quote.protection).name}`,
      furniture.upholstered && quote.fabric !== null
        ? `Tela: ${fabricName(quote.fabric)}`
        : null,
      `Cantidad: ${quote.quantity}`,
      quote.priceFrom === null
        ? null
        : `${REFERENCE_PRICE_LABEL}: ${formatReferencePrice(quote.priceFrom, {
            quantity: quote.quantity,
            customSize: size.kind !== 'standard',
          })}`,
    ]),
    section('Quiero que me recomienden', [
      advice ? item('Las medidas exactas') : null,
      ...finishToRecommend(quote),
      furniture.upholstered && quote.fabric === null
        ? item('La tela: quiero ver el muestrario')
        : null,
    ]),
    section('Mi espacio', spaceLines(quote)),
    ...deliveryBlocks(quote),
  ];
}

/**
 * "Medidas: 300 cm de largo; lo demás por definir" (D-50, D-56). With no
 * measure written, no line: the measures go under "recomienden".
 */
function openMeasuresLine(
  measures: OpenDimensions,
  names: MeasureNames,
): string | null {
  const keys = ['widthCm', 'depthCm', 'heightCm'] as const;
  const typed = keys
    .filter((key) => measures[key] !== null)
    .map((key) => `${measures[key]} cm de ${names[key].short}`);
  return typed.length === 0
    ? null
    : `Medidas: ${typed.join(' y ')}; lo demás por definir`;
}

/** The finish left to the workshop: both in one line, or the one left (D-51). */
function finishToRecommend(quote: CatalogQuote): Block {
  if (quote.tone === null && quote.protection === null) {
    return [item('El acabado: el tono y la protección')];
  }
  return [
    quote.tone === null ? item('El tono') : null,
    quote.protection === null ? item('La protección') : null,
  ];
}

/**
 * "Largo del comedor: 320 cm (3,2 m)": named after where the piece goes
 * (D-56), in centimeters for the workshop and meters as people think of
 * their space.
 */
function spaceLines(quote: CatalogQuote): Block {
  if (quote.space === null) return [];
  const names = spaceNames(quote.furniture);
  const line = (label: string, cm: number | null) =>
    cm === null ? null : `${label}: ${cm} cm (${formatMeters(cm)} m)`;
  return [
    line(names.widthCm.label, quote.space.widthCm),
    line(names.depthCm.label, quote.space.depthCm),
  ];
}

// ── A custom project (D-67) ──────────────────────────────────────────────────

const PROJECT_SECTION: Readonly<Record<ProjectKind, string>> = {
  cocina: 'Mi cocina',
  closet: 'Mi clóset',
  puerta: 'La puerta',
  otro: 'El mueble',
};

function customBlocks(quote: CustomQuote): Block[] {
  const severalDoors = quote.project === 'puerta' && quote.quantity > 1;
  const what = severalDoors
    ? `${quote.quantity} puertas a medida`
    : `${getProject(quote.project).inMessage ?? 'un mueble'} a medida`;

  return [
    [`Hola, ${SHOP_NAME}. Soy ${quote.name} y quiero cotizar ${what}.`],
    section(severalDoors ? 'Las puertas' : PROJECT_SECTION[quote.project], [
      quote.description,
      quote.layout === null
        ? null
        : `Forma: ${KITCHEN_LAYOUT_TEXT[quote.layout]}`,
      quote.doorPlace === null
        ? null
        : `Va: ${DOOR_PLACE_TEXT[quote.doorPlace]}`,
      ...projectMeasureLines(quote),
      quote.project === 'puerta' ? `Cantidad: ${quote.quantity}` : null,
    ]),
    section('Lo que elegí', projectChoices(quote)),
    section('Quiero que me recomienden', projectToRecommend(quote)),
    ...deliveryBlocks(quote),
    [PHOTOS_OFFER],
  ];
}

/**
 * One line per measure given, with its name: "Pared 1: 320 cm (3,2 m)".
 * Measures of the place carry the meters too; another piece is measured
 * like a piece, in centimeters only.
 */
function projectMeasureLines(quote: CustomQuote): Block {
  const given = projectMeasures(quote.project, quote.layout ?? '').flatMap(
    (measure) => {
      const cm = quote.measures[measure.field];
      return cm === undefined ? [] : [{ label: measure.label, cm }];
    },
  );
  if (given.length === 0) return ['Medidas: todavía no las tengo'];
  const meters = quote.project !== 'otro';
  return given.map(({ label, cm }) =>
    meters
      ? `${label}: ${cm} cm (${formatMeters(cm)} m)`
      : `${label}: ${cm} cm`,
  );
}

function projectChoices(quote: CustomQuote): Block {
  const design =
    quote.design === null ? undefined : findDesign(quote.project, quote.design);
  return [
    quote.style === null
      ? null
      : `Estilo: ${getOption(PROJECT_STYLES, quote.style).name}`,
    design === undefined ? null : `Diseño: ${design.inMessage}`,
    quote.wood === null ? null : `Madera: ${getWood(quote.wood).name}`,
  ];
}

function projectToRecommend(quote: CustomQuote): Block {
  const asksDesign = designQuestion(quote.project) !== null;
  const noStyle = quote.style === null;
  const noDesign = asksDesign && quote.design === null;
  return [
    noStyle && noDesign
      ? item('El estilo y el diseño')
      : noStyle
        ? item('El estilo')
        : noDesign
          ? item('El diseño')
          : null,
    quote.wood === null ? item('La madera') : null,
  ];
}

// ── Both: the delivery and the comments ──────────────────────────────────────

/**
 * "Entrega en: Guarne (Oriente)", the entrance and when (D-78), then the
 * comments in their own section.
 */
function deliveryBlocks(quote: Quote): Block[] {
  const { delivery } = quote;
  const option = getDeliveryOption(delivery.option);
  const when =
    quote.when === null
      ? null
      : `Para cuándo: ${getOption(PROJECT_TIMES, quote.when).name.toLowerCase()}`;
  const place =
    option.kind === 'place' || delivery.place === null
      ? option.name
      : option.region === undefined
        ? delivery.place
        : `${delivery.place} (${option.region})`;

  return [
    option.kind === 'pickup'
      ? section('Entrega', ['Lo recojo en el taller.', when])
      : section('Entrega e instalación', [
          `Entrega en: ${place}`,
          quote.access === null ? null : `Entrada: ${accessText(quote.access)}`,
          when,
        ]),
    section('Comentarios', [quote.comments]),
  ];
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
