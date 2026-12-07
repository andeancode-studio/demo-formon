/**
 * JSON-LD for search engines (RNF-04). Plain objects: the layout serializes
 * them into <script type="application/ld+json">.
 */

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
 * Serializes JSON-LD for an inline <script>. "<" is escaped so no text can
 * close the script tag early.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, String.raw`\u003c`);
}
