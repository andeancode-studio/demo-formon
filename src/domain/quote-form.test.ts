import { describe, expect, it } from 'vitest';
import {
  EMPTY_DRAFT,
  applyPrefill,
  chooseProject,
  choosePiece,
  firstStepWithErrors,
  initialStep,
  isQuoteStep,
  SAVED_QUOTE_VERSION,
  chooseTone,
  protectionAllowed,
  readSavedQuote,
  readStepState,
  restoresDraft,
  serializeSavedQuote,
  stepHistoryState,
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
  tones: ['natural', 'miel', 'blanco-envejecido'],
  protections: ['aceite', 'laca-mate'],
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
  tones: ['natural', 'miel'],
  protections: ['aceite'],
  sizes: [{ label: '2 puestos', widthCm: 160, depthCm: 90, heightCm: 85 }],
  upholstered: true,
  coverWood: 'flor-morado',
};

describe('steps', () => {
  it('names step 2 by what a custom project asks', () => {
    expect(stepTitle(2, false)).toBe('Madera y tamaño');
    expect(stepTitle(2, true)).toBe('Dónde va');
    expect(stepTitle(3, true)).toBe('Cómo lo imaginas');
    expect(stepTitle(4, true)).toBe('Para cuándo y tus datos');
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
      tone: 'Elige un tono de la lista.',
      quantity: 'Escribe cuántas unidades necesitas.',
    };
    expect(stepErrors(errors, 3)).toEqual({
      tone: 'Elige un tono de la lista.',
      quantity: 'Escribe cuántas unidades necesitas.',
    });
    expect(stepErrors(errors, 5)).toEqual({});
    expect(firstStepWithErrors(errors)).toBe(3);
    expect(firstStepWithErrors({})).toBeNull();
  });

  it('has its own steps 2 to 4 in a custom project (D-67)', () => {
    const errors = {
      wallBCm: 'Escribe el largo de la pared 2…',
      projectStyle: 'Elige un estilo…',
      when: 'Elige para cuándo…',
      tone: 'Elige un tono de la lista.',
    };
    expect(stepErrors(errors, 2, true)).toEqual({
      wallBCm: 'Escribe el largo de la pared 2…',
    });
    expect(stepErrors(errors, 3, true)).toEqual({
      projectStyle: 'Elige un estilo…',
    });
    expect(stepErrors(errors, 4, true)).toEqual({
      when: 'Elige para cuándo…',
    });
    expect(firstStepWithErrors({ when: 'x' }, true)).toBe(4);
    // In a catalog piece the project's fields belong to no step…
    expect(firstStepWithErrors({ projectStyle: 'x' })).toBeNull();
    // …but "para cuándo" and the entrance are in step 4 too (D-78).
    expect(firstStepWithErrors({ when: 'x' })).toBe(4);
    expect(firstStepWithErrors({ floor: 'x' })).toBe(4);
  });
});

describe('choosing what to quote', () => {
  it('starts a piece with its cover wood and its first size', () => {
    const draft = choosePiece(
      { ...EMPTY_DRAFT, tone: 'miel', protection: 'laca-mate', fabric: 'lino' },
      comedor,
    );
    expect(draft).toMatchObject({
      itemKind: 'catalog',
      furnitureSlug: 'comedor-clasico',
      wood: 'cedro',
      sizeKind: 'standard',
      sizeLabel: '6 puestos',
      tone: 'miel',
      protection: 'laca-mate',
      fabric: '',
    });
  });

  it('drops a tone or a protection the new piece does not offer', () => {
    const draft = choosePiece(
      { ...EMPTY_DRAFT, tone: 'blanco-envejecido', protection: 'laca-mate' },
      sofa,
    );
    expect(draft.tone).toBe('');
    expect(draft.protection).toBe('');
  });

  it('keeps the draft when the same piece is chosen again', () => {
    const first = { ...choosePiece(EMPTY_DRAFT, comedor), wood: 'flor-morado' };
    expect(choosePiece(first, comedor)).toBe(first);
  });

  it('starts a custom project "No sé" and keeps it on a second click', () => {
    const custom = chooseProject(choosePiece(EMPTY_DRAFT, comedor), 'cocina');
    expect(custom).toMatchObject({
      itemKind: 'custom',
      projectKind: 'cocina',
      furnitureSlug: '',
      wood: '',
      tone: '',
      protection: '',
      sizeKind: 'custom',
      quantity: '1',
    });
    expect(chooseProject(custom, 'cocina')).toBe(custom);
  });

  it('empties the measures and the design of the other project (D-67)', () => {
    const kitchen = {
      ...chooseProject(EMPTY_DRAFT, 'cocina'),
      widthCm: '320',
      wallBCm: '240',
      projectDesign: 'lisas',
      projectStyle: 'moderno',
      wood: 'cedro',
    };
    expect(chooseProject(kitchen, 'puerta')).toMatchObject({
      projectKind: 'puerta',
      widthCm: '',
      wallBCm: '',
      projectDesign: '',
      // What still means the same stays.
      projectStyle: 'moderno',
      wood: 'cedro',
    });
  });

  it('keeps the measures of a piece only for another piece', () => {
    const piece = {
      ...choosePiece(EMPTY_DRAFT, comedor),
      sizeKind: 'custom' as const,
      widthCm: '350',
      depthCm: '100',
      heightCm: '76',
    };
    expect(chooseProject(piece, 'otro')).toMatchObject({
      widthCm: '350',
      depthCm: '100',
      heightCm: '76',
    });
    expect(chooseProject(piece, 'closet')).toMatchObject({ widthCm: '' });
  });
});

describe('the tone and the protection (D-51)', () => {
  it('changes oil to lacquer when the aged white is chosen, and says so', () => {
    const { draft, switched } = chooseTone(
      { ...EMPTY_DRAFT, protection: 'aceite' },
      'blanco-envejecido',
    );
    expect(draft).toMatchObject({
      tone: 'blanco-envejecido',
      protection: 'laca-mate',
    });
    expect(switched).toBe(true);
  });

  it('keeps the protection when it goes with the tone', () => {
    for (const [protection, tone] of [
      ['aceite', 'miel'],
      ['laca-mate', 'blanco-envejecido'],
      ['', 'blanco-envejecido'],
      ['aceite', ''],
    ] as const) {
      const result = chooseTone({ ...EMPTY_DRAFT, protection }, tone);
      expect(result.draft).toMatchObject({ tone, protection });
      expect(result.switched).toBe(false);
    }
  });

  it('offers oil only when the tone takes it', () => {
    expect(protectionAllowed({ tone: 'blanco-envejecido' }, 'aceite')).toBe(
      false,
    );
    expect(protectionAllowed({ tone: 'blanco-envejecido' }, 'laca-mate')).toBe(
      true,
    );
    expect(protectionAllowed({ tone: 'wengue' }, 'aceite')).toBe(true);
    expect(protectionAllowed({ tone: '' }, 'aceite')).toBe(true);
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

  it('chooses the project of A medida, but not for "a-medida" (D-67)', () => {
    expect(
      applyPrefill({ ...EMPTY_DRAFT, name: 'Ana' }, { project: 'puerta' }, [
        comedor,
      ]),
    ).toMatchObject({ itemKind: 'custom', projectKind: 'puerta', name: 'Ana' });
    expect(applyPrefill(EMPTY_DRAFT, { project: 'a-medida' }, [comedor])).toBe(
      EMPTY_DRAFT,
    );
  });
});

describe('the saved draft', () => {
  it('reads a saved draft and fills missing fields', () => {
    const saved = readSavedQuote(
      JSON.stringify({
        version: SAVED_QUOTE_VERSION,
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
        version: SAVED_QUOTE_VERSION,
        step: 1,
        draft: { itemKind: 'custom', sizeKind: 'otro' },
      }),
    );
    expect(saved?.draft.itemKind).toBe('custom');
    expect(saved?.draft.sizeKind).toBe('standard');
  });

  it('keeps the help with the measures only when it is true', () => {
    const read = (measureAdvice: unknown) =>
      readSavedQuote(
        JSON.stringify({
          version: SAVED_QUOTE_VERSION,
          step: 2,
          draft: { measureAdvice },
        }),
      )?.draft.measureAdvice;
    expect(read(true)).toBe(true);
    expect(read('true')).toBe(false);
  });

  it('reads back what it saves', () => {
    const saved = {
      step: 3,
      draft: { ...choosePiece(EMPTY_DRAFT, comedor), tone: 'miel' },
    } as const;
    expect(readSavedQuote(serializeSavedQuote(saved))).toEqual(saved);
  });

  it('drops a draft saved before the tone and the protection (D-51)', () => {
    const old = JSON.stringify({
      step: 5,
      draft: { furnitureSlug: 'comedor-clasico', finish: 'patinado' },
    });
    expect(readSavedQuote(old)).toBeNull();
    expect(readSavedQuote(old.replace('{', '{"version":1,'))).toBeNull();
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

  // D-53: a draft of the same piece saved on step 1 used to win, and the
  // customer landed on step 1 again after "Cotizar este mueble".
  it('opens at least on step 2 when the saved draft has the same piece', () => {
    const onStep = (step: 1 | 2 | 3) =>
      ({ step, draft: choosePiece(EMPTY_DRAFT, comedor) }) as const;
    const fromPage = { furnitureSlug: 'comedor-clasico' };
    expect(initialStep(onStep(1), fromPage)).toBe(2);
    expect(initialStep(onStep(2), fromPage)).toBe(2);
    expect(initialStep(onStep(3), fromPage)).toBe(3);
    // Without a piece in the URL, the saved step stays, even step 1.
    expect(initialStep(onStep(1), {})).toBe(1);
  });

  it('opens a project from A medida at "Dónde va", or at step 1 (D-67)', () => {
    const kitchen = {
      step: 4,
      draft: chooseProject(EMPTY_DRAFT, 'cocina'),
    } as const;
    expect(initialStep(null, { project: 'cocina' })).toBe(2);
    expect(initialStep(kitchen, { project: 'cocina' })).toBe(4);
    expect(initialStep(kitchen, { project: 'closet' })).toBe(2);
    expect(initialStep({ ...kitchen, step: 1 }, { project: 'cocina' })).toBe(2);
    expect(initialStep(kitchen, { project: 'otro' })).toBe(1);
    expect(initialStep(kitchen, { project: 'a-medida' })).toBe(1);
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
    expect(typedDimensions({ ...draft, widthCm: '2,555' })).toBeNull();
    expect(typedDimensions({ ...draft, depthCm: '401' })).toBeNull();
  });

  it('draws meters too (D-56)', () => {
    expect(
      typedDimensions({
        ...EMPTY_DRAFT,
        widthCm: '2,5',
        depthCm: '0.95',
        heightCm: '76 cm',
      }),
    ).toEqual({ widthCm: 250, depthCm: 95, heightCm: 76 });
  });
});

describe('toCustomProject', () => {
  const custom = {
    ...EMPTY_DRAFT,
    furnitureSlug: 'comedor-clasico',
    wood: 'cedro',
    tone: 'natural',
    sizeKind: 'custom' as const,
    widthCm: '350',
    depthCm: '100',
    heightCm: '76',
  };

  it('keeps the wood, tone and measures, and describes the piece', () => {
    expect(toCustomProject(custom, comedor)).toEqual({
      ...custom,
      itemKind: 'custom',
      projectKind: 'otro',
      furnitureSlug: '',
      sizeLabel: '',
      description:
        'Comedor clásico de 350 × 100 × 76 cm (largo × ancho × alto).',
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
    tone: 'natural',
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
      tone: 'natural',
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

describe('the history of the steps (D-62)', () => {
  const withComedor = choosePiece(EMPTY_DRAFT, comedor);
  const project = toCustomProject(withComedor, comedor);

  it('keeps a draft only where it is asked for', () => {
    expect(stepHistoryState(2, 1)).toEqual({ quoteStep: 2, index: 1 });
    expect(readStepState(stepHistoryState(2, 1, withComedor))).toEqual({
      quoteStep: 2,
      index: 1,
      draft: withComedor,
    });
  });

  it('ignores what is not a step of the form', () => {
    expect(readStepState(null)).toBeNull();
    expect(readStepState('2')).toBeNull();
    expect(readStepState({ quoteStep: 9, index: 0 })).toBeNull();
    expect(readStepState({ quoteStep: 2, index: '1' })).toBeNull();
    // A broken draft is dropped, the step stays.
    expect(readStepState({ quoteStep: 2, index: 1, saved: '{' })).toEqual({
      quoteStep: 2,
      index: 1,
    });
  });

  it('brings the piece back only across the swap', () => {
    const entry = readStepState(stepHistoryState(2, 1, withComedor));
    if (!entry) throw new Error('no entry');
    expect(restoresDraft(project, entry)).toBe(true);
    // Back within the same piece: what was written since stays.
    const edited = { ...withComedor, wood: 'cedro' };
    expect(restoresDraft(edited, entry)).toBe(false);
    expect(restoresDraft(project, { quoteStep: 2, index: 1 })).toBe(false);
  });
});
