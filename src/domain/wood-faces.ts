/**
 * How a wood paints the faces of the drawing (D-60): the grain, a layer of
 * the wood's reference color (CONTENIDO.md §3) over it, and a wash per face
 * (lighter on top, darker on the sides), like colored pencil on the paper.
 * WoodPatterns.astro builds the SVG patterns from these layers.
 *
 * The reference color covers 70 % of the grain so the wood shows on the
 * surfaces (the table top, the fronts), and not only on the edges: with the
 * old light washes the top of cedro, flor morado and nogal differed by a
 * ΔE2000 of 3 to 3.6, barely noticeable.
 */

export type DrawingFace = 'frente' | 'arriba' | 'lado';

export interface FaceWash {
  readonly color: string;
  /** 0 to 1; 0 = no wash. */
  readonly opacity: number;
}

/** How much of the grain the reference color covers. */
export const WOOD_TINT_OPACITY = 0.7;

export const FACE_WASHES: Readonly<Record<DrawingFace, FaceWash>> = {
  frente: { color: '#fcfcfa', opacity: 0 },
  arriba: { color: '#fcfcfa', opacity: 0.15 },
  lado: { color: '#24272b', opacity: 0.2 },
};

/**
 * The average color of a face: `grain` is the average color of the wood's
 * photo, `swatch` its reference color. Hex in, hex out ("#a46444").
 */
export function faceColor(
  grain: string,
  swatch: string,
  face: DrawingFace,
): string {
  const tinted = mix(grain, swatch, WOOD_TINT_OPACITY);
  const wash = FACE_WASHES[face];
  return mix(tinted, wash.color, wash.opacity);
}

/** WCAG contrast ratio between two colors, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

function mix(base: string, over: string, amount: number): string {
  const from = channels(base);
  const to = channels(over);
  return `#${from
    .map((value, index) =>
      Math.round(value + ((to[index] ?? value) - value) * amount)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

function channels(hex: string): number[] {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match?.[1]) throw new RangeError(`Not a #rrggbb color: ${hex}`);
  const digits = match[1];
  return [0, 2, 4].map((start) =>
    Number.parseInt(digits.slice(start, start + 2), 16),
  );
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
