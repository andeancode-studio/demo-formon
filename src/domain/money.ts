/**
 * Prices in Colombian pesos (COP) and the reference-price texts (D-72,
 * CONTENIDO.md §6). Prices are whole pesos (no cents), written as Colombian
 * shops do on their price tags: "$1.850.000".
 */

const GROUPED = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

/** Text shown when a piece has no price yet (D-14). */
export const PRICE_ON_REQUEST = 'A cotizar';

/** The label of the price in the WhatsApp message (D-72). */
export const REFERENCE_PRICE_LABEL = 'Precio de referencia';

/**
 * The reference prices already include IVA: every source of the research
 * was a consumer price, which by article 26 of Ley 1480 includes taxes
 * (D-90). The page says so next to the price; the message does not.
 */
export const TAX_INCLUDED = 'IVA incluido';

/** The label of the price in "Tu pedido" and "Tu mueble" (D-90). */
export const REFERENCE_PRICE_SUMMARY_LABEL = `${REFERENCE_PRICE_LABEL}, ${TAX_INCLUDED}`;

/** The one line under the price on the piece page (D-72, D-90). */
export const REFERENCE_PRICE_NOTE =
  'Precio de referencia con IVA incluido. El final depende de la madera, la medida y el acabado.';

/** Said once in the catalog, next to the count of pieces (D-90). */
export const CATALOG_PRICES_NOTE = 'Precios de referencia con IVA incluido.';

/** A custom project has no price on the page: why, in one sentence. */
export const CUSTOM_PROJECT_PRICE =
  'A cotizar: lo calculamos con tus medidas y te lo enviamos en 1 a 2 días hábiles.';

/**
 * "$1.850.000": dot as thousands separator, no decimals and no space after
 * the sign (D-72). Intl's currency style would add a space ("$ 1.850.000").
 */
export function formatCop(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`formatCop needs a finite number, got ${amount}`);
  }
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}$${GROUPED.format(Math.abs(rounded))}`;
}

/** "desde $1.850.000", or "A cotizar" when the price is `null`. */
export function formatPriceFrom(price: number | null): string {
  return price === null ? PRICE_ON_REQUEST : `desde ${formatCop(price)}`;
}

export interface ReferencePriceContext {
  /** How many pieces are ordered: from 2 on, the price says "cada uno". */
  readonly quantity?: number;
  /** Measures of their own: the "from" is that of the standard size. */
  readonly customSize?: boolean;
}

/**
 * The reference price of an order (D-72): "desde $3.650.000", plus
 * "cada uno" when there are several and "en el tamaño estándar" with
 * measures of their own, so the message never promises a price that does
 * not apply. "A cotizar" when the price is `null`.
 */
export function formatReferencePrice(
  price: number | null,
  { quantity = 1, customSize = false }: ReferencePriceContext = {},
): string {
  if (price === null) return PRICE_ON_REQUEST;
  const extras = [
    quantity > 1 ? 'cada uno' : null,
    customSize ? 'en el tamaño estándar' : null,
  ].filter((extra): extra is string => extra !== null);
  return [formatPriceFrom(price), extras.join(', ')].filter(Boolean).join(' ');
}
