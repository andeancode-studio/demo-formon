/**
 * What an image shows while it loads (D-100): its average color and, for
 * the large photos, a 16 px version blurred inside an SVG. Pure: the pixels
 * are read at build time by components/media/placeholder.ts (sharp); this
 * only turns them into CSS.
 */

/** An average color, one number from 0 to 255 per channel. */
export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** The tiny version of a photo: its bytes as base64 and its size in px. */
export interface Mini {
  base64: string;
  format: 'webp' | 'png' | 'jpeg';
  width: number;
  height: number;
}

const channel = (value: number) =>
  Math.round(Math.min(255, Math.max(0, value)))
    .toString(16)
    .padStart(2, '0');

/** `#rrggbb`, rounding and clamping each channel. */
export function toHex({ r, g, b }: Rgb): string {
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

/**
 * The mini blurred in an SVG, as a `data:` URL for `background-image`. The
 * blur lives in the SVG because a blurred background in CSS (filter on the
 * box) would blur the photo too. The alpha step keeps the blurred edges
 * opaque, so the color behind does not bleed in a halo.
 */
export function blurredMiniUrl(mini: Mini): string {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${mini.width} ${mini.height}' preserveAspectRatio='none'>` +
    `<filter id='b' color-interpolation-filters='sRGB'>` +
    `<feGaussianBlur stdDeviation='1'/>` +
    `<feComponentTransfer><feFuncA type='discrete' tableValues='1 1'/></feComponentTransfer>` +
    `</filter>` +
    `<image width='100%' height='100%' preserveAspectRatio='none' filter='url(#b)' ` +
    `href='data:image/${mini.format};base64,${mini.base64}'/>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * The `style` of the box behind the image: the color always; the blurred
 * mini over it when there is one, covering the box like the photo does.
 */
export function placeholderStyle(color: Rgb, mini?: Mini): string {
  const background = `background-color:${toHex(color)}`;
  if (!mini) return background;
  return (
    `${background};background-image:url("${blurredMiniUrl(mini)}");` +
    'background-size:cover;background-position:center'
  );
}
