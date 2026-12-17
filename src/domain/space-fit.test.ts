import { describe, expect, it } from 'vitest';
import {
  SPACE_MAX_CM,
  SPACE_MIN_CM,
  checkFit,
  describeClearance,
  describeFit,
  getClearance,
  getRequiredSpace,
  parseSpaceMeasure,
  suggestSize,
  type Clearance,
} from './space-fit';

const classic6 = { widthCm: 180, depthCm: 90 };
const classic8 = { widthCm: 220, depthCm: 100 };
const sideboard = { widthCm: 160, depthCm: 45 };

const dining = getClearance({ shape: 'table', category: 'comedores' });
const sideboardClearance = getClearance({
  shape: 'cabinet',
  category: 'comedores',
  front: ['door', 'door', { drawers: 3 }],
});

describe('getClearance (CONTENIDO.md §10)', () => {
  it('gives a dining table 90 cm on its 4 sides, with a minimum of 75', () => {
    expect(dining).toMatchObject({
      sides: 90,
      front: 90,
      back: 90,
      minSides: 75,
      placement: 'center',
    });
  });

  it('tells coffee tables and consoles from dining tables by category', () => {
    expect(getClearance({ shape: 'table', category: 'salas' })).toMatchObject({
      sides: 0,
      front: 45,
      back: 0,
      placement: 'wall',
    });
    expect(
      getClearance({ shape: 'table', category: 'auxiliares' }),
    ).toMatchObject({ sides: 0, front: 60, back: 0 });
  });

  it('gives a bed 60 cm on each side (minimum 56) and at its foot', () => {
    expect(getClearance({ shape: 'bed', category: 'alcobas' })).toMatchObject({
      sides: 60,
      front: 60,
      back: 0,
      minSides: 56,
      frontLabel: 'al pie',
    });
  });

  it('asks 60 cm in front of doors and drawers, and says what for', () => {
    expect(sideboardClearance).toMatchObject({
      front: 60,
      purpose: 'para abrir las puertas y los cajones',
    });
    expect(
      getClearance({ shape: 'cabinet', category: 'alcobas' }).purpose,
    ).toBe('para abrir las puertas');
    expect(
      getClearance({
        shape: 'cabinet',
        category: 'salas',
        front: ['door', 'open', 'door'],
      }).purpose,
    ).toBe('para abrir las puertas');
    expect(
      getClearance({ shape: 'drawers', category: 'alcobas' }),
    ).toMatchObject({ front: 60, purpose: 'para abrir los cajones' });
  });

  it('asks 45 cm in front of a sofa and 60 in front of benches and shelves', () => {
    expect(getClearance({ shape: 'sofa', category: 'salas' }).front).toBe(45);
    expect(getClearance({ shape: 'bench', category: 'auxiliares' }).front).toBe(
      60,
    );
    expect(getClearance({ shape: 'shelf', category: 'auxiliares' }).front).toBe(
      60,
    );
  });
});

describe('getRequiredSpace and describeClearance', () => {
  it('adds the free space around the piece', () => {
    expect(getRequiredSpace(classic6, dining)).toEqual({
      widthCm: 360,
      depthCm: 270,
    });
    expect(getRequiredSpace(sideboard, sideboardClearance)).toEqual({
      widthCm: 160,
      depthCm: 105,
    });
  });

  it('describes the free space in words', () => {
    expect(describeClearance(dining)).toBe(
      'con 90 cm alrededor para correr las sillas y pasar',
    );
    expect(
      describeClearance(getClearance({ shape: 'bed', category: 'alcobas' })),
    ).toBe('con 60 cm a cada lado y 60 al pie para pasar y tender la cama');
    expect(describeClearance(sideboardClearance)).toBe(
      'con 60 cm al frente para abrir las puertas y los cajones',
    );
  });
});

describe('parseSpaceMeasure', () => {
  it('reads centimeters or meters (D-56)', () => {
    expect(parseSpaceMeasure('3,2', 'width')).toEqual({ ok: true, value: 320 });
    expect(parseSpaceMeasure('4 m', 'depth')).toEqual({ ok: true, value: 400 });
    expect(parseSpaceMeasure('320', 'width')).toEqual({ ok: true, value: 320 });
    expect(parseSpaceMeasure('  250 cm ', 'width')).toEqual({
      ok: true,
      value: 250,
    });
    expect(parseSpaceMeasure('250CM.', 'depth')).toEqual({
      ok: true,
      value: 250,
    });
  });

  it('accepts the limits and rejects what is outside them', () => {
    expect(parseSpaceMeasure(String(SPACE_MIN_CM), 'width').ok).toBe(true);
    expect(parseSpaceMeasure(String(SPACE_MAX_CM), 'width').ok).toBe(true);
    expect(parseSpaceMeasure(String(SPACE_MIN_CM - 1), 'width').ok).toBe(false);
    expect(parseSpaceMeasure(String(SPACE_MAX_CM + 1), 'depth').ok).toBe(false);
  });

  it('rejects what it cannot read with a message that says what to do', () => {
    expect(parseSpaceMeasure('abc', 'width')).toEqual({
      ok: false,
      error:
        'Escribe el ancho con números: en metros (2,5) o en centímetros (250).',
    });
    expect(parseSpaceMeasure('-200', 'depth')).toEqual({
      ok: false,
      error: 'Escribe el fondo sin el signo menos.',
    });
    expect(parseSpaceMeasure('20 m', 'width')).toEqual({
      ok: false,
      error: 'Escribe el ancho entre 50 y 1000 cm (de 0,5 a 10 m).',
    });
    expect(parseSpaceMeasure('30', 'depth')).toEqual({
      ok: false,
      error:
        'Escribe el fondo entre 50 y 1000 cm (de 0,5 a 10 m), o déjalo vacío.',
    });
  });

  it('requires the width and leaves the depth optional', () => {
    expect(parseSpaceMeasure('  ', 'width')).toEqual({
      ok: false,
      error: 'Escribe el ancho de tu espacio.',
    });
    expect(parseSpaceMeasure('', 'depth')).toEqual({ ok: true, value: null });
  });
});

describe('checkFit', () => {
  it('is roomy when the space holds the piece and all its free space', () => {
    const result = checkFit(classic6, dining, { widthCm: 420, depthCm: 320 });
    expect(result.status).toBe('roomy');
    expect(result.width).toEqual({
      status: 'roomy',
      spaceCm: 420,
      pieceCm: 180,
      requiredCm: 360,
    });
    expect(
      checkFit(classic6, dining, { widthCm: 360, depthCm: 270 }).status,
    ).toBe('roomy');
  });

  it('is tight when the piece goes in but part of the free space is missing', () => {
    expect(
      checkFit(classic6, dining, { widthCm: 300, depthCm: 400 }).status,
    ).toBe('tight');
    expect(
      checkFit(classic6, dining, { widthCm: 180, depthCm: 400 }).status,
    ).toBe('tight');
  });

  it('is too small when the space is smaller than the piece', () => {
    expect(
      checkFit(sideboard, sideboardClearance, { widthCm: 140, depthCm: null })
        .status,
    ).toBe('too-small');
  });

  it('takes the worst of both axes', () => {
    const result = checkFit(classic6, dining, { widthCm: 500, depthCm: 80 });
    expect(result.width.status).toBe('roomy');
    expect(result.depth?.status).toBe('too-small');
    expect(result.status).toBe('too-small');
  });

  it('only checks the width when the depth is not given', () => {
    const result = checkFit(classic6, dining, { widthCm: 400, depthCm: null });
    expect(result.depth).toBeNull();
    expect(result.status).toBe('roomy');
  });
});

describe('describeFit', () => {
  const text = (
    piece: { widthCm: number; depthCm: number },
    clearance: Clearance,
    widthCm: number,
    depthCm: number | null,
  ) => describeFit(checkFit(piece, clearance, { widthCm, depthCm }), clearance);

  it('says how much is left over when it is roomy', () => {
    expect(text(classic6, dining, 420, 320)).toEqual({
      title: 'Cabe con holgura',
      detail:
        'Te sobran 60 cm de ancho y 50 de fondo, además del espacio libre recomendado.',
    });
    expect(text(classic6, dining, 400, 270).detail).toBe(
      'Te sobran 40 cm de ancho, además del espacio libre recomendado.',
    );
    expect(text(classic6, dining, 360, 300).detail).toBe(
      'Te sobran 30 cm de fondo, además del espacio libre recomendado.',
    );
    expect(text(classic6, dining, 360, 270).detail).toBe(
      'Queda exactamente el espacio libre recomendado.',
    );
  });

  it('asks for the depth when only the width was given', () => {
    expect(text(sideboard, sideboardClearance, 200, null).detail).toBe(
      'Te sobran 40 cm de ancho. Para saber si cabe de fondo, escribe también el fondo.',
    );
    expect(text(sideboard, sideboardClearance, 160, null).detail).toBe(
      'Queda exacto de ancho. Para saber si cabe de fondo, escribe también el fondo.',
    );
  });

  it('says what free space is missing when it is tight, and the minimum', () => {
    expect(text(classic6, dining, 300, 270)).toEqual({
      title: 'Cabe justo',
      detail:
        'El mueble entra, pero a cada lado quedan 60 cm de los 90 recomendados para correr las sillas y pasar (a los lados, el mínimo es 75).',
    });
    expect(text(classic6, dining, 340, 250).detail).toBe(
      'El mueble entra, pero a cada lado quedan 80 cm de los 90 recomendados y adelante y atrás quedan 80 cm de los 90 recomendados para correr las sillas y pasar.',
    );
    expect(text(sideboard, sideboardClearance, 200, 80).detail).toBe(
      'El mueble entra, pero al frente quedan 35 cm de los 60 recomendados para abrir las puertas y los cajones.',
    );
  });

  it('says how many centimeters are missing when it does not fit', () => {
    expect(text(sideboard, sideboardClearance, 140, null)).toEqual({
      title: 'No cabe',
      detail:
        'Al espacio le faltan 20 cm de ancho para el mueble. Para saber si cabe de fondo, escribe también el fondo.',
    });
    expect(text(classic8, dining, 200, 90).detail).toBe(
      'Al espacio le faltan 20 cm de ancho y 10 cm de fondo para el mueble.',
    );
  });
});

describe('suggestSize', () => {
  const sizes = [classic6, classic8];

  it('suggests a size that fits better', () => {
    expect(
      suggestSize(sizes, 1, dining, { widthCm: 380, depthCm: 300 }),
    ).toEqual({ index: 0, status: 'roomy' });
    expect(
      suggestSize(sizes, 1, dining, { widthCm: 200, depthCm: null }),
    ).toEqual({ index: 0, status: 'tight' });
  });

  it('prefers the largest of the sizes with the best result', () => {
    const three = [
      { widthCm: 120, depthCm: 80 },
      { widthCm: 180, depthCm: 90 },
      { widthCm: 280, depthCm: 100 },
    ];
    expect(
      suggestSize(three, 2, dining, { widthCm: 400, depthCm: null }),
    ).toEqual({ index: 1, status: 'roomy' });
  });

  it('suggests nothing when no other size is better', () => {
    expect(
      suggestSize(sizes, 0, dining, { widthCm: 500, depthCm: 400 }),
    ).toBeNull();
    expect(
      suggestSize(sizes, 1, dining, { widthCm: 100, depthCm: null }),
    ).toBeNull();
    expect(suggestSize(sizes, 5, dining, { widthCm: 300, depthCm: null })).toBe(
      null,
    );
  });
});
