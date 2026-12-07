import { describe, expect, it } from 'vitest';
import { SHOP } from './shop';
import { buildStoreJsonLd, serializeJsonLd } from './structured-data';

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
