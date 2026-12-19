/**
 * What a link to the site shows when it is shared on WhatsApp or a social
 * network (D-80): the text of the preview and the image of each category.
 * Pure: no Astro, no browser.
 */
import {
  getLowestPriceFrom,
  type Furniture,
  type FurnitureImage,
} from './catalog';
import { formatCop } from './money';

type SharedPiece = Pick<Furniture, 'name' | 'summary' | 'woods'>;

/**
 * "Comedor clásico en madera maciza, desde $3.650.000 (precio de
 * referencia). {summary}": the price comes first, because WhatsApp cuts the
 * description after two lines (CONTENIDO.md §12).
 */
export function pieceShareDescription(piece: SharedPiece): string {
  const price = getLowestPriceFrom(piece);
  const offer =
    price === null
      ? 'a cotizar'
      : `desde ${formatCop(price)} (precio de referencia)`;
  return `${piece.name} en madera maciza, ${offer}. ${piece.summary}`;
}

type CoverPiece<TImage> = Pick<
  Furniture<TImage>,
  'category' | 'featured' | 'images' | 'sizes'
>;

/**
 * The image of a category (Inicio's cards and its share preview): the
 * featured piece's room view, or else the first image of its tallest piece,
 * so it does not repeat the featured cards below it.
 */
export function categoryCover<TImage>(
  pieces: readonly CoverPiece<TImage>[],
  categoryId: string,
): FurnitureImage<TImage> | undefined {
  const inCategory = pieces.filter((piece) => piece.category === categoryId);
  const featured = inCategory.find((piece) => piece.featured);
  if (featured) return featured.images[1] ?? featured.images[0];
  const tallest = (piece: CoverPiece<TImage>) =>
    Math.max(...piece.sizes.map((size) => size.heightCm));
  const [first] = [...inCategory].sort((a, b) => tallest(b) - tallest(a));
  return first?.images[0];
}
