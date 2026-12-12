import { describe, expect, it } from 'vitest';
import { SHOP } from './shop';
import {
  buildProductJsonLd,
  buildStoreJsonLd,
  serializeJsonLd,
} from './structured-data';

const SITE = 'https://demo-formon.andeancode.workers.dev';

describe('buildStoreJsonLd', () => {
  const store = buildStoreJsonLd(SITE);

  it('describes a FurnitureStore and says it is a demo', () => {
    expect(store['@type']).toBe('FurnitureStore');
    expect(store.name).toBe('Formón · Taller de muebles');
    expect(store.description).toContain('ficticio');
    expect(store.url).toBe(`${SITE}/`);
  });

  it('gives the town but no street address (D-20)', () => {
    expect(store.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'El Retiro',
      addressRegion: 'Antioquia',
      addressCountry: 'CO',
    });
    expect(store.address).not.toHaveProperty('streetAddress');
  });

  it('lists the opening hours of CONTENIDO.md §8', () => {
    expect(store.openingHoursSpecification).toEqual([
      expect.objectContaining({ opens: '08:00', closes: '17:30' }),
      expect.objectContaining({
        dayOfWeek: ['Saturday'],
        opens: '08:00',
        closes: '13:00',
      }),
    ]);
    expect(store.openingHoursSpecification[0]?.dayOfWeek).toHaveLength(5);
  });

  it('serves the delivery towns', () => {
    expect(store.areaServed).toEqual(SHOP.deliveryTowns);
  });
});

describe('buildProductJsonLd', () => {
  const piece = {
    name: 'Comedor clásico',
    slug: 'comedor-clasico',
    summary: 'Mesa rectangular con seis u ocho sillas.',
    category: 'comedores' as const,
    woods: [
      { wood: 'flor-morado' as const, priceFrom: null },
      { wood: 'cedro' as const, priceFrom: null },
    ],
  };
  const url = `${SITE}/catalogo/comedores/comedor-clasico`;
  const images = [`${SITE}/_astro/comedor-clasico-1.jpg`];

  it('describes the piece with its category, woods and images', () => {
    expect(buildProductJsonLd(piece, url, images)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Comedor clásico',
      description: 'Mesa rectangular con seis u ocho sillas.',
      url,
      sku: 'comedor-clasico',
      image: images,
      category: 'Comedores',
      material: 'Flor morado (roble), Cedro',
      brand: { '@type': 'Brand', name: 'Formón' },
    });
  });

  it('has no offers while every price is "A cotizar" (D-14)', () => {
    expect(buildProductJsonLd(piece, url, images)).not.toHaveProperty('offers');
  });

  it('offers the lowest known "from" price in COP', () => {
    const priced = {
      ...piece,
      woods: [
        { wood: 'flor-morado' as const, priceFrom: 1_850_000 },
        { wood: 'cedro' as const, priceFrom: 1_700_000 },
        { wood: 'nogal-cafetero' as const, priceFrom: null },
      ],
    };
    expect(buildProductJsonLd(priced, url, images).offers).toEqual({
      '@type': 'AggregateOffer',
      priceCurrency: 'COP',
      lowPrice: 1_700_000,
      offerCount: 2,
    });
  });
});

describe('serializeJsonLd', () => {
  it('escapes "<" so a text cannot close the <script> tag', () => {
    const json = serializeJsonLd({
      name: '</script><script>alert(1)</script>',
    });
    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual({
      name: '</script><script>alert(1)</script>',
    });
  });
});
