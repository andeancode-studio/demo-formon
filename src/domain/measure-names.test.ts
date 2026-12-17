import { describe, expect, it } from 'vitest';
import { axesText, measureNames, spaceNames } from './measure-names';

describe('measureNames (D-56)', () => {
  it('says "largo" for dining and coffee tables', () => {
    for (const category of ['comedores', 'salas'] as const) {
      const names = measureNames({ shape: 'table', category });
      expect(names.widthCm).toEqual({
        label: 'Largo',
        help: 'de punta a punta',
        name: 'el largo',
        short: 'largo',
      });
      expect(names.depthCm.label).toBe('Ancho');
      expect(axesText(names)).toBe('largo × ancho × alto');
    }
  });

  it('measures the bed like its mattress', () => {
    const names = measureNames({ shape: 'bed', category: 'alcobas' });
    expect(names.widthCm.help).toBe('de lado a lado, como el colchón');
    expect(names.depthCm).toMatchObject({
      label: 'Largo',
      help: 'de la cabecera a los pies',
    });
    expect(axesText(names)).toBe('ancho × largo × alto');
  });

  it('gives the rest, consoles included, a depth from the wall', () => {
    const console = measureNames({ shape: 'table', category: 'auxiliares' });
    const sideboard = measureNames({ shape: 'cabinet', category: 'comedores' });
    for (const names of [console, sideboard, measureNames()]) {
      expect(names.depthCm).toMatchObject({
        label: 'Fondo',
        help: 'de la pared hacia adelante',
      });
      expect(axesText(names)).toBe('ancho × fondo × alto');
    }
    expect(console.heightCm).toEqual({
      label: 'Alto',
      name: 'el alto',
      short: 'alto',
    });
  });
});

describe('spaceNames (D-56)', () => {
  it('measures a dining room as a room', () => {
    const names = spaceNames({ shape: 'table', category: 'comedores' });
    expect(names.widthCm.label).toBe('Largo del comedor');
    expect(names.depthCm.name).toBe('el ancho del comedor');
    expect(names.axes).toBe('largo × ancho del comedor');
  });

  it('measures the rest along the wall, the sideboard included', () => {
    for (const names of [
      spaceNames({ shape: 'cabinet', category: 'comedores' }),
      spaceNames(),
    ]) {
      expect(names.widthCm.label).toBe('Largo de la pared');
      expect(names.depthCm).toMatchObject({
        label: 'Espacio al frente',
        help: 'De la pared hacia adelante, hasta donde puede llegar el mueble',
      });
      expect(names.axes).toBe('largo de la pared × espacio al frente');
    }
  });
});
