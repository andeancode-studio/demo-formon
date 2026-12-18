import { describe, expect, it } from 'vitest';
import { PROTECTION_IDS } from './catalog';
import {
  PROTECTION_CARE,
  buildFurnitureFaq,
  type FaqPiece,
} from './furniture-faq';
import { SHOP } from './shop';

const table: FaqPiece = {
  category: 'comedores',
  leadTimeWeeks: { min: 4, max: 6 },
  customSizes: true,
  woods: ['flor-morado', 'cedro'],
  protections: ['aceite'],
  shape: 'table',
  sizes: [{ label: '6 puestos', widthCm: 180, depthCm: 90, heightCm: 76 }],
};

const answer = (piece: FaqPiece, question: string) =>
  buildFurnitureFaq(piece).find((entry) => entry.question === question)
    ?.answer ?? '';

describe('buildFurnitureFaq', () => {
  it('asks the same seven questions for every piece', () => {
    expect(buildFurnitureFaq(table).map((entry) => entry.question)).toEqual([
      '¿Cuánto tarda en estar listo?',
      '¿Qué incluye el precio?',
      '¿Lo hacen a otra medida?',
      '¿Cómo cuido la madera?',
      '¿Cómo se paga?',
      '¿Tiene garantía?',
      '¿El dibujo está a escala?',
    ]);
  });

  it('explains the drawing in the words of the customer (D-59)', () => {
    const text = answer(table, '¿El dibujo está a escala?');
    expect(text).toMatch(/^Sí\. Lo que ves de frente está a escala\./);
    expect(text).not.toMatch(/ebanister|fondo/i);
  });

  it('takes the lead time from the piece', () => {
    expect(answer(table, '¿Cuánto tarda en estar listo?')).toMatch(
      /^De 4 a 6 semanas, desde que apruebas el diseño/,
    );
    expect(
      answer(
        { ...table, leadTimeWeeks: { min: 2, max: 2 } },
        '¿Cuánto tarda en estar listo?',
      ),
    ).toMatch(/^2 semanas,/);
  });

  it('names the delivery area of the workshop', () => {
    expect(answer(table, '¿Qué incluye el precio?')).toContain(
      SHOP.deliveryArea,
    );
  });

  it('offers custom sizes only when the piece takes them', () => {
    expect(answer(table, '¿Lo hacen a otra medida?')).toMatch(
      /^Sí\. .*escribes el largo \(entre 110 y 250 cm\), el ancho \(entre 80 y 110 cm\) y el alto \(entre 70 y 80 cm\)/,
    );
    expect(
      answer({ ...table, customSizes: false }, '¿Lo hacen a otra medida?'),
    ).toMatch(/^Este mueble se hace en los tamaños de esta página/);
  });

  it('names the measures as the quote does for each piece (D-56)', () => {
    const bed: FaqPiece = { ...table, category: 'alcobas', shape: 'bed' };
    const sideboard: FaqPiece = {
      ...table,
      category: 'comedores',
      shape: 'cabinet',
    };
    expect(answer(bed, '¿Lo hacen a otra medida?')).toMatch(
      /escribes el ancho \(.*\), el largo \(.*\) y el alto/,
    );
    expect(answer(sideboard, '¿Lo hacen a otra medida?')).toMatch(
      /escribes el ancho \(.*\), el fondo \(.*\) y el alto/,
    );
    expect(answer(table, '¿Lo hacen a otra medida?')).not.toContain('fondo');
  });

  it('explains the care of each protection of the piece, and only those', () => {
    const care = answer(table, '¿Cómo cuido la madera?');
    expect(care).toMatch(
      /^Límpiala según la protección\. Aceite: con un paño seco/,
    );
    expect(care).not.toContain(PROTECTION_CARE['laca-mate']);
    expect(
      answer(
        { ...table, protections: ['aceite', 'laca-mate'] },
        '¿Cómo cuido la madera?',
      ),
    ).toContain(`Laca mate: ${PROTECTION_CARE['laca-mate']}.`);
    // Dining tables add their own advice; pine is already treated.
    expect(care).toContain('individuales');
    expect(care).not.toContain('pino');
  });

  it('says pine is treated, and leaves out the dining advice elsewhere', () => {
    const bench: FaqPiece = {
      ...table,
      category: 'auxiliares',
      woods: ['pino-patula'],
    };
    const care = answer(bench, '¿Cómo cuido la madera?');
    expect(care).toContain('El pino ya viene inmunizado');
    expect(care).not.toContain('individuales');
  });

  it('has care advice for every protection', () => {
    for (const id of PROTECTION_IDS) expect(PROTECTION_CARE[id]).not.toBe('');
  });
});
