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
  priceFrom: 3_650_000,
  space: null,
  quantity: 1,
  delivery: { option: 'llanogrande', place: null },
  access: null,
  when: null,
  name: 'Laura Restrepo',
  comments: 'Es para la finca, lo necesitamos antes del 15 de diciembre.',
};

const customQuote: CustomQuote = {
  kind: 'custom',
  project: 'otro',
  description: 'Escritorio de pared a pared para el estudio.',
  layout: null,
  doorPlace: null,
  measures: { widthCm: 240, depthCm: 60, heightCm: 75 },
  style: null,
  design: null,
  wood: 'cedro',
  when: null,
  access: null,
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
        'Precio de referencia: desde $3.650.000',
        'Entrega en: Llanogrande',
        '',
        'Nombre: Laura Restrepo',
        'Comentarios: Es para la finca, lo necesitamos antes del 15 de diciembre.',
        '',
        'https://demo-formon.andeancode.workers.dev/catalogo/comedores/comedor-clasico',
      ].join('\n'),
    );
  });

  it('says "cada uno" when there are several (D-72)', () => {
    const message = buildQuoteMessage({ ...catalogQuote, quantity: 2 });
    expect(message).toContain(
      'Precio de referencia: desde $3.650.000 cada uno',
    );
  });

  it('says the price is that of the standard size with own measures', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      size: {
        kind: 'custom',
        dimensions: { widthCm: 200, depthCm: 95, heightCm: 76 },
        advice: false,
      },
    });
    expect(message).toContain(
      'Precio de referencia: desde $3.650.000 en el tamaño estándar',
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
        ...catalogQuote,
        tone: 'wengue',
        protection: 'aceite',
      }),
    ).toContain('Tono: Wengué\nProtección: Aceite');
  });
});

describe('buildQuoteMessage: custom project (D-67)', () => {
  const kitchen: CustomQuote = {
    ...customQuote,
    project: 'cocina',
    description: null,
    layout: 'l',
    measures: { widthCm: 320, wallBCm: 240, heightCm: 240 },
    style: 'moderno',
    design: 'lisas',
    wood: 'flor-morado',
    when: '1-2-meses',
    delivery: { option: 'llanogrande', place: null },
  };

  it('matches the format of CONTENIDO.md §9 for a kitchen', () => {
    expect(buildQuoteMessage(kitchen, { siteUrl: SITE })).toBe(
      [
        'Hola, Formón. Quiero cotizar un *proyecto a medida*: una cocina.',
        '',
        'Forma: en L',
        'Medidas: pared 1 de 320 cm; pared 2 de 240 cm; alto hasta el techo de 240 cm',
        'Estilo: Moderno',
        'Diseño: puertas lisas',
        'Madera: Flor morado (roble)',
        'Para cuándo: En uno o dos meses',
        'Entrega en: Llanogrande',
        '',
        'Nombre: Andrés',
        '',
        'Puedo mandarles fotos del espacio por este chat.',
      ].join('\n'),
    );
  });

  it('leaves the design and the wood to the workshop in one line each', () => {
    const message = buildQuoteMessage({
      ...kitchen,
      layout: null,
      measures: {},
      style: null,
      design: null,
      wood: null,
      when: null,
    });
    expect(message).toContain(
      'Medidas: por definir\nDiseño: Que el taller me recomiende\nMadera: Que el taller me recomiende\nEntrega en:',
    );
    expect(message).not.toContain('Forma:');
    expect(message).not.toContain('Para cuándo:');
  });

  it('writes only the style or only the design when one is missing', () => {
    expect(buildQuoteMessage({ ...kitchen, design: null })).toContain(
      'Estilo: Moderno\nMadera:',
    );
    expect(buildQuoteMessage({ ...kitchen, style: null })).toContain(
      'Medidas: pared 1 de 320 cm; pared 2 de 240 cm; alto hasta el techo de 240 cm\nDiseño: puertas lisas',
    );
  });

  it('writes the door: where it goes, its opening and how many', () => {
    const door: CustomQuote = {
      ...kitchen,
      project: 'puerta',
      layout: null,
      doorPlace: 'calle',
      measures: { widthCm: 100, heightCm: 220 },
      design: 'tableros',
      quantity: 2,
    };
    const message = buildQuoteMessage(door);
    expect(message).toContain(
      'Hola, Formón. Quiero cotizar un *proyecto a medida*: una puerta.\n\nVa: da a la calle\nMedidas del hueco: 100 × 220 cm (ancho × alto)',
    );
    expect(message).toContain('Diseño: con tableros');
    expect(message).toContain('Cantidad: 2');
    expect(
      buildQuoteMessage({ ...door, measures: { widthCm: 100 } }),
    ).toContain('Medidas del hueco: ancho de 100 cm\n');
    expect(buildQuoteMessage(kitchen)).not.toContain('Cantidad:');
  });

  it('writes a closet wall as "pared"', () => {
    expect(
      buildQuoteMessage({
        ...kitchen,
        project: 'closet',
        layout: null,
        measures: { widthCm: 300, heightCm: 240 },
        design: 'corredizas',
      }),
    ).toContain(
      'Medidas: pared de 300 cm; alto hasta el techo de 240 cm\nEstilo: Moderno\nDiseño: puertas corredizas',
    );
  });

  it('describes another piece in its own paragraph, with its measures as a size', () => {
    expect(buildQuoteMessage(customQuote, { siteUrl: SITE })).toBe(
      [
        'Hola, Formón. Quiero cotizar un *proyecto a medida*:',
        '',
        'Escritorio de pared a pared para el estudio.',
        '',
        'Medidas: 240 × 60 × 75 cm (ancho × fondo × alto)',
        'Diseño: Que el taller me recomiende',
        'Madera: Cedro',
        'Entrega en: Guarne (Oriente)',
        '',
        'Nombre: Andrés',
        '',
        'Puedo mandarles fotos del espacio por este chat.',
      ].join('\n'),
    );
    expect(
      buildQuoteMessage({ ...customQuote, measures: { widthCm: 240 } }),
    ).toContain('Medidas: ancho 240 cm; lo demás por definir');
  });

  it('keeps line breaks typed in the description', () => {
    const message = buildQuoteMessage({
      ...customQuote,
      description: 'Escritorio en L.\nCon cajones.',
    });
    expect(message).toContain('\n\nEscritorio en L.\nCon cajones.\n\n');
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
