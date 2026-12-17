import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  CATEGORY_IDS,
  DELIVERY_IDS,
  DELIVERY_OPTIONS,
  FABRICS,
  FABRIC_IDS,
  PROTECTIONS,
  PROTECTION_IDS,
  TONES,
  TONE_IDS,
  WOODS,
  WOOD_IDS,
  describeDimensions,
  formatDimensions,
  getCategory,
  getDeliveryOption,
  getFabric,
  getProtection,
  getTone,
  getFurniturePath,
  getLargestDimensions,
  getLowestPriceFrom,
  getPriceFrom,
  getWood,
  isCategoryId,
  isDeliveryId,
  isFabricId,
  isProtectionId,
  isToneId,
  isWoodId,
  offersWood,
  slugFromFileName,
  coverWood,
  imageCaption,
  imageWoodsAreOffered,
  formatLeadTime,
  canProtect,
  tonesCanBeProtected,
  seatingLabel,
  type WoodId,
} from './catalog';
import { measureNames } from './measure-names';

describe('fixed lists', () => {
  it('keep the order of their id tuples (CONTENIDO.md)', () => {
    expect(CATEGORIES.map((c) => c.id)).toEqual([...CATEGORY_IDS]);
    expect(WOODS.map((w) => w.id)).toEqual([...WOOD_IDS]);
    expect(TONES.map((t) => t.id)).toEqual([...TONE_IDS]);
    expect(PROTECTIONS.map((p) => p.id)).toEqual([...PROTECTION_IDS]);
    expect(FABRICS.map((f) => f.id)).toEqual([...FABRIC_IDS]);
    expect(DELIVERY_OPTIONS.map((d) => d.id)).toEqual([...DELIVERY_IDS]);
  });

  it('give every wood a hex swatch color', () => {
    for (const wood of WOODS) {
      expect(wood.swatch).toMatch(/^#[0-9A-F]{6}$/);
    }
    expect(getWood('flor-morado')).toMatchObject({
      name: 'Flor morado (roble)',
      swatch: '#B88A5E',
      priceTier: 2,
    });
    expect(getWood('cedro').priceTier).toBe(2); // D-40
  });

  it('look up names with accents and ñ intact', () => {
    expect(getCategory('comedores').description).toContain('de 4 a 10 puestos');
    expect(getWood('pino-patula').name).toBe('Pino pátula inmunizado');
    expect(getFabric('antifluido')).toEqual({
      id: 'antifluido',
      name: 'Antifluido',
      description:
        'Lo que se riega no la traspasa y se limpia fácil. Buena con niños y mascotas',
    });
    expect(getTone('wengue').name).toBe('Wengué');
    expect(getProtection('laca-mate').name).toBe('Laca mate');
    expect(getDeliveryOption('valle-aburra')).toEqual({
      id: 'valle-aburra',
      name: 'Otro municipio del Valle de Aburrá',
      kind: 'ask-place',
      region: 'Valle de Aburrá',
    });
  });

  it('ask for the town only in the three "otro" options', () => {
    const asking = DELIVERY_OPTIONS.filter((d) => d.kind === 'ask-place').map(
      (d) => d.id,
    );
    expect(asking).toEqual(['valle-aburra', 'oriente', 'otro']);
    expect(getDeliveryOption('recoger').kind).toBe('pickup');
  });
});

describe('finishes (D-51)', () => {
  it('simulate every tone but natural with a hex layer', () => {
    expect(getTone('natural').tint).toBeNull();
    for (const tone of TONES.filter((t) => t.id !== 'natural')) {
      expect(tone.tint?.color).toMatch(/^#[0-9A-F]{6}$/);
      expect(tone.tint?.opacity).toBeGreaterThan(0);
      expect(tone.tint?.opacity).toBeLessThanOrEqual(1);
    }
    // The stains darken the grain; the white is a veil on top.
    expect(getTone('miel').tint?.blend).toBe('multiply');
    expect(getTone('blanco-envejecido').tint?.blend).toBe('normal');
  });

  it('put the aged white only under lacquer', () => {
    expect(canProtect('blanco-envejecido', 'aceite')).toBe(false);
    expect(canProtect('blanco-envejecido', 'laca-mate')).toBe(true);
    for (const tone of TONE_IDS.filter((t) => t !== 'blanco-envejecido')) {
      for (const protection of PROTECTION_IDS) {
        expect(canProtect(tone, protection)).toBe(true);
      }
    }
  });

  it('tonesCanBeProtected needs lacquer when the piece offers the white', () => {
    expect(
      tonesCanBeProtected({
        tones: ['natural', 'blanco-envejecido'],
        protections: ['aceite'],
      }),
    ).toBe(false);
    expect(
      tonesCanBeProtected({
        tones: ['natural', 'blanco-envejecido'],
        protections: ['aceite', 'laca-mate'],
      }),
    ).toBe(true);
    expect(
      tonesCanBeProtected({ tones: ['miel'], protections: ['aceite'] }),
    ).toBe(true);
  });
});

describe('type guards', () => {
  it.each([
    [isCategoryId, 'salas', 'cocinas'],
    [isWoodId, 'cedro', 'roble'],
    [isToneId, 'blanco-envejecido', 'patinado'],
    [isProtectionId, 'aceite', 'natural'],
    [isFabricId, 'lino', 'cuero'],
    [isDeliveryId, 'llanogrande', ''],
  ])('%o accepts known ids and rejects the rest', (guard, known, unknown) => {
    expect(guard(known)).toBe(true);
    expect(guard(unknown)).toBe(false);
  });
});

describe('prices', () => {
  const piece = {
    woods: [
      { wood: 'pino-patula', priceFrom: null },
      { wood: 'flor-morado', priceFrom: 2_400_000 },
      { wood: 'cedro', priceFrom: 1_900_000 },
    ],
  } as const;

  it('getPriceFrom returns the price of one wood', () => {
    expect(getPriceFrom(piece, 'flor-morado')).toBe(2_400_000);
  });

  it('getPriceFrom returns null when the price is null or the wood is not offered', () => {
    expect(getPriceFrom(piece, 'pino-patula')).toBeNull();
    expect(getPriceFrom(piece, 'nogal-cafetero')).toBeNull();
  });

  it('getLowestPriceFrom ignores null prices', () => {
    expect(getLowestPriceFrom(piece)).toBe(1_900_000);
  });

  it('getLowestPriceFrom returns null when no price is known', () => {
    expect(
      getLowestPriceFrom({ woods: [{ wood: 'cedro', priceFrom: null }] }),
    ).toBeNull();
  });

  it('offersWood tells whether a piece is made in a wood', () => {
    expect(offersWood(piece, 'cedro')).toBe(true);
    expect(offersWood(piece, 'nogal-cafetero')).toBe(false);
  });
});

describe('slugFromFileName', () => {
  it.each([
    ['comedor-clasico.json', 'comedor-clasico'],
    ['mueble-tv.json', 'mueble-tv'],
    ['biblioteca-120.json', 'biblioteca-120'],
  ])('turns %s into the slug %s', (fileName, slug) => {
    expect(slugFromFileName(fileName)).toBe(slug);
  });

  it.each([
    'Comedor-Clasico.json', // uppercase: two files could differ only in case
    'comedor clasico.json', // space: Astro would turn it into comedor-clasico
    'comedor_clasico.json',
    'cómoda.json',
    'comedor--clasico.json',
    '-comedor.json',
    'comedor-.json',
    '.json',
  ])('rejects %s with a message that says how to name it', (fileName) => {
    expect(() => slugFromFileName(fileName)).toThrow(
      /minúsculas, sin tildes ni espacios y con guiones/,
    );
  });
});

describe('getFurniturePath', () => {
  it('builds the Spanish route of the piece', () => {
    expect(
      getFurniturePath({ category: 'comedores', slug: 'comedor-clasico' }),
    ).toBe('/catalogo/comedores/comedor-clasico');
  });
});

describe('formatLeadTime', () => {
  it('writes the range of weeks', () => {
    expect(formatLeadTime({ min: 3, max: 5 })).toBe('De 3 a 5 semanas');
  });

  it('writes a single number when both ends match', () => {
    expect(formatLeadTime({ min: 2, max: 2 })).toBe('2 semanas');
    expect(formatLeadTime({ min: 1, max: 1 })).toBe('1 semana');
  });
});

describe('dimensions', () => {
  const sixSeats = { widthCm: 180, depthCm: 90, heightCm: 76 };

  it('formatDimensions writes width × depth × height', () => {
    expect(formatDimensions(sixSeats)).toBe('180 × 90 × 76 cm');
  });

  it('describeDimensions gives the accessible text of the plan', () => {
    expect(describeDimensions(sixSeats)).toBe(
      '180 cm de ancho, 90 de fondo y 76 de alto',
    );
    expect(
      describeDimensions(
        sixSeats,
        measureNames({ shape: 'table', category: 'comedores' }),
      ),
    ).toBe('180 cm de largo, 90 de ancho y 76 de alto');
  });

  it('getLargestDimensions takes the maximum of each measure on its own', () => {
    expect(
      getLargestDimensions([
        { widthCm: 150, depthCm: 205, heightCm: 110 },
        { widthCm: 210, depthCm: 215, heightCm: 100 },
        { widthCm: 170, depthCm: 205, heightCm: 120 },
      ]),
    ).toEqual({ widthCm: 210, depthCm: 215, heightCm: 120 });
  });

  it('getLargestDimensions rejects an empty list', () => {
    expect(() => getLargestDimensions([])).toThrow(RangeError);
  });
});

describe('imageCaption', () => {
  it('says where each image comes from (D-35)', () => {
    expect(imageCaption('photo')).toBe('Foto de ejemplo');
    expect(imageCaption('generated')).toBe(
      'Imagen ilustrativa generada con IA',
    );
    expect(imageCaption('placeholder')).toBe('Ilustración provisional');
  });
});

describe('the wood of the images', () => {
  const woods = [
    { wood: 'flor-morado', priceFrom: null },
    { wood: 'cedro', priceFrom: null },
  ] as const;
  const image = (wood: WoodId) =>
    ({ src: '', alt: 'x', source: 'generated', wood }) as const;

  it('accepts images in offered woods', () => {
    expect(
      imageWoodsAreOffered({
        woods,
        images: [image('cedro'), image('flor-morado')],
      }),
    ).toBe(true);
  });

  it('rejects an image in a wood the piece is not offered in', () => {
    expect(
      imageWoodsAreOffered({
        woods,
        images: [image('cedro'), image('pino-patula')],
      }),
    ).toBe(false);
  });

  it('checks the wood of the cover, not the first offered one', () => {
    expect(
      coverWood({ woods, images: [image('cedro'), image('flor-morado')] }),
    ).toBe('cedro');
  });

  it('falls back to the first offered wood', () => {
    expect(coverWood({ woods, images: [image('pino-patula')] })).toBe(
      'flor-morado',
    );
    expect(coverWood({ woods, images: [] })).toBe('flor-morado');
    expect(coverWood({ woods: [], images: [] })).toBeUndefined();
  });
});

describe('seatingLabel (D-54)', () => {
  const size = (label: string) => ({
    label,
    widthCm: 180,
    depthCm: 90,
    heightCm: 76,
  });
  const piece = (labels: string[], name = 'Comedor clásico') => ({
    name,
    sizes: labels.map(size),
  });

  it('says the seats of one size', () => {
    expect(seatingLabel(piece(['4 puestos']))).toBe('4 puestos');
    expect(seatingLabel(piece(['1 puesto']))).toBe('1 puesto');
  });

  it('joins two sizes with "o", and with "u" before eight and eleven', () => {
    expect(seatingLabel(piece(['2 puestos', '3 puestos']))).toBe(
      '2 o 3 puestos',
    );
    expect(seatingLabel(piece(['8 puestos', '10 puestos']))).toBe(
      '8 o 10 puestos',
    );
    expect(seatingLabel(piece(['6 puestos', '8 puestos']))).toBe(
      '6 u 8 puestos',
    );
    expect(seatingLabel(piece(['10 puestos', '11 puestos']))).toBe(
      '10 u 11 puestos',
    );
    expect(seatingLabel(piece(['12 puestos', '80 puestos']))).toBe(
      '12 u 80 puestos',
    );
    expect(seatingLabel(piece(['12 puestos', '18 puestos']))).toBe(
      '12 o 18 puestos',
    );
  });

  it('lists three or more, sorted and without repeats', () => {
    expect(
      seatingLabel(piece(['8 puestos', '4 puestos', '6 puestos', '6 puestos'])),
    ).toBe('4, 6 u 8 puestos');
  });

  it('ignores labels that are not seats', () => {
    expect(seatingLabel(piece(['Estándar']))).toBeNull();
    expect(seatingLabel(piece(['Semidoble', 'Doble']))).toBeNull();
    expect(seatingLabel(piece(['160 cm', '6 puestos']))).toBe('6 puestos');
  });

  it('says nothing when the name already says the seats', () => {
    expect(
      seatingLabel(piece(['4 puestos'], 'Comedor compacto 4 puestos')),
    ).toBeNull();
  });
});
