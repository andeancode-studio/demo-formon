import { describe, expect, it } from 'vitest';
import {
  EMPTY_DRAFT,
  applyPrefill,
  chooseCustom,
  choosePiece,
  firstStepWithErrors,
  initialStep,
  isQuoteStep,
  readSavedQuote,
  stepErrors,
  stepTitle,
  moveMeasuresTo,
  toCustomProject,
  typedDimensions,
  type FormPiece,
} from './quote-form';

const comedor: FormPiece = {
  slug: 'comedor-clasico',
  name: 'Comedor clásico',
  category: 'comedores',
  woods: [
    { wood: 'flor-morado', priceFrom: null },
    { wood: 'cedro', priceFrom: null },
  ],
  finishes: ['natural', 'laca-mate'],
  sizes: [
    { label: '6 puestos', widthCm: 180, depthCm: 90, heightCm: 76 },
    { label: '8 puestos', widthCm: 220, depthCm: 100, heightCm: 76 },
  ],
  customSizes: true,
  upholstered: false,
  shape: 'table',
  coverWood: 'cedro',
};

const sofa: FormPiece = {
  ...comedor,
  slug: 'sofa-madera',
  finishes: ['natural'],
  sizes: [{ label: '2 puestos', widthCm: 160, depthCm: 90, heightCm: 85 }],
  upholstered: true,
  coverWood: 'flor-morado',
};

describe('steps', () => {
  it('names step 2 by what a custom project asks', () => {
    expect(stepTitle(2, false)).toBe('Madera y tamaño');
    expect(stepTitle(2, true)).toBe('Madera y medidas');
    expect(stepTitle(5, true)).toBe('Revisar y enviar');
  });

  it('knows its steps', () => {
    expect([0, 1, 5, 6, '2'].map(isQuoteStep)).toEqual([
      false,
      true,
      true,
      false,
      false,
    ]);
  });

  it('keeps only the errors of the step on screen', () => {
    const errors = {
      name: 'Escribe tu nombre.',
      finish: 'Elige un acabado.',
      quantity: 'Escribe cuántas unidades necesitas.',
    };
    expect(stepErrors(errors, 3)).toEqual({
      finish: 'Elige un acabado.',
      quantity: 'Escribe cuántas unidades necesitas.',
    });
    expect(stepErrors(errors, 5)).toEqual({});
    expect(firstStepWithErrors(errors)).toBe(3);
    expect(firstStepWithErrors({})).toBeNull();
  });
});

describe('choosing what to quote', () => {
  it('starts a piece with its cover wood and its first size', () => {
    const draft = choosePiece(
      { ...EMPTY_DRAFT, finish: 'laca-mate', fabric: 'lino' },
      comedor,
    );
    expect(draft).toMatchObject({
      itemKind: 'catalog',
      furnitureSlug: 'comedor-clasico',
      wood: 'cedro',
      sizeKind: 'standard',
      sizeLabel: '6 puestos',
      finish: 'laca-mate',
      fabric: '',
    });
  });

  it('drops a finish the new piece does not offer', () => {
    const draft = choosePiece({ ...EMPTY_DRAFT, finish: 'laca-mate' }, sofa);
    expect(draft.finish).toBe('');
  });

  it('keeps the draft when the same piece is chosen again', () => {
    const first = { ...choosePiece(EMPTY_DRAFT, comedor), wood: 'flor-morado' };
    expect(choosePiece(first, comedor)).toBe(first);
  });

  it('starts a custom project "Por definir" and keeps it on a second click', () => {
    const custom = chooseCustom(choosePiece(EMPTY_DRAFT, comedor));
    expect(custom).toMatchObject({
      itemKind: 'custom',
      furnitureSlug: '',
      wood: '',
      finish: '',
      sizeKind: 'custom',
    });
    expect(chooseCustom(custom)).toBe(custom);
  });
});

describe('applyPrefill', () => {
  it('chooses the piece, wood and size of the URL and keeps the rest', () => {
    const draft = applyPrefill(
      { ...EMPTY_DRAFT, name: 'Laura' },
      {
        furnitureSlug: 'comedor-clasico',
        wood: 'flor-morado',
        sizeLabel: '8 puestos',
        spaceWidthCm: 320,
        spaceDepthCm: 400,
      },
      [comedor],
    );
    expect(draft).toMatchObject({
      furnitureSlug: 'comedor-clasico',
      wood: 'flor-morado',
      sizeLabel: '8 puestos',
      spaceWidthCm: '320',
      spaceDepthCm: '400',
      name: 'Laura',
    });
  });

  it('changes nothing without a prefill', () => {
    expect(applyPrefill(EMPTY_DRAFT, {}, [comedor])).toBe(EMPTY_DRAFT);
  });

  it('chooses "Otra medida" when the URL asks for it (D-49)', () => {
    expect(
      applyPrefill(
        EMPTY_DRAFT,
        { furnitureSlug: 'comedor-clasico', customSize: true },
        [comedor],
      ),
    ).toMatchObject({ sizeKind: 'custom', sizeLabel: '' });
  });
});

describe('the saved draft', () => {
  it('reads a saved draft and fills missing fields', () => {
    const saved = readSavedQuote(
      JSON.stringify({
        step: 3,
        draft: { furnitureSlug: 'sofa-madera', name: 'Ana', quantity: 2 },
      }),
    );
    expect(saved?.step).toBe(3);
    expect(saved?.draft).toEqual({
      ...EMPTY_DRAFT,
      furnitureSlug: 'sofa-madera',
      name: 'Ana',
    });
  });

  it('keeps the kinds only when they are known', () => {
    const saved = readSavedQuote(
      JSON.stringify({
        step: 1,
        draft: { itemKind: 'custom', sizeKind: 'otro' },
      }),
    );
    expect(saved?.draft.itemKind).toBe('custom');
    expect(saved?.draft.sizeKind).toBe('standard');
  });

  it('keeps the help with the measures only when it is true', () => {
    const read = (measureAdvice: unknown) =>
      readSavedQuote(JSON.stringify({ step: 2, draft: { measureAdvice } }))
        ?.draft.measureAdvice;
    expect(read(true)).toBe(true);
    expect(read('true')).toBe(false);
  });

  it('ignores anything that is not a saved draft', () => {
    for (const json of [
      null,
      '',
      '{',
      '42',
      'null',
      '{"step":9,"draft":{}}',
      '{"step":2}',
    ]) {
      expect(readSavedQuote(json)).toBeNull();
    }
  });

  it('opens on step 2 when the customer comes from a piece page', () => {
    const saved = {
      step: 4,
      draft: choosePiece(EMPTY_DRAFT, comedor),
    } as const;
    expect(initialStep(null, { furnitureSlug: 'sofa-madera' })).toBe(2);
    expect(initialStep(saved, { furnitureSlug: 'sofa-madera' })).toBe(2);
    expect(initialStep(saved, { furnitureSlug: 'comedor-clasico' })).toBe(4);
    expect(initialStep(saved, {})).toBe(4);
    expect(initialStep(null, {})).toBe(1);
  });
});

describe('typedDimensions', () => {
  it('draws only three whole measures in range', () => {
    const draft = {
      ...EMPTY_DRAFT,
      widthCm: ' 200 ',
      depthCm: '95',
      heightCm: '76',
    };
    expect(typedDimensions(draft)).toEqual({
      widthCm: 200,
      depthCm: 95,
      heightCm: 76,
    });
    expect(typedDimensions({ ...draft, heightCm: '' })).toBeNull();
    expect(typedDimensions({ ...draft, widthCm: '2,5' })).toBeNull();
    expect(typedDimensions({ ...draft, depthCm: '401' })).toBeNull();
  });
});

describe('toCustomProject', () => {
  const custom = {
    ...EMPTY_DRAFT,
    furnitureSlug: 'comedor-clasico',
    wood: 'cedro',
    finish: 'natural',
    sizeKind: 'custom' as const,
    widthCm: '350',
    depthCm: '100',
    heightCm: '76',
  };

  it('keeps the wood, finish and measures, and describes the piece', () => {
    expect(toCustomProject(custom, comedor)).toEqual({
      ...custom,
      itemKind: 'custom',
      furnitureSlug: '',
      sizeLabel: '',
      description:
        'Comedor clásico de 350 × 100 × 76 cm (ancho × fondo × alto).',
    });
  });

  it('leaves the measures out of the description until all are typed', () => {
    expect(
      toCustomProject({ ...custom, heightCm: '' }, comedor).description,
    ).toBe('Comedor clásico.');
  });

  it('keeps a description already written', () => {
    expect(
      toCustomProject({ ...custom, description: 'Para la finca.' }, comedor)
        .description,
    ).toBe('Para la finca.');
  });
});

describe('moveMeasuresTo', () => {
  const long = {
    ...EMPTY_DRAFT,
    furnitureSlug: 'comedor-clasico',
    wood: 'cedro',
    finish: 'natural',
    sizeKind: 'custom' as const,
    widthCm: '340',
    depthCm: '100',
    heightCm: '76',
  };
  const tablon: FormPiece = {
    ...comedor,
    slug: 'comedor-tablon',
    woods: [{ wood: 'flor-morado', priceFrom: null }],
    coverWood: 'flor-morado',
  };

  it('keeps the measures and the wood the other piece offers', () => {
    expect(moveMeasuresTo(long, { ...comedor, slug: 'otro' })).toMatchObject({
      furnitureSlug: 'otro',
      wood: 'cedro',
      finish: 'natural',
      sizeKind: 'custom',
      widthCm: '340',
      depthCm: '100',
      heightCm: '76',
    });
  });

  it('takes the cover wood when the other piece does not offer it', () => {
    expect(moveMeasuresTo(long, tablon).wood).toBe('flor-morado');
  });
});
