import { describe, expect, it } from 'vitest';
import { QUOTE_LIMITS, type CatalogQuote, type CustomQuote } from './quote';
import {
  GENERIC_WHATSAPP_MESSAGE,
  buildQuoteMessage,
  buildWhatsAppUrl,
} from './whatsapp';

const SITE = 'https://demo-formon.andeancode.workers.dev';

/** The comedor of CONTENIDO.md §9. */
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
  protection: null,
  fabric: null,
  size: {
    kind: 'standard',
    label: '6 puestos',
    dimensions: { widthCm: 180, depthCm: 90, heightCm: 76 },
  },
  priceFrom: 3_650_000,
  space: { widthCm: 320, depthCm: 400 },
  quantity: 1,
  delivery: { option: 'llanogrande', place: null },
  access: { kind: 'calle', floor: null },
  when: '1-2-meses',
  name: 'Laura Restrepo',
  comments: 'Es para la finca. ¿La mesa puede llevar extensión?',
};

/** The kitchen of CONTENIDO.md §9. */
const kitchen: CustomQuote = {
  kind: 'custom',
  project: 'cocina',
  description: null,
  layout: 'l',
  doorPlace: null,
  measures: { widthCm: 320, wallBCm: 240, heightCm: 240 },
  style: 'moderno',
  design: 'lisas',
  wood: null,
  space: null,
  quantity: 1,
  delivery: { option: 'valle-aburra', place: 'Envigado' },
  access: { kind: 'ascensor', floor: 8 },
  when: '1-2-meses',
  name: 'Andrés Gómez',
  comments: 'Quiero que la nevera quede en la esquina.',
};

const lines = (message: string) => message.split('\n');

describe('buildQuoteMessage: catalog piece (D-78)', () => {
  it('matches the format of CONTENIDO.md §9', () => {
    expect(buildQuoteMessage(catalogQuote, { siteUrl: SITE })).toBe(
      [
        'Hola, Formón. Soy Laura Restrepo y quiero cotizar este mueble de su página:',
        '',
        '*Comedor clásico*',
        'https://demo-formon.andeancode.workers.dev/catalogo/comedores/comedor-clasico',
        '',
        '*Lo que elegí*',
        'Tamaño: 6 puestos',
        'Medidas: 180 cm de largo, 90 de ancho y 76 de alto',
        'Madera: Flor morado (roble)',
        'Tono: Miel',
        'Cantidad: 1',
        'Precio de referencia: desde $3.650.000',
        '',
        '*Quiero que me recomienden*',
        '- La protección',
        '',
        '*Mi espacio*',
        'Largo del comedor: 320 cm (3,2 m)',
        'Ancho del comedor: 400 cm (4 m)',
        '',
        '*Entrega e instalación*',
        'Entrega en: Llanogrande',
        'Entrada: a nivel de la calle',
        'Para cuándo: en uno o dos meses',
        '',
        '*Comentarios*',
        'Es para la finca. ¿La mesa puede llevar extensión?',
      ].join('\n'),
    );
  });

  it('leaves out the sections without data', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      protection: 'laca-mate',
      space: null,
      access: null,
      when: null,
      comments: null,
    });
    expect(message).not.toContain('recomienden');
    expect(message).not.toContain('Mi espacio');
    expect(message).not.toContain('Entrada:');
    expect(message).not.toContain('Para cuándo');
    expect(message).not.toContain('Comentarios');
    expect(
      message.endsWith('*Entrega e instalación*\nEntrega en: Llanogrande'),
    ).toBe(true);
    // Without the site URL, no link.
    expect(message).toContain('*Comedor clásico*\n\n*Lo que elegí*');
  });

  it('builds the link from a site URL with a trailing slash', () => {
    const message = buildQuoteMessage(catalogQuote, { siteUrl: `${SITE}/` });
    expect(lines(message)[3]).toBe(
      `${SITE}/catalogo/comedores/comedor-clasico`,
    );
  });

  it('says "cada uno" when there are several (D-72)', () => {
    expect(buildQuoteMessage({ ...catalogQuote, quantity: 2 })).toContain(
      'Cantidad: 2\nPrecio de referencia: desde $3.650.000 cada uno',
    );
  });

  it('leaves out the price line when the price is null', () => {
    const message = buildQuoteMessage({ ...catalogQuote, priceFrom: null });
    expect(message).not.toContain('Precio');
    expect(message).toContain('Cantidad: 1\n\n*Quiero');
  });

  it('writes own measures as "a mi medida", with the standard price', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      size: {
        kind: 'custom',
        dimensions: { widthCm: 200, depthCm: 95, heightCm: 76 },
        advice: false,
      },
    });
    expect(message).toContain(
      'Tamaño: a mi medida\nMedidas: 200 cm de largo, 95 de ancho y 76 de alto\n',
    );
    expect(message).toContain(
      'Precio de referencia: desde $3.650.000 en el tamaño estándar',
    );
    expect(message).not.toContain('Las medidas exactas');
  });

  it('asks for help with the measures under "recomienden" (D-49)', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      size: {
        kind: 'custom',
        dimensions: { widthCm: 200, depthCm: 95, heightCm: 76 },
        advice: true,
      },
    });
    expect(message).toContain(
      '*Quiero que me recomienden*\n- Las medidas exactas\n- La protección',
    );
  });

  it('leaves the measures not written "por definir" (D-50)', () => {
    const withWidth = (widthCm: number | null) =>
      buildQuoteMessage({
        ...catalogQuote,
        size: {
          kind: 'advice',
          measures: { widthCm, depthCm: null, heightCm: null },
        },
      });
    expect(withWidth(300)).toContain(
      'Tamaño: a mi medida\nMedidas: 300 cm de largo; lo demás por definir\n',
    );
    expect(withWidth(null)).toContain('Tamaño: a mi medida\nMadera:');
    expect(withWidth(null)).toContain('- Las medidas exactas');
    expect(
      buildQuoteMessage({
        ...catalogQuote,
        size: {
          kind: 'advice',
          measures: { widthCm: 300, depthCm: 95, heightCm: null },
        },
      }),
    ).toContain('Medidas: 300 cm de largo y 95 cm de ancho; lo demás');
  });

  it('names the measures of a bed and of a piece against a wall (D-56)', () => {
    const bed = buildQuoteMessage({
      ...catalogQuote,
      furniture: {
        ...catalogQuote.furniture,
        shape: 'bed',
        category: 'alcobas',
      },
      size: {
        kind: 'standard',
        label: 'Doble',
        dimensions: { widthCm: 140, depthCm: 190, heightCm: 110 },
      },
    });
    expect(bed).toContain(
      'Medidas: 140 cm de ancho, 190 de largo y 110 de alto',
    );
  });
});

describe('buildQuoteMessage: what to recommend (D-51, D-47)', () => {
  it('writes the finish in one line when both are left', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      tone: null,
      protection: null,
    });
    expect(message).toContain(
      '*Quiero que me recomienden*\n- El acabado: el tono y la protección\n',
    );
    expect(message).not.toContain('Tono:');
  });

  it('names the one chosen and recommends the other', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      tone: null,
      protection: 'aceite',
    });
    expect(message).toContain('Protección: Aceite');
    expect(message).toContain('- El tono');
  });

  it('names the tones with their accents', () => {
    expect(
      buildQuoteMessage({
        ...catalogQuote,
        tone: 'wengue',
        protection: 'aceite',
      }),
    ).toContain('Tono: Wengué\nProtección: Aceite\nCantidad');
  });

  it('writes the fabric of upholstered pieces, or asks for the samples', () => {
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
    expect(buildQuoteMessage({ ...sofa, fabric: 'antifluido' })).toContain(
      'Tono: Miel\nTela: Antifluido\nCantidad',
    );
    expect(buildQuoteMessage(sofa)).toContain(
      '- La tela: quiero ver el muestrario',
    );
    expect(buildQuoteMessage(catalogQuote)).not.toContain('tela');
    // Against a wall, the space is the wall and the room in front.
    expect(buildQuoteMessage(sofa)).toContain(
      'Largo de la pared: 320 cm (3,2 m)\nEspacio al frente: 400 cm (4 m)',
    );
  });

  it('writes only the side of the space that was given (D-48)', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      space: { widthCm: null, depthCm: 255 },
    });
    expect(message).toContain(
      '*Mi espacio*\nAncho del comedor: 255 cm (2,55 m)\n',
    );
  });
});

describe('buildQuoteMessage: delivery, entrance and when (D-78)', () => {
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
    // Not produced by validateQuote, but the message must not break.
    [
      { option: 'oriente', place: null },
      'Entrega en: Otro municipio del Oriente',
    ],
  ] as const)('%o → %s', (delivery, line) => {
    expect(buildQuoteMessage({ ...catalogQuote, delivery })).toContain(
      `*Entrega e instalación*\n${line}\n`,
    );
  });

  it('says it is picked up, without the entrance', () => {
    const message = buildQuoteMessage({
      ...catalogQuote,
      delivery: { option: 'recoger', place: null },
      access: null,
    });
    expect(message).toContain(
      '*Entrega*\nLo recojo en el taller.\nPara cuándo: en uno o dos meses',
    );
    expect(message).not.toContain('instalación');
  });

  it('writes the floor with the entrance', () => {
    expect(
      buildQuoteMessage({
        ...catalogQuote,
        access: { kind: 'escaleras', floor: 3 },
        when: 'pronto',
      }),
    ).toContain(
      'Entrada: piso 3, solo por escaleras\nPara cuándo: lo antes posible',
    );
  });
});

describe('buildQuoteMessage: custom project (D-67, D-78)', () => {
  it('matches the format of CONTENIDO.md §9 for a kitchen', () => {
    expect(buildQuoteMessage(kitchen, { siteUrl: SITE })).toBe(
      [
        'Hola, Formón. Soy Andrés Gómez y quiero cotizar una cocina a medida.',
        '',
        '*Mi cocina*',
        'Forma: en L',
        'Pared 1: 320 cm (3,2 m)',
        'Pared 2: 240 cm (2,4 m)',
        'Alto hasta el techo: 240 cm (2,4 m)',
        '',
        '*Lo que elegí*',
        'Estilo: Moderno',
        'Diseño: puertas lisas',
        '',
        '*Quiero que me recomienden*',
        '- La madera',
        '',
        '*Entrega e instalación*',
        'Entrega en: Envigado (Valle de Aburrá)',
        'Entrada: piso 8, con ascensor',
        'Para cuándo: en uno o dos meses',
        '',
        '*Comentarios*',
        'Quiero que la nevera quede en la esquina.',
        '',
        'Puedo mandarles fotos del espacio por este chat.',
      ].join('\n'),
    );
  });

  it('leaves everything to the workshop when nothing was chosen', () => {
    const message = buildQuoteMessage({
      ...kitchen,
      layout: null,
      measures: {},
      style: null,
      design: null,
      wood: null,
      when: null,
      access: null,
      comments: null,
    });
    expect(message).toContain('*Mi cocina*\nMedidas: todavía no las tengo\n');
    expect(message).toContain(
      '*Quiero que me recomienden*\n- El estilo y el diseño\n- La madera\n',
    );
    expect(message).not.toContain('Lo que elegí');
    expect(message).not.toContain('Forma:');
  });

  it('recommends only the style or only the design when one is missing', () => {
    expect(buildQuoteMessage({ ...kitchen, design: null })).toContain(
      '- El diseño\n- La madera',
    );
    expect(buildQuoteMessage({ ...kitchen, style: null })).toContain(
      '- El estilo\n- La madera',
    );
    expect(buildQuoteMessage({ ...kitchen, wood: 'cedro' })).toContain(
      'Diseño: puertas lisas\nMadera: Cedro\n\n*Entrega',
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
      quantity: 1,
    };
    expect(buildQuoteMessage(door)).toContain(
      'quiero cotizar una puerta a medida.\n\n*La puerta*\nVa: da a la calle\nAncho del hueco: 100 cm (1 m)\nAlto del hueco: 220 cm (2,2 m)\nCantidad: 1\n',
    );
    const two = buildQuoteMessage({ ...door, quantity: 2 });
    expect(two).toContain(
      'quiero cotizar 2 puertas a medida.\n\n*Las puertas*',
    );
    expect(two).toContain('Diseño: con tableros');
    expect(buildQuoteMessage(kitchen)).not.toContain('Cantidad:');
  });

  it('writes a closet wall by its name', () => {
    expect(
      buildQuoteMessage({
        ...kitchen,
        project: 'closet',
        layout: null,
        measures: { widthCm: 300, heightCm: 240 },
        design: 'corredizas',
      }),
    ).toContain(
      'un clóset a medida.\n\n*Mi clóset*\nLargo de la pared: 300 cm (3 m)\nAlto hasta el techo: 240 cm (2,4 m)\n\n*Lo que elegí*\nEstilo: Moderno\nDiseño: puertas corredizas',
    );
  });

  it('describes another piece first, with its measures in centimeters', () => {
    const other: CustomQuote = {
      ...kitchen,
      project: 'otro',
      layout: null,
      description: 'Escritorio de pared a pared para el estudio.\nCon cajones.',
      measures: { widthCm: 240, depthCm: 60 },
      design: null,
    };
    const message = buildQuoteMessage(other);
    expect(message).toContain(
      'quiero cotizar un mueble a medida.\n\n*El mueble*\nEscritorio de pared a pared para el estudio.\nCon cajones.\nAncho: 240 cm\nFondo: 60 cm\n',
    );
    // "Otro mueble" has no design question: only the style can be left.
    expect(buildQuoteMessage({ ...other, style: null })).toContain(
      '- El estilo\n- La madera',
    );
    expect(message).not.toContain('- El diseño');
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

  it('encodes accents, ñ, line breaks, spaces, $, & and *', () => {
    const url = buildWhatsAppUrl('Ñame y café\nTotal: $ 5 & más *ya*');
    expect(url).toBe(
      'https://wa.me/?text=%C3%91ame%20y%20caf%C3%A9%0ATotal%3A%20%24%205%20%26%20m%C3%A1s%20*ya*',
    );
  });

  it('round-trips the whole message through the URL', () => {
    const message = buildQuoteMessage(catalogQuote, { siteUrl: SITE });
    const url = new URL(buildWhatsAppUrl(message, '573001234567'));
    expect(url.origin + url.pathname).toBe('https://wa.me/573001234567');
    expect(url.searchParams.get('text')).toBe(message);
  });
});

/**
 * The length of the wa.me link (D-78): at most 1 200 characters in a
 * typical order and 2 048 in the longest one. "Longest" = every text field
 * at its limit with realistic Spanish (accents take 6 characters encoded,
 * spaces 3), every optional answer given and the longest names.
 */
describe('the length of the wa.me link (D-78)', () => {
  const spanish = (length: number) =>
    'Necesitamos que quede lista para diciembre, en la finca de la familia; ¿también hacen envíos el sábado por la mañana? '
      .repeat(10)
      .slice(0, length);
  const urlLength = (quote: CatalogQuote | CustomQuote) =>
    buildWhatsAppUrl(buildQuoteMessage(quote, { siteUrl: SITE })).length;
  const longest = {
    name: spanish(QUOTE_LIMITS.name.max),
    delivery: {
      option: 'otro',
      place: spanish(QUOTE_LIMITS.deliveryPlace.max),
    },
    access: { kind: 'escaleras', floor: 12 },
    when: '3-meses',
  } as const;

  it('stays under 1 200 in the typical orders of CONTENIDO.md §9', () => {
    expect(urlLength(catalogQuote)).toBeLessThanOrEqual(1200);
    expect(urlLength(kitchen)).toBeLessThanOrEqual(1200);
  });

  it('stays under 2 048 in the longest catalog order', () => {
    const quote: CatalogQuote = {
      ...catalogQuote,
      ...longest,
      furniture: {
        slug: 'cama-cabecero-listones',
        name: 'Cama con cabecero de listones',
        category: 'alcobas',
        shape: 'bed',
        upholstered: true,
      },
      tone: null,
      protection: null,
      fabric: null,
      size: {
        kind: 'custom',
        dimensions: { widthCm: 200, depthCm: 210, heightCm: 120 },
        advice: true,
      },
      quantity: 12,
      space: { widthCm: 1000, depthCm: 1000 },
      comments: spanish(QUOTE_LIMITS.comments.max),
    };
    expect(urlLength(quote)).toBeLessThanOrEqual(2048);
  });

  it('stays under 2 048 in the longest custom projects', () => {
    const other: CustomQuote = {
      ...kitchen,
      ...longest,
      project: 'otro',
      layout: null,
      description: spanish(QUOTE_LIMITS.description.max),
      measures: { widthCm: 400, depthCm: 400, heightCm: 400 },
      style: null,
      design: null,
      comments: spanish(QUOTE_LIMITS.comments.maxWithDescription),
    };
    const uKitchen: CustomQuote = {
      ...kitchen,
      ...longest,
      layout: 'u',
      measures: { widthCm: 1000, wallBCm: 1000, wallCCm: 1000, heightCm: 400 },
      comments: spanish(QUOTE_LIMITS.comments.max),
    };
    expect(urlLength(other)).toBeLessThanOrEqual(2048);
    expect(urlLength(uKitchen)).toBeLessThanOrEqual(2048);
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
