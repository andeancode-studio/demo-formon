import { describe, expect, it } from 'vitest';
import { WOODS } from './catalog';
import {
  CUSTOM_PROJECT_FAQ,
  WOOD_USES,
  woodPriceLabel,
  DOOR_PLACES,
  KITCHEN_LAYOUTS,
  PROJECTS,
  PROJECT_STYLES,
  PROJECT_TIMES,
  asksQuantity,
  designQuestion,
  findDesign,
  getOption,
  getProject,
  isDoorPlace,
  isKitchenLayout,
  isProjectKind,
  isProjectStyle,
  isProjectTime,
  opensAtPlace,
  projectMeasures,
  wallCount,
} from './custom-project';

describe('the projects', () => {
  it('offers a kitchen, a closet, a door and another piece, in that order', () => {
    expect(PROJECTS.map((project) => project.name)).toEqual([
      'Una cocina',
      'Un clóset',
      'Una puerta',
      'Otro mueble',
    ]);
  });

  it('names the project in the message, except another piece', () => {
    expect(getProject('cocina').inMessage).toBe('una cocina');
    expect(getProject('otro').inMessage).toBeNull();
  });

  it('recognizes only known projects', () => {
    expect(isProjectKind('closet')).toBe(true);
    expect(isProjectKind('ventana')).toBe(false);
  });

  it('opens at "Dónde va" from a link, except another piece', () => {
    expect(opensAtPlace('puerta')).toBe(true);
    expect(opensAtPlace('otro')).toBe(false);
  });

  it('asks how many only for doors', () => {
    expect(asksQuantity('puerta')).toBe(true);
    expect(asksQuantity('cocina')).toBe(false);
  });
});

describe('the kitchen walls', () => {
  it('counts one wall without a layout, and 1, 2 or 3 with one', () => {
    expect(wallCount('')).toBe(1);
    expect(wallCount('recta')).toBe(1);
    expect(wallCount('l')).toBe(2);
    expect(wallCount('u')).toBe(3);
  });

  it('asks each wall and the height to the ceiling', () => {
    const measures = projectMeasures('cocina', 'u');
    expect(measures.map((measure) => measure.label)).toEqual([
      'Pared 1',
      'Pared 2',
      'Pared 3',
      'Alto hasta el techo',
    ]);
    expect(measures.map((measure) => measure.field)).toEqual([
      'widthCm',
      'wallBCm',
      'wallCCm',
      'heightCm',
    ]);
    expect(measures[1]).toMatchObject({
      name: 'el largo de la pared 2',
      short: 'pared 2',
      min: 50,
      max: 1000,
    });
    expect(measures[3]).toMatchObject({ min: 180, max: 400 });
  });

  it('asks one wall by default', () => {
    expect(projectMeasures('cocina').map((measure) => measure.field)).toEqual([
      'widthCm',
      'heightCm',
    ]);
  });
});

describe('the measures of the other projects', () => {
  it('asks the wall and the ceiling of a closet', () => {
    expect(projectMeasures('closet').map((measure) => measure.name)).toEqual([
      'el largo de la pared',
      'el alto hasta el techo',
    ]);
  });

  it('asks the opening of a door, with its own range', () => {
    expect(projectMeasures('puerta')).toEqual([
      expect.objectContaining({
        field: 'widthCm',
        label: 'Ancho del hueco',
        min: 50,
        max: 300,
      }),
      expect.objectContaining({
        field: 'heightCm',
        label: 'Alto del hueco',
        min: 150,
        max: 400,
      }),
    ]);
  });

  it('asks width, depth and height of another piece, named as against a wall', () => {
    const measures = projectMeasures('otro');
    expect(measures.map((measure) => measure.label)).toEqual([
      'Ancho',
      'Fondo',
      'Alto',
    ]);
    expect(measures[1]?.help).toBe('De la pared hacia adelante');
    expect(measures[0]).toMatchObject({ min: 20, max: 400 });
  });
});

describe('the choices', () => {
  it('knows the layouts, the door places, the styles and the times', () => {
    expect(KITCHEN_LAYOUTS).toHaveLength(3);
    expect(isKitchenLayout('l')).toBe(true);
    expect(isKitchenLayout('z')).toBe(false);
    expect(DOOR_PLACES.map((place) => place.id)).toEqual(['calle', 'adentro']);
    expect(isDoorPlace('adentro')).toBe(true);
    expect(isDoorPlace('techo')).toBe(false);
    expect(PROJECT_STYLES.map((style) => style.name)).toEqual([
      'Moderno',
      'Campestre',
      'Clásico',
    ]);
    expect(isProjectStyle('moderno')).toBe(true);
    expect(isProjectStyle('barroco')).toBe(false);
    expect(isProjectTime('3-meses')).toBe(true);
    expect(isProjectTime('ayer')).toBe(false);
    expect(getOption(PROJECT_TIMES, 'pronto').name).toBe('Lo antes posible');
  });

  it('throws on an option that does not exist', () => {
    expect(() => getOption(PROJECT_TIMES, 'nunca' as 'pronto')).toThrow(
      RangeError,
    );
  });

  it('asks about the doors of a kitchen and a closet, and the door itself', () => {
    expect(designQuestion('cocina')?.designs.map((item) => item.id)).toEqual([
      'lisas',
      'marco',
      'repisas',
    ]);
    expect(designQuestion('closet')?.designs).toHaveLength(4);
    expect(designQuestion('puerta')?.question).toBe(
      '¿Cómo te gusta la puerta?',
    );
    expect(designQuestion('otro')).toBeNull();
  });

  it('finds a design only within its project, lowercase for the message', () => {
    expect(findDesign('closet', 'corredizas')?.inMessage).toBe(
      'puertas corredizas',
    );
    expect(findDesign('puerta', 'lisas')).toBeUndefined();
    expect(findDesign('otro', 'lisa')).toBeUndefined();
  });
});

describe('the questions of A medida', () => {
  it('starts with the measures and writes each answer as a sentence', () => {
    expect(CUSTOM_PROJECT_FAQ[0]?.question).toBe(
      '¿Necesito tener las medidas?',
    );
    for (const entry of CUSTOM_PROJECT_FAQ) {
      expect(entry.question).toMatch(/^¿.+\?$/);
      expect(entry.answer).toMatch(/\.$/);
    }
  });
});

describe('the guide to the woods', () => {
  it('says what each wood is good for', () => {
    for (const wood of WOODS) expect(WOOD_USES[wood.id]).toBeTruthy();
  });

  it('says the price in words', () => {
    expect(woodPriceLabel({ priceTier: 1 })).toBe('La más económica');
    expect(woodPriceLabel({ priceTier: 2 })).toBe('Precio medio');
    expect(woodPriceLabel({ priceTier: 3 })).toBe('Precio alto');
  });
});
