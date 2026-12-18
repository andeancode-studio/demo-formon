import { describe, expect, it } from 'vitest';
import type { CatalogQuote, CustomQuote } from './quote';
import {
  GENERIC_WHATSAPP_MESSAGE,
  buildQuoteMessage,
  buildWhatsAppUrl,
} from './whatsapp';

const SITE = 'https://demo-formon.andeancode.workers.dev';

const catalogQuote: CatalogQuote = {
  kind: 'catalog',
  furniture: {
    slug: 'comedor-clasico',
    name: 'Comedor clásico',
    category: 'comedores',
    shape: 'table',
    upholstered: false,
  },
  wood: 'flor-morado',
  tone: 'miel',
  protection: 'laca-mate',
  fabric: null,
  size: {
    kind: 'standard',
    label: '6 puestos',
    dimensions: { widthCm: 180, depthCm: 90, heightCm: 76 },
  },
  priceFrom: 1_850_000,
  space: null,
  quantity: 1,
  delivery: { option: 'llanogrande', place: null },
  name: 'Laura Restrepo',
  comments: 'Es para la finca, lo necesitamos antes del 15 de diciembre.',
};

const customQuote: CustomQuote = {
  kind: 'custom',
  description:
    'Clóset de tres cuerpos con puertas corredizas para la alcoba principal.',
  wood: 'cedro',
  tone: null,
  protection: null,
  dimensions: { widthCm: 240, depthCm: 60, heightCm: 230 },
  space: null,
  quantity: 1,
  delivery: { option: 'oriente', place: 'Guarne' },
  name: 'Andrés',
  comments: null,
};

describe('buildQuoteMessage: catalog piece', () => {
  it('matches the approved format (CONTENIDO.md §9)', () => {
    expect(buildQuoteMessage(catalogQuote, { siteUrl: SITE })).toBe(
      [
        'Hola, Formón. Quiero cotizar este mueble de su página:',
        '',
        '*Comedor clásico*',
        'Tamaño: 6 puestos, 180 × 90 × 76 cm (largo × ancho × alto)',
        'Madera: Flor morado (roble)',
        'Tono: Miel',
        'Protección: Laca mate',
        'Cantidad: 1',
        'Precio en la página: desde $ 1.850.000',
        'Entrega en: Llanogrande',
        '',
        'Nombre: Laura Restrepo',
        'Comentarios: Es para la finca, lo necesitamos antes del 15 de diciembre.',
        '',
        'https://demo-formon.andeancode.workers.dev/catalogo/comedores/comedor-clasico',
      ].join('\n'),
    );
  });

  it('leaves out the price line when the price is null', () => {
    const message = buildQuoteMessage({ ...catalogQuote, priceFrom: null });
    expect(message).not.toContain('Precio');
    expect(message).toContain('Cantidad: 1\nEntrega en: Llanogrande');
  });

  it('leaves out the comments and the link when there are none', () => {
    const message = buildQuoteMessage({ ...catalogQuote, comments: null });
    expect(message.endsWith('Nombre: Laura Restrepo')).toBe(true);
  });

  it('writes custom measures as "a medida"', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      size: {
        kind: 'custom',
        dimensions: { widthCm: 200, depthCm: 95, heightCm: 76 },
        advice: false,
      },
    });
    expect(message).toContain(
      'Tamaño: a medida, 200 × 95 × 76 cm (largo × ancho × alto)\nMadera:',
    );
  });

  it('asks for help with the measures when the customer wants it (D-49)', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      size: {
        kind: 'custom',
        dimensions: { widthCm: 200, depthCm: 95, heightCm: 76 },
        advice: true,
      },
    });
    expect(message).toContain(
      '(largo × ancho × alto)\nQuiero que me asesoren con las medidas.\nMadera:',
    );
  });

  it('leaves the measures "por definir" with help (D-50)', () => {
    const lines = (widthCm: number | null) =>
      buildQuoteMessage({
        ...catalogQuote,
        size: {
          kind: 'advice',
          measures: { widthCm, depthCm: null, heightCm: null },
        },
      }).split(String.fromCharCode(10));
    expect(lines(null).slice(3, 5)).toEqual([
      'Tamaño: a medida, por definir',
      'Quiero que me asesoren con las medidas.',
    ]);
    expect(lines(300)[3]).toBe(
      'Tamaño: a medida, largo 300 cm; lo demás por definir',
    );
  });

  it('builds the link from a site URL with a trailing slash', () => {
    const message = buildQuoteMessage(catalogQuote, { siteUrl: `${SITE}/` });
    expect(message).toContain(`\n${SITE}/catalogo/comedores/comedor-clasico`);
  });
});

describe('buildQuoteMessage: tone and protection (D-51)', () => {
  it('asks the workshop for the one the customer left out', () => {
    expect(buildQuoteMessage({ ...catalogQuote, protection: null })).toContain(
      'Tono: Miel\nProtección: Que el taller me recomiende\nCantidad',
    );
    expect(buildQuoteMessage({ ...catalogQuote, tone: null })).toContain(
      'Tono: Que el taller me recomiende\nProtección: Laca mate',
    );
  });

  it('writes one line when both are left to the workshop', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      tone: null,
      protection: null,
    });
    expect(message).toContain(
      'Madera: Flor morado (roble)\nAcabado: Que el taller me recomiende\nCantidad: 1',
    );
    expect(message).not.toContain('Tono:');
  });

  it('names the tones with their accents', () => {
    expect(
      buildQuoteMessage({
        ...customQuote,
        tone: 'wengue',
        protection: 'aceite',
      }),
    ).toContain('Tono: Wengué\nProtección: Aceite');
  });
});

describe('buildQuoteMessage: custom project', () => {
  it('matches the approved format, with "Por definir" for missing data', () => {
    expect(buildQuoteMessage(customQuote, { siteUrl: SITE })).toBe(
      [
        'Hola, Formón. Quiero cotizar un *proyecto a medida*:',
        '',
        'Clóset de tres cuerpos con puertas corredizas para la alcoba principal.',
        '',
        'Medidas: 240 × 60 × 230 cm (ancho × fondo × alto)',
        'Madera: Cedro',
        'Acabado: Que el taller me recomiende',
        'Cantidad: 1',
        'Entrega en: Guarne (Oriente)',
        '',
        'Nombre: Andrés',
      ].join('\n'),
    );
  });

  it('says "Por definir" for measures and wood too', () => {
    const message = buildQuoteMessage({
      ...customQuote,
      wood: null,
      dimensions: null,
    });
    expect(message).toContain('Medidas: Por definir\nMadera: Por definir');
  });

  it('keeps line breaks typed in the description', () => {
    const message = buildQuoteMessage({
      ...customQuote,
      description: 'Cocina en L.\nMesón de 3 m.',
    });
    expect(message).toContain('\n\nCocina en L.\nMesón de 3 m.\n\n');
  });
});

describe('buildQuoteMessage: fabric and space (D-47, D-48)', () => {
  const sofa: CatalogQuote = {
    ...catalogQuote,
    furniture: {
      slug: 'sofa-madera',
      name: 'Sofá de madera con cojines',
      category: 'salas',
      upholstered: true,
      shape: 'sofa',
    },
  };

  it('writes the fabric after the protection, only in upholstered pieces', () => {
    const lines = buildQuoteMessage({ ...sofa, fabric: 'antifluido' }).split(
      '\n',
    );
    expect(lines.indexOf('Tela: Antifluido')).toBe(
      lines.indexOf('Protección: Laca mate') + 1,
    );
    expect(buildQuoteMessage(sofa)).toContain('Tela: Por definir');
    expect(buildQuoteMessage(catalogQuote)).not.toContain('Tela:');
  });

  it('writes the space after the size, as given', () => {
    const lines = buildQuoteMessage({
      ...catalogQuote,
      space: { widthCm: 320, depthCm: 400 },
    }).split('\n');
    expect(lines[4]).toBe(
      'Espacio disponible: 320 × 400 cm (largo × ancho del comedor)',
    );
    expect(lines[3]).toMatch(/^Tamaño:/);
    expect(
      buildQuoteMessage({
        ...catalogQuote,
        space: { widthCm: 320, depthCm: null },
      }),
    ).toContain('Espacio disponible: 320 cm de largo del comedor');
    expect(
      buildQuoteMessage({ ...sofa, space: { widthCm: 320, depthCm: 400 } }),
    ).toContain(
      'Tamaño: 6 puestos, 180 × 90 × 76 cm (ancho × fondo × alto)\nEspacio disponible: 320 × 400 cm (largo de la pared × espacio al frente)',
    );
    expect(
      buildQuoteMessage({
        ...customQuote,
        space: { widthCm: null, depthCm: 400 },
      }),
    ).toContain(
      'Medidas: 240 × 60 × 230 cm (ancho × fondo × alto)\nEspacio disponible: 400 cm de espacio al frente',
    );
  });
});

describe('buildQuoteMessage: delivery line', () => {
  it.each([
    [{ option: 'medellin', place: null }, 'Entrega en: Medellín'],
    [
      { option: 'valle-aburra', place: 'Envigado' },
      'Entrega en: Envigado (Valle de Aburrá)',
    ],
    [
      { option: 'otro', place: 'Santa Fe de Antioquia' },
      'Entrega en: Santa Fe de Antioquia',
    ],
    [{ option: 'recoger', place: null }, 'Entrega: lo recojo en el taller'],
    // Not produced by validateQuote, but the message must not break.
    [
      { option: 'oriente', place: null },
      'Entrega en: Otro municipio del Oriente',
    ],
  ] as const)('%o → %s', (delivery, line) => {
    expect(buildQuoteMessage({ ...customQuote, delivery })).toContain(
      `\n${line}\n`,
    );
  });
});

describe('buildWhatsAppUrl', () => {
  it('uses wa.me without a number when there is none (D-12)', () => {
    expect(buildWhatsAppUrl('Hola')).toBe('https://wa.me/?text=Hola');
    expect(buildWhatsAppUrl('Hola', '')).toBe('https://wa.me/?text=Hola');
  });

  it('keeps only the digits of the number', () => {
    expect(buildWhatsAppUrl('Hola', '+57 300 123-4567')).toBe(
      'https://wa.me/573001234567?text=Hola',
    );
  });

  it('encodes accents, ñ, line breaks, spaces, $ and &', () => {
    const url = buildWhatsAppUrl('Ñame y café\nTotal: $ 5 & más');
    expect(url).toBe(
      'https://wa.me/?text=%C3%91ame%20y%20caf%C3%A9%0ATotal%3A%20%24%205%20%26%20m%C3%A1s',
    );
  });

  it('round-trips the whole message through the URL', () => {
    const message = buildQuoteMessage(catalogQuote, { siteUrl: SITE });
    const url = new URL(buildWhatsAppUrl(message, '573001234567'));
    expect(url.origin + url.pathname).toBe('https://wa.me/573001234567');
    expect(url.searchParams.get('text')).toBe(message);
  });
});

describe('GENERIC_WHATSAPP_MESSAGE', () => {
  it('is the message of the floating button, encoded in the link (RF-09)', () => {
    expect(GENERIC_WHATSAPP_MESSAGE).toBe(
      'Hola, vi su página y quiero información',
    );
    expect(buildWhatsAppUrl(GENERIC_WHATSAPP_MESSAGE)).toBe(
      'https://wa.me/?text=Hola%2C%20vi%20su%20p%C3%A1gina%20y%20quiero%20informaci%C3%B3n',
    );
  });
});
