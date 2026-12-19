import { describe, expect, it } from 'vitest';
import {
  suggestOtherPiece,
  commentsMax,
  validateQuote,
  type QuotableFurniture,
  type QuoteDraft,
  type QuoteResult,
} from './quote';

const comedorClasico: QuotableFurniture = {
  slug: 'comedor-clasico',
  name: 'Comedor clásico',
  category: 'comedores',
  woods: [
    { wood: 'flor-morado', priceFrom: 2_400_000 },
    { wood: 'nogal-cafetero', priceFrom: null },
    { wood: 'cedro', priceFrom: null },
  ],
  tones: ['natural', 'miel', 'nogal', 'wengue', 'blanco-envejecido'],
  protections: ['aceite', 'laca-mate'],
  sizes: [
    { label: '6 puestos', widthCm: 180, depthCm: 90, heightCm: 76 },
    { label: '8 puestos', widthCm: 220, depthCm: 100, heightCm: 76 },
  ],
  customSizes: true,
  upholstered: false,
  shape: 'table',
};

const fixedSizesOnly: QuotableFurniture = {
  ...comedorClasico,
  slug: 'solo-estandar',
  name: 'Mesa de prueba',
  tones: ['natural'],
  protections: ['aceite'],
  customSizes: false,
};

const CATALOG = [comedorClasico, fixedSizesOnly];

const catalogDraft: QuoteDraft = {
  itemKind: 'catalog',
  furnitureSlug: 'comedor-clasico',
  description: '',
  wood: 'flor-morado',
  tone: 'miel',
  protection: 'laca-mate',
  fabric: '',
  sizeKind: 'standard',
  sizeLabel: '6 puestos',
  widthCm: '',
  depthCm: '',
  heightCm: '',
  measureAdvice: false,
  spaceWidthCm: '',
  spaceDepthCm: '',
  quantity: '1',
  delivery: 'llanogrande',
  deliveryPlace: '',
  access: '',
  floor: '',
  when: '',
  name: 'Laura Restrepo',
  comments: '',
  projectKind: '',
  kitchenLayout: '',
  wallBCm: '',
  wallCCm: '',
  doorPlace: '',
  projectStyle: '',
  projectDesign: '',
};

const customDraft: QuoteDraft = {
  ...catalogDraft,
  itemKind: 'custom',
  projectKind: 'otro',
  furnitureSlug: '',
  description: 'Escritorio de pared a pared para el estudio.',
  wood: '',
  tone: '',
  protection: '',
  sizeKind: 'custom',
  sizeLabel: '',
};

function errorsOf(result: QuoteResult) {
  if (result.ok) throw new Error('Expected validation errors');
  return result.errors;
}

function quoteOf(result: QuoteResult) {
  if (!result.ok)
    throw new Error(`Unexpected errors: ${JSON.stringify(result.errors)}`);
  return result.quote;
}

describe('validateQuote: catalog piece', () => {
  it('accepts a complete draft and returns a typed quote', () => {
    expect(quoteOf(validateQuote(catalogDraft, CATALOG))).toEqual({
      kind: 'catalog',
      furniture: {
        slug: 'comedor-clasico',
        name: 'Comedor clásico',
        category: 'comedores',
        upholstered: false,
        shape: 'table',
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
      priceFrom: 2_400_000,
      space: null,
      quantity: 1,
      delivery: { option: 'llanogrande', place: null },
      access: null,
      when: null,
      name: 'Laura Restrepo',
      comments: null,
    });
  });

  it('keeps a null price when the wood has no price', () => {
    const quote = quoteOf(
      validateQuote({ ...catalogDraft, wood: 'cedro' }, CATALOG),
    );
    expect(quote.kind === 'catalog' && quote.priceFrom).toBeNull();
  });

  it('accepts custom measures and trims every text', () => {
    const quote = quoteOf(
      validateQuote(
        {
          ...catalogDraft,
          sizeKind: 'custom',
          widthCm: ' 200 ',
          depthCm: '95',
          heightCm: '76',
          name: '  Ñeco Muñoz  ',
          comments: '  Para la finca.\nSin afán.  ',
        },
        CATALOG,
      ),
    );
    expect(quote).toMatchObject({
      size: {
        kind: 'custom',
        dimensions: { widthCm: 200, depthCm: 95, heightCm: 76 },
        advice: false,
      },
      name: 'Ñeco Muñoz',
      comments: 'Para la finca.\nSin afán.',
    });
  });

  it('reports a missing or unknown piece', () => {
    expect(
      errorsOf(validateQuote({ ...catalogDraft, furnitureSlug: '' }, CATALOG)),
    ).toEqual({
      furnitureSlug: 'Elige un mueble del catálogo.',
    });
    expect(
      errorsOf(
        validateQuote(
          {
            ...catalogDraft,
            furnitureSlug: 'no-existe',
            wood: 'roble',
            tone: 'caoba',
          },
          CATALOG,
        ),
      ),
    ).toEqual({
      furnitureSlug: 'Elige un mueble del catálogo.',
      wood: 'Elige una madera de la lista.',
      tone: 'Elige un tono de la lista, o “No sé, recomiéndenme”.',
    });
  });

  it.each([
    ['', 'Elige una madera.'],
    ['roble', 'Elige una madera de la lista.'],
    [
      'pino-patula',
      'Comedor clásico no se hace en Pino pátula inmunizado. Elige otra madera.',
    ],
  ])('rejects the wood "%s"', (wood, message) => {
    expect(errorsOf(validateQuote({ ...catalogDraft, wood }, CATALOG))).toEqual(
      {
        wood: message,
      },
    );
  });

  it('leaves the tone and the protection to the workshop when empty (D-51)', () => {
    expect(
      quoteOf(
        validateQuote({ ...catalogDraft, tone: '', protection: '' }, CATALOG),
      ),
    ).toMatchObject({ tone: null, protection: null });
  });

  it.each([
    ['tone', 'caoba', 'Elige un tono de la lista, o “No sé, recomiéndenme”.'],
    [
      'protection',
      'brillante',
      'Elige una protección de la lista, o “No sé, recomiéndenme”.',
    ],
  ] as const)('rejects the %s "%s"', (field, value, message) => {
    expect(
      errorsOf(validateQuote({ ...catalogDraft, [field]: value }, CATALOG)),
    ).toEqual({ [field]: message });
  });

  it('rejects a tone or a protection the piece does not offer', () => {
    const draft = { ...catalogDraft, furnitureSlug: 'solo-estandar' };
    expect(
      errorsOf(
        validateQuote({ ...draft, tone: 'wengue', protection: '' }, CATALOG),
      ),
    ).toEqual({
      tone: 'Mesa de prueba no se hace en tono wengué. Elige otro tono.',
    });
    expect(
      errorsOf(
        validateQuote({ ...draft, tone: '', protection: 'laca-mate' }, CATALOG),
      ),
    ).toEqual({
      protection:
        'Mesa de prueba no se hace con laca mate. Elige otra protección.',
    });
  });

  it('puts the aged white only under lacquer', () => {
    const white = { ...catalogDraft, tone: 'blanco-envejecido' };
    expect(
      errorsOf(validateQuote({ ...white, protection: 'aceite' }, CATALOG)),
    ).toEqual({
      protection:
        'El blanco envejecido solo se hace con laca. Elige laca mate.',
    });
    expect(
      quoteOf(validateQuote({ ...white, protection: 'laca-mate' }, CATALOG)),
    ).toMatchObject({ tone: 'blanco-envejecido', protection: 'laca-mate' });
    expect(
      quoteOf(validateQuote({ ...white, protection: '' }, CATALOG)),
    ).toMatchObject({ tone: 'blanco-envejecido', protection: null });
  });

  it.each([
    ['', 'Elige un tamaño.'],
    ['12 puestos', 'Elige uno de los tamaños de la lista.'],
  ])('rejects the size "%s"', (sizeLabel, message) => {
    expect(
      errorsOf(validateQuote({ ...catalogDraft, sizeLabel }, CATALOG)),
    ).toEqual({
      sizeLabel: message,
    });
  });

  it('rejects custom measures when the piece only has standard sizes', () => {
    const draft = {
      ...catalogDraft,
      furnitureSlug: 'solo-estandar',
      tone: 'natural',
      protection: 'aceite',
      sizeKind: 'custom' as const,
      widthCm: '200',
      depthCm: '90',
      heightCm: '76',
    };
    expect(errorsOf(validateQuote(draft, CATALOG))).toEqual({
      sizeLabel: 'Mesa de prueba solo se hace en los tamaños de la lista.',
    });
  });
});

describe('validateQuote: custom measures', () => {
  const withMeasures = (widthCm: string, depthCm: string, heightCm: string) =>
    validateQuote(
      { ...catalogDraft, sizeKind: 'custom', widthCm, depthCm, heightCm },
      CATALOG,
    );

  it('accepts the edges of what this piece can be (D-49)', () => {
    // Comedor clásico: 110–310 × 80–120 × 70–80 cm.
    expect(withMeasures('110', '120', '80').ok).toBe(true);
    expect(withMeasures('310', '80', '70').ok).toBe(true);
  });

  it('reads meters too (D-56)', () => {
    const result = withMeasures('2,2', '1', '0,76');
    expect(quoteOf(result)).toMatchObject({
      size: {
        kind: 'custom',
        dimensions: { widthCm: 220, depthCm: 100, heightCm: 76 },
      },
    });
  });

  it('offers a custom project beyond those edges, with the names of a table', () => {
    expect(errorsOf(withMeasures('320', '90', '100'))).toEqual({
      widthCm:
        'Escribe el largo entre 110 y 310 cm. Si necesitas otra medida, cuéntanos tu proyecto a medida.',
      heightCm:
        'Escribe el alto entre 70 y 80 cm. Si necesitas otra medida, cuéntanos tu proyecto a medida.',
    });
  });

  it('reports every measure out of range, empty or not whole', () => {
    expect(errorsOf(withMeasures('19', '401', ''))).toEqual({
      widthCm: 'El largo debe estar entre 20 y 400 cm.',
      depthCm: 'El ancho debe estar entre 20 y 400 cm.',
      heightCm: 'Escribe el alto.',
    });
    const decimals =
      'Los centímetros van sin decimales. Si son metros, agrega «m» (10,5 m).';
    expect(errorsOf(withMeasures('180.5', '90,5', '-76'))).toEqual({
      widthCm: decimals,
      depthCm: decimals,
      heightCm: 'Escribe el alto sin el signo menos.',
    });
  });
});

describe('validateQuote: fields of every quote', () => {
  it.each([
    ['', 'Escribe cuántas unidades necesitas.'],
    ['0', 'La cantidad debe ser un número entero entre 1 y 20.'],
    ['21', 'La cantidad debe ser un número entero entre 1 y 20.'],
    ['1.5', 'La cantidad debe ser un número entero entre 1 y 20.'],
    ['dos', 'La cantidad debe ser un número entero entre 1 y 20.'],
  ])('rejects the quantity "%s"', (quantity, message) => {
    expect(
      errorsOf(validateQuote({ ...catalogDraft, quantity }, CATALOG)),
    ).toEqual({
      quantity: message,
    });
  });

  it('accepts the maximum quantity, 20 (the base draft uses 1)', () => {
    expect(validateQuote({ ...catalogDraft, quantity: '20' }, CATALOG).ok).toBe(
      true,
    );
  });

  it.each([
    ['', 'Escribe tu nombre (entre 2 y 60 caracteres).'],
    ['  A  ', 'Escribe tu nombre (entre 2 y 60 caracteres).'],
    ['A'.repeat(61), 'Escribe tu nombre en 60 caracteres o menos.'],
  ])('rejects the name "%s"', (name, message) => {
    expect(errorsOf(validateQuote({ ...catalogDraft, name }, CATALOG))).toEqual(
      {
        name: message,
      },
    );
  });

  it('accepts names of 2 and 60 characters', () => {
    expect(validateQuote({ ...catalogDraft, name: 'Jo' }, CATALOG).ok).toBe(
      true,
    );
    expect(
      validateQuote({ ...catalogDraft, name: 'A'.repeat(60) }, CATALOG).ok,
    ).toBe(true);
  });

  it('limits comments to 500 characters', () => {
    expect(
      validateQuote({ ...catalogDraft, comments: 'a'.repeat(500) }, CATALOG).ok,
    ).toBe(true);
    expect(
      errorsOf(
        validateQuote({ ...catalogDraft, comments: 'a'.repeat(501) }, CATALOG),
      ),
    ).toEqual({
      comments: 'Resume los comentarios en 500 caracteres o menos.',
    });
  });

  it('allows 350 characters of comments in "Otro mueble" (D-78)', () => {
    expect(commentsMax(catalogDraft)).toBe(500);
    expect(commentsMax(customDraft)).toBe(350);
    expect(commentsMax({ ...customDraft, projectKind: 'cocina' })).toBe(500);
    expect(
      errorsOf(
        validateQuote({ ...customDraft, comments: 'a'.repeat(351) }, CATALOG),
      ),
    ).toEqual({
      comments: 'Resume los comentarios en 350 caracteres o menos.',
    });
  });

  it('asks for when in a catalog piece too (D-78)', () => {
    expect(
      quoteOf(validateQuote({ ...catalogDraft, when: 'pronto' }, CATALOG)),
    ).toMatchObject({ when: 'pronto' });
    expect(
      errorsOf(validateQuote({ ...catalogDraft, when: 'ayer' }, CATALOG)),
    ).toEqual({ when: 'Elige para cuándo lo necesitas, o “Todavía no sé”.' });
  });

  it('takes the entrance and the floor, both optional (D-78)', () => {
    const access = (draft: Partial<QuoteDraft>) =>
      validateQuote({ ...catalogDraft, ...draft }, CATALOG);
    expect(quoteOf(access({ access: 'calle', floor: '4' }))).toMatchObject({
      access: { kind: 'calle', floor: null },
    });
    expect(quoteOf(access({ access: 'ascensor', floor: ' 5 ' }))).toMatchObject(
      { access: { kind: 'ascensor', floor: 5 } },
    );
    expect(quoteOf(access({ access: 'escaleras' }))).toMatchObject({
      access: { kind: 'escaleras', floor: null },
    });
    expect(errorsOf(access({ access: 'escaleras', floor: '0' }))).toEqual({
      floor: 'Escribe el piso con números, entre 1 y 60, o déjalo vacío.',
    });
    expect(errorsOf(access({ access: 'ascensor', floor: 'quinto' }))).toEqual({
      floor: 'Escribe el piso con números, entre 1 y 60, o déjalo vacío.',
    });
    expect(errorsOf(access({ access: 'balcón' }))).toEqual({
      access: 'Elige cómo es la entrada de la lista.',
    });
    // Picking it up: nothing is carried in.
    expect(
      quoteOf(access({ delivery: 'recoger', access: 'escaleras', floor: '3' })),
    ).toMatchObject({ access: null });
  });

  it('requires a known delivery option', () => {
    expect(
      errorsOf(validateQuote({ ...catalogDraft, delivery: '' }, CATALOG)),
    ).toEqual({
      delivery: 'Elige dónde entregamos el pedido.',
    });
  });

  it('requires the town in the "otro" options and keeps it', () => {
    expect(
      errorsOf(
        validateQuote({ ...catalogDraft, delivery: 'oriente' }, CATALOG),
      ),
    ).toEqual({ deliveryPlace: 'Escribe el nombre del municipio.' });
    expect(
      errorsOf(
        validateQuote(
          { ...catalogDraft, delivery: 'otro', deliveryPlace: 'x'.repeat(61) },
          CATALOG,
        ),
      ),
    ).toEqual({
      deliveryPlace: 'Escribe el municipio en 60 caracteres o menos.',
    });

    const quote = quoteOf(
      validateQuote(
        { ...catalogDraft, delivery: 'oriente', deliveryPlace: ' Guarne ' },
        CATALOG,
      ),
    );
    expect(quote.delivery).toEqual({ option: 'oriente', place: 'Guarne' });
  });

  it('ignores the town for options that do not ask for it', () => {
    const quote = quoteOf(
      validateQuote(
        { ...catalogDraft, delivery: 'recoger', deliveryPlace: 'Guarne' },
        CATALOG,
      ),
    );
    expect(quote.delivery).toEqual({ option: 'recoger', place: null });
  });

  it('reports every error in one run', () => {
    const errors = errorsOf(
      validateQuote(
        { ...catalogDraft, wood: '', quantity: '0', delivery: '', name: '' },
        CATALOG,
      ),
    );
    expect(Object.keys(errors).sort()).toEqual([
      'delivery',
      'name',
      'quantity',
      'wood',
    ]);
  });
});

describe('validateQuote: custom project (D-67)', () => {
  it('leaves everything but the project "No sé" (null) when empty', () => {
    expect(quoteOf(validateQuote(customDraft, CATALOG))).toEqual({
      kind: 'custom',
      project: 'otro',
      description: 'Escritorio de pared a pared para el estudio.',
      layout: null,
      doorPlace: null,
      measures: {},
      style: null,
      design: null,
      wood: null,
      space: null,
      quantity: 1,
      delivery: { option: 'llanogrande', place: null },
      access: null,
      when: null,
      name: 'Laura Restrepo',
      comments: null,
    });
  });

  it('asks what the customer wants to make', () => {
    expect(
      errorsOf(validateQuote({ ...customDraft, projectKind: '' }, CATALOG)),
    ).toEqual({
      furnitureSlug:
        'Elige qué quieres hacer: una cocina, un clóset, una puerta u otro mueble.',
    });
  });

  it('keeps a kitchen in L with its walls, style, design, wood and date', () => {
    const quote = quoteOf(
      validateQuote(
        {
          ...customDraft,
          projectKind: 'cocina',
          description: '',
          kitchenLayout: 'l',
          widthCm: '3,2',
          wallBCm: '240',
          wallCCm: '300',
          heightCm: '2,4 m',
          projectStyle: 'moderno',
          projectDesign: 'lisas',
          wood: 'flor-morado',
          when: '1-2-meses',
        },
        CATALOG,
      ),
    );
    expect(quote).toMatchObject({
      project: 'cocina',
      description: null,
      layout: 'l',
      // The 3rd wall is not asked in L: it is left out.
      measures: { widthCm: 320, wallBCm: 240, heightCm: 240 },
      style: 'moderno',
      design: 'lisas',
      wood: 'flor-morado',
      when: '1-2-meses',
    });
  });

  it('checks each measure against its own range, in the customer words', () => {
    expect(
      errorsOf(
        validateQuote(
          {
            ...customDraft,
            projectKind: 'cocina',
            widthCm: '20',
            heightCm: 'mucho',
          },
          CATALOG,
        ),
      ),
    ).toEqual({
      widthCm:
        'Escribe el largo de la pared 1 entre 50 y 1000 cm (de 0,5 a 10 m), o déjalo vacío.',
      heightCm:
        'Escribe el alto hasta el techo con números: en metros (2,5) o en centímetros (250).',
    });
  });

  it('asks the door its place and how many, and ignores another project choice', () => {
    const quote = quoteOf(
      validateQuote(
        {
          ...customDraft,
          projectKind: 'puerta',
          doorPlace: 'calle',
          kitchenLayout: 'u',
          widthCm: '1',
          heightCm: '2,2',
          quantity: '2',
        },
        CATALOG,
      ),
    );
    expect(quote).toMatchObject({
      project: 'puerta',
      doorPlace: 'calle',
      layout: null,
      measures: { widthCm: 100, heightCm: 220 },
      quantity: 2,
    });
    expect(
      errorsOf(
        validateQuote(
          { ...customDraft, projectKind: 'puerta', quantity: '0' },
          CATALOG,
        ),
      ),
    ).toHaveProperty('quantity');
  });

  it('counts one unit and no space in a kitchen, whatever the draft says', () => {
    expect(
      quoteOf(
        validateQuote(
          {
            ...customDraft,
            projectKind: 'closet',
            quantity: 'abc',
            spaceWidthCm: 'abc',
          },
          CATALOG,
        ),
      ),
    ).toMatchObject({ quantity: 1, space: null });
  });

  it('rejects choices that are not in the lists', () => {
    expect(
      errorsOf(
        validateQuote(
          {
            ...customDraft,
            projectKind: 'closet',
            wood: 'roble',
            projectStyle: 'barroco',
            projectDesign: 'lisa',
            when: 'ayer',
          },
          CATALOG,
        ),
      ),
    ).toEqual({
      wood: 'Elige una madera de la lista.',
      projectStyle: 'Elige un estilo de la lista, o “No sé, recomiéndenme”.',
      projectDesign: 'Elige un diseño de la lista, o “No sé, recomiéndenme”.',
      when: 'Elige para cuándo lo necesitas, o “Todavía no sé”.',
    });
    expect(
      errorsOf(
        validateQuote(
          {
            ...customDraft,
            projectKind: 'cocina',
            kitchenLayout: 'z',
          },
          CATALOG,
        ),
      ),
    ).toEqual({ kitchenLayout: 'Elige la forma de la cocina de la lista.' });
    expect(
      errorsOf(
        validateQuote(
          { ...customDraft, projectKind: 'puerta', doorPlace: 'techo' },
          CATALOG,
        ),
      ),
    ).toEqual({ doorPlace: 'Elige dónde va la puerta.' });
  });

  it('ignores a design for another piece, which has no design question', () => {
    expect(
      quoteOf(
        validateQuote({ ...customDraft, projectDesign: 'lisa' }, CATALOG),
      ),
    ).toMatchObject({ design: null });
  });

  it.each([
    [
      '',
      'Cuéntanos qué mueble necesitas: qué es, para qué espacio y cualquier detalle (mínimo 10 caracteres).',
    ],
    [
      '  Mesa  ',
      'Cuéntanos qué mueble necesitas: qué es, para qué espacio y cualquier detalle (mínimo 10 caracteres).',
    ],
    ['a'.repeat(501), 'Resume la descripción en 500 caracteres o menos.'],
  ])(
    'asks another piece for a description of 10 to 500 characters ("%s")',
    (description, message) => {
      expect(
        errorsOf(validateQuote({ ...customDraft, description }, CATALOG)),
      ).toEqual({
        description: message,
      });
    },
  );

  it('does not ask a kitchen for a description', () => {
    expect(
      quoteOf(
        validateQuote(
          { ...customDraft, projectKind: 'cocina', description: '' },
          CATALOG,
        ),
      ),
    ).toMatchObject({ description: null });
  });

  it('keeps the measures of another piece one by one', () => {
    expect(
      quoteOf(validateQuote({ ...customDraft, widthCm: '240' }, CATALOG)),
    ).toMatchObject({ measures: { widthCm: 240 } });
  });

  it('still reports the common fields', () => {
    expect(
      errorsOf(
        validateQuote({ ...customDraft, description: '', name: '' }, CATALOG),
      ),
    ).toHaveProperty('name');
  });
});

describe('validateQuote: fabric of upholstered pieces (D-47)', () => {
  const sofa: QuotableFurniture = {
    ...comedorClasico,
    slug: 'sofa-madera',
    name: 'Sofá de madera con cojines',
    category: 'salas',
    sizes: [{ label: '2 puestos', widthCm: 160, depthCm: 90, heightCm: 85 }],
    upholstered: true,
  };
  const sofaDraft: QuoteDraft = {
    ...catalogDraft,
    furnitureSlug: 'sofa-madera',
    sizeLabel: '2 puestos',
  };

  it('keeps the chosen fabric', () => {
    const quote = quoteOf(
      validateQuote({ ...sofaDraft, fabric: 'lino' }, [sofa]),
    );
    expect(quote).toMatchObject({
      fabric: 'lino',
      furniture: { upholstered: true },
    });
  });

  it('leaves it "Por definir" (null) when empty', () => {
    expect(quoteOf(validateQuote(sofaDraft, [sofa]))).toMatchObject({
      fabric: null,
    });
  });

  it('rejects an unknown fabric', () => {
    expect(
      errorsOf(validateQuote({ ...sofaDraft, fabric: 'cuero' }, [sofa])),
    ).toEqual({ fabric: 'Elige una tela de la lista, o “Por definir”.' });
  });

  it('ignores a fabric on a piece that is not upholstered', () => {
    expect(
      quoteOf(validateQuote({ ...catalogDraft, fabric: 'lino' }, CATALOG)),
    ).toMatchObject({ fabric: null });
  });
});

describe('validateQuote: space (D-48)', () => {
  it('is null when both measures are empty', () => {
    expect(quoteOf(validateQuote(catalogDraft, CATALOG)).space).toBeNull();
  });

  it('accepts both, or only one, with or without "cm"', () => {
    const both = {
      ...catalogDraft,
      spaceWidthCm: '320 cm',
      spaceDepthCm: '400',
    };
    expect(quoteOf(validateQuote(both, CATALOG)).space).toEqual({
      widthCm: 320,
      depthCm: 400,
    });
    const depthOnly = { ...catalogDraft, spaceDepthCm: ' 250 ' };
    expect(quoteOf(validateQuote(depthOnly, CATALOG)).space).toEqual({
      widthCm: null,
      depthCm: 250,
    });
  });

  it('says what to do with a measure out of range or not whole', () => {
    expect(
      errorsOf(
        validateQuote(
          { ...catalogDraft, spaceWidthCm: 'abc', spaceDepthCm: '1200' },
          CATALOG,
        ),
      ),
    ).toEqual({
      spaceWidthCm:
        'Escribe el largo del comedor con números: en metros (2,5) o en centímetros (250).',
      spaceDepthCm:
        'Escribe el ancho del comedor entre 50 y 1000 cm (de 0,5 a 10 m), o déjalo vacío.',
    });
  });

  it('reads meters and names the space after the piece (D-56)', () => {
    expect(
      quoteOf(
        validateQuote(
          { ...catalogDraft, spaceWidthCm: '3,2', spaceDepthCm: '4' },
          CATALOG,
        ),
      ).space,
    ).toEqual({ widthCm: 320, depthCm: 400 });
    const consola = {
      ...comedorClasico,
      slug: 'consola',
      category: 'auxiliares' as const,
    };
    expect(
      errorsOf(
        validateQuote(
          { ...catalogDraft, furnitureSlug: 'consola', spaceDepthCm: '0' },
          [consola],
        ),
      ),
    ).toEqual({
      spaceDepthCm:
        'El espacio al frente no puede ser 0: escríbelo en metros (2,5) o en centímetros (250).',
    });
  });
});

describe('another piece for a measure this one cannot take (D-49)', () => {
  const tablon: QuotableFurniture = {
    ...comedorClasico,
    slug: 'comedor-tablon',
    name: 'Comedor de tablón con bancas',
    sizes: [
      { label: '8 puestos', widthCm: 240, depthCm: 100, heightCm: 76 },
      { label: '10 puestos', widthCm: 280, depthCm: 100, heightCm: 76 },
    ],
  };
  const catalog = [comedorClasico, tablon];
  const long: QuoteDraft = {
    ...catalogDraft,
    sizeKind: 'custom',
    widthCm: '340',
    depthCm: '100',
    heightCm: '76',
  };

  it('names it in the error', () => {
    expect(errorsOf(validateQuote(long, catalog))).toEqual({
      widthCm:
        'Escribe el largo entre 110 y 310 cm. Para 340 cm te sirve el Comedor de tablón con bancas.',
    });
  });

  it('offers it to the form, even before the three are typed', () => {
    expect(
      suggestOtherPiece({ ...long, heightCm: '' }, comedorClasico, catalog),
    ).toBe(tablon);
  });

  it('offers nothing inside the range or with a standard size', () => {
    expect(
      suggestOtherPiece({ ...long, widthCm: '200' }, comedorClasico, catalog),
    ).toBeUndefined();
    expect(
      suggestOtherPiece(
        { ...long, sizeKind: 'standard' },
        comedorClasico,
        catalog,
      ),
    ).toBeUndefined();
  });
});

describe('validateQuote: help with the measures (D-49)', () => {
  it('carries the box into a custom size', () => {
    const result = validateQuote(
      {
        ...catalogDraft,
        sizeKind: 'custom',
        widthCm: '200',
        depthCm: '95',
        heightCm: '76',
        measureAdvice: true,
      },
      CATALOG,
    );
    expect(
      result.ok && result.quote.kind === 'catalog' && result.quote.size,
    ).toMatchObject({ kind: 'custom', advice: true });
  });
});

describe('validateQuote: help makes the measures optional (D-50)', () => {
  const open = (widthCm: string, depthCm: string, heightCm: string) =>
    validateQuote(
      {
        ...catalogDraft,
        sizeKind: 'custom',
        widthCm,
        depthCm,
        heightCm,
        measureAdvice: true,
      },
      CATALOG,
    );
  const sizeOf = (result: QuoteResult) =>
    result.ok && result.quote.kind === 'catalog' ? result.quote.size : null;

  it('leaves every measure "por definir"', () => {
    expect(sizeOf(open('', '', ''))).toEqual({
      kind: 'advice',
      measures: { widthCm: null, depthCm: null, heightCm: null },
    });
  });

  it('keeps the measures typed', () => {
    expect(sizeOf(open('300', '', ' 76 '))).toEqual({
      kind: 'advice',
      measures: { widthCm: 300, depthCm: null, heightCm: 76 },
    });
  });

  it('is a custom size with the three', () => {
    expect(sizeOf(open('200', '95', '76'))).toMatchObject({
      kind: 'custom',
      advice: true,
    });
  });

  it('still checks the range and the format of what is typed', () => {
    expect(errorsOf(open('', '', '110'))).toEqual({
      heightCm:
        'Escribe el alto entre 70 y 80 cm. Si necesitas otra medida, cuéntanos tu proyecto a medida.',
    });
    expect(errorsOf(open('2,555', '', ''))).toEqual({
      widthCm:
        'Escribe el largo en centímetros sin puntos (1000) o en metros con hasta dos decimales (2,55).',
    });
  });

  it('asks for the three without help', () => {
    expect(
      Object.keys(
        errorsOf(
          validateQuote(
            { ...catalogDraft, sizeKind: 'custom', measureAdvice: false },
            CATALOG,
          ),
        ),
      ),
    ).toEqual(['widthCm', 'depthCm', 'heightCm']);
  });
});
