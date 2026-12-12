/**
 * JSON-LD for search engines (RNF-04). Plain objects: the layout serializes
 * them into <script type="application/ld+json">.
 */

import {
  getCategory,
  getLowestPriceFrom,
  getWood,
  type Furniture,
} from './catalog';
import { SHOP } from './shop';

/** schema.org FurnitureStore of the workshop, honest about being a demo. */
export function buildStoreJsonLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    name: SHOP.fullName,
    description: `${SHOP.tagline} en ${SHOP.town}, ${SHOP.region}. Taller ficticio: una demo de AndeanCode.`,
    url: new URL('/', siteUrl).href,
    foundingDate: String(SHOP.foundedYear),
    // Town only, no street (D-20).
    address: {
      '@type': 'PostalAddress',
      addressLocality: SHOP.town,
      addressRegion: SHOP.region,
      addressCountry: 'CO',
    },
    areaServed: SHOP.deliveryTowns,
    openingHoursSpecification: SHOP.hours.map((hours) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: hours.days,
      opens: hours.opens,
      closes: hours.closes,
    })),
  };
}

/**
 * schema.org Product of a piece. `offers` only when there is a known "from"
 * price: an AggregateOffer whose lowPrice is the lowest one (D-14). The
 * image URLs are absolute (data/ and the page build them).
 */
export function buildProductJsonLd(
  furniture: Pick<
    Furniture,
    'name' | 'summary' | 'category' | 'woods' | 'slug'
  >,
  pageUrl: string,
  imageUrls: readonly string[],
) {
  const lowPrice = getLowestPriceFrom(furniture);
  const prices = furniture.woods.filter((option) => option.priceFrom !== null);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: furniture.name,
    description: furniture.summary,
    url: pageUrl,
    sku: furniture.slug,
    image: imageUrls,
    category: getCategory(furniture.category).name,
    material: furniture.woods
      .map((option) => getWood(option.wood).name)
      .join(', '),
    brand: { '@type': 'Brand', name: SHOP.name },
    ...(lowPrice === null
      ? {}
      : {
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'COP',
            lowPrice,
            offerCount: prices.length,
          },
        }),
  };
}

/**
 * Serializes JSON-LD for an inline <script>. "<" is escaped so no text can
 * close the script tag early.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, String.raw`\u003c`);
}
