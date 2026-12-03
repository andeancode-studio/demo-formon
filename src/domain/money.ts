/**
 * Prices in Colombian pesos (COP). Prices are whole pesos (no cents), as
 * Colombian shops write them: "$ 1.850.000".
 */

const COP_FORMAT = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Text shown when a piece has no price yet (D-14). */
export const PRICE_ON_REQUEST = 'A cotizar';

/**
 * "$ 1.850.000": dot as thousands separator, no decimals. The space after
 * "$" is a no-break space (U+00A0), so the sign never ends a line alone.
 */
export function formatCop(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`formatCop needs a finite number, got ${amount}`);
  }
  return COP_FORMAT.format(Math.round(amount));
}

/** "desde $ 1.850.000", or "A cotizar" when the price is `null`. */
export function formatPriceFrom(price: number | null): string {
  return price === null ? PRICE_ON_REQUEST : `desde ${formatCop(price)}`;
}
