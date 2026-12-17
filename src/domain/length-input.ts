/**
 * What the customer types in a measure field, read as centimeters (D-56).
 *
 * People think of a room in meters: in the tests someone wrote 3 and 4 for a
 * 3 × 4 m space. So a measure may come in meters or centimeters, with a comma
 * or a point: "2,5", "2.5 m", "250" and "250 cm" are all 250 cm. Without a
 * unit, 10 or less is meters (no piece or space measures 10 cm) and more
 * than 10 is whole centimeters. Each screen checks its own range afterwards.
 *
 * Pure: no Astro, Preact or browser APIs (ARQUITECTURA.md §3).
 */

export type LengthError =
  /** "abc", "2 m 50": not a measure. */
  | 'not-a-number'
  /** "-3" */
  | 'negative'
  /** "0", "0,0" */
  | 'zero'
  /** "10,5", "250,5 cm": centimeters come whole. */
  | 'decimal-cm'
  /** "2,555" (too precise) or "1.000" (a thousands point). */
  | 'too-many-decimals';

export type LengthReading =
  | { readonly kind: 'empty' }
  | {
      readonly kind: 'ok';
      readonly cm: number;
      /** How it was read: "Entendimos 2,5 m = 250 cm" only for meters. */
      readonly unit: 'm' | 'cm';
    }
  | { readonly kind: 'error'; readonly reason: LengthError };

/** Below or at this, a bare number is meters. */
export const METERS_UP_TO = 10;

const METERS = new Set(['m', 'mt', 'mts', 'metro', 'metros']);
const CENTIMETERS = new Set([
  'cm',
  'cms',
  'centimetro',
  'centimetros',
  'centímetro',
  'centímetros',
]);

// Sign, whole part, optional decimals after a comma or a point, optional
// unit (letters), optional final dot ("250 cm.").
const LENGTH = /^(-?)\s*(\d+)(?:[.,](\d+))?\s*([a-zí]+)?\.?$/;

export function parseLengthCm(raw: string): LengthReading {
  const text = raw.trim().toLowerCase();
  if (text === '') return { kind: 'empty' };
  const match = LENGTH.exec(text);
  if (!match) return error('not-a-number');
  const [, sign = '', whole = '', decimals = '', unitText] = match;
  const unit = readUnit(unitText, whole, decimals);
  if (unit === null) return error('not-a-number');
  if (sign) return error('negative');
  if (decimals.length > 2) return error('too-many-decimals');

  if (unit === 'cm') {
    if (/[1-9]/.test(decimals)) return error('decimal-cm');
    const cm = Number(whole);
    return cm === 0 ? error('zero') : { kind: 'ok', cm, unit };
  }
  // Meters, counted in whole centimeters from the digits (no floating point):
  // "2,5" is 2 m and 50 cm.
  const cm = Number(whole) * 100 + Number(decimals.padEnd(2, '0'));
  return cm === 0 ? error('zero') : { kind: 'ok', cm, unit };
}

function readUnit(
  unitText: string | undefined,
  whole: string,
  decimals: string,
): 'm' | 'cm' | null {
  if (unitText === undefined) {
    return Number(`${whole}.${decimals || '0'}`) <= METERS_UP_TO ? 'm' : 'cm';
  }
  if (METERS.has(unitText)) return 'm';
  if (CENTIMETERS.has(unitText)) return 'cm';
  return null;
}

const error = (reason: LengthError): LengthReading => ({
  kind: 'error',
  reason,
});

/**
 * What to do, for a measure named like "el largo" or "el espacio al frente"
 * (all the names are masculine). The texts are in CONTENIDO.md §9.
 */
export function lengthErrorMessage(reason: LengthError, name: string): string {
  switch (reason) {
    case 'not-a-number':
      return `Escribe ${name} con números: en metros (2,5) o en centímetros (250).`;
    case 'negative':
      return `Escribe ${name} sin el signo menos.`;
    case 'zero':
      return `${capitalize(name)} no puede ser 0: escríbelo en metros (2,5) o en centímetros (250).`;
    case 'decimal-cm':
      return 'Los centímetros van sin decimales. Si son metros, agrega «m» (10,5 m).';
    case 'too-many-decimals':
      return `Escribe ${name} en centímetros sin puntos (1000) o en metros con hasta dos decimales (2,55).`;
  }
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** 250 → "2,5"; 255 → "2,55"; 300 → "3". Meters with a decimal comma. */
export function formatMeters(cm: number): string {
  const whole = Math.floor(cm / 100);
  const rest = String(cm % 100)
    .padStart(2, '0')
    .replace(/0+$/, '');
  return rest === '' ? String(whole) : `${whole},${rest}`;
}

/** "Entendimos 2,5 m = 250 cm", or nothing when it was typed in cm. */
export function lengthNotice(reading: LengthReading): string | null {
  return reading.kind === 'ok' && reading.unit === 'm'
    ? `Entendimos ${formatMeters(reading.cm)} m = ${reading.cm} cm`
    : null;
}

/** "360 × 270 cm (3,6 × 2,7 m)": the big figures, also in meters (D-56). */
export function formatAreaWithMeters(widthCm: number, depthCm: number): string {
  return `${widthCm} × ${depthCm} cm (${formatMeters(widthCm)} × ${formatMeters(depthCm)} m)`;
}
