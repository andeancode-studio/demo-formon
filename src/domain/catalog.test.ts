import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  CATEGORY_IDS,
  DELIVERY_IDS,
  DELIVERY_OPTIONS,
  FABRICS,
  FABRIC_IDS,
  FINISHES,
  FINISH_IDS,
  WOODS,
  WOOD_IDS,
  describeDimensions,
  formatDimensions,
  getCategory,
  getDeliveryOption,
  getFabric,
  getFinish,
  getFurniturePath,
  getLargestDimensions,
  getLowestPriceFrom,
  getPriceFrom,
  getWood,
  isCategoryId,
  isDeliveryId,
  isFabricId,
  isFinishId,
  isWoodId,
  offersWood,
  slugFromFileName,
  coverWood,
  imageCaption,
  imageWoodsAreOffered,
  formatLeadTime,
  type WoodId,
} from './catalog';

describe('fixed lists', () => {
  it('keep the order of their id tuples (CONTENIDO.md)', () => {
    expect(CATEGORIES.map((c) => c.id)).toEqual([...CATEGORY_IDS]);
    expect(WOODS.map((w) => w.id)).toEqual([...WOOD_IDS]);
    expect(FINISHES.map((f) => f.id)).toEqual([...FINISH_IDS]);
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
      description: 'Repele líquidos y manchas; ideal con niños y mascotas',
    });
    expect(getFinish('entintado').name).toBe(
      'Entintado (miel, nogal o wengué)',
    );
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

describe('type guards', () => {
  it.each([
    [isCategoryId, 'salas', 'cocinas'],
    [isWoodId, 'cedro', 'roble'],
    [isFinishId, 'patinado', 'Patinado'],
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
