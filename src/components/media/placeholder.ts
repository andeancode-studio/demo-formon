/**
 * The color of each image while it loads (D-100), read from the file at
 * build time with sharp. Runs only in Node (the frontmatter of a component),
 * never in the browser. The CSS itself is domain/placeholder.ts.
 *
 * Usage, on the box right around the <img> (not on the <img>: a lazy image
 * fades in, and its own background would fade with it):
 *   <span class="frame" {...await placeholder(image)}>…</span>
 * The attributes are the style and `data-placeholder`, which global.css
 * and BaseLayout's script use to fade the lazy image in over the color.
 */
import type { ImageMetadata } from 'astro';
import sharp from 'sharp';
import { placeholderStyle, type Mini } from '../../domain/placeholder';

/** A type, not an interface: <Picture>'s pictureAttributes takes any
    data-* key, and only a type alias fits that index signature. */
export type PlaceholderAttributes = {
  style?: string;
  'data-placeholder'?: '';
};

/**
 * Astro keeps the path of every local image in `fsPath` (not enumerable
 * and not in the public type). Without it there is no placeholder, and the
 * e2e test of D-100 fails, so an Astro update cannot drop it unnoticed.
 */
type LocalImage = ImageMetadata & { fsPath?: string };

/** The width of the blurred mini, in px. */
const MINI_WIDTH = 16;

const cache = new Map<string, Promise<PlaceholderAttributes>>();

async function read(
  file: string,
  blur: boolean,
): Promise<PlaceholderAttributes> {
  const { channels } = await sharp(file).stats();
  const [r, g, b] = channels.map((stats) => stats.mean);
  const color = { r: r ?? 0, g: g ?? r ?? 0, b: b ?? r ?? 0 };
  let mini: Mini | undefined;
  if (blur) {
    const { data, info } = await sharp(file)
      .resize({ width: MINI_WIDTH })
      // At 16 px, lossy WebP shifts the hue (a white wall turned pink at
      // quality 50): quality 90 with full chroma halves the error for
      // about 80 bytes more per photo.
      .webp({ quality: 90, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });
    mini = {
      base64: data.toString('base64'),
      format: 'webp',
      width: info.width,
      height: info.height,
    };
  }
  return { style: placeholderStyle(color, mini), 'data-placeholder': '' };
}

/**
 * The attributes for the box behind `image`: its average color and, with
 * `blur` (large photos: cover, piece gallery, workshop and works), the
 * blurred mini. Each file is read once per build.
 */
export function placeholder(
  image: ImageMetadata,
  { blur = false }: { blur?: boolean } = {},
): Promise<PlaceholderAttributes> {
  const file = (image as LocalImage).fsPath;
  if (!file) return Promise.resolve({});
  const key = `${file}|${blur}`;
  let attributes = cache.get(key);
  if (!attributes) {
    attributes = read(file, blur);
    cache.set(key, attributes);
  }
  return attributes;
}
