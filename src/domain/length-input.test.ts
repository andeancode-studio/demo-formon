import { describe, expect, it } from 'vitest';
import {
  formatAreaWithMeters,
  formatMeters,
  lengthErrorMessage,
  lengthNotice,
  parseLengthCm,
  type LengthError,
} from './length-input';

const ok = (cm: number, unit: 'm' | 'cm') => ({ kind: 'ok', cm, unit });
const fails = (reason: LengthError) => ({ kind: 'error', reason });

describe('parseLengthCm (D-56)', () => {
  it('reads meters with a comma or a point, with or without "m"', () => {
    for (const raw of [
      '2,5',
      '2.5',
      '2,5 m',
      '2,5m',
      ' 2,50 mts ',
      '2,5 Metros',
    ]) {
      expect(parseLengthCm(raw), raw).toEqual(ok(250, 'm'));
    }
    expect(parseLengthCm('2,05')).toEqual(ok(205, 'm'));
    expect(parseLengthCm('2,55')).toEqual(ok(255, 'm'));
    expect(parseLengthCm('0,5')).toEqual(ok(50, 'm'));
  });

  it('reads a bare number up to 10 as meters', () => {
    expect(parseLengthCm('3')).toEqual(ok(300, 'm'));
    expect(parseLengthCm('4')).toEqual(ok(400, 'm'));
    expect(parseLengthCm('10')).toEqual(ok(1000, 'm'));
  });

  it('reads more than 10 as whole centimeters, with or without "cm"', () => {
    expect(parseLengthCm('11')).toEqual(ok(11, 'cm'));
    expect(parseLengthCm('250')).toEqual(ok(250, 'cm'));
    expect(parseLengthCm('250 cm')).toEqual(ok(250, 'cm'));
    expect(parseLengthCm('250CM.')).toEqual(ok(250, 'cm'));
    expect(parseLengthCm('250 centímetros')).toEqual(ok(250, 'cm'));
    expect(parseLengthCm('250,0 cm')).toEqual(ok(250, 'cm'));
  });

  it('trusts the unit over the size of the number', () => {
    expect(parseLengthCm('5 cm')).toEqual(ok(5, 'cm'));
    expect(parseLengthCm('12 m')).toEqual(ok(1200, 'm'));
    expect(parseLengthCm('10,5 m')).toEqual(ok(1050, 'm'));
  });

  it('leaves an empty field empty', () => {
    expect(parseLengthCm('')).toEqual({ kind: 'empty' });
    expect(parseLengthCm('   ')).toEqual({ kind: 'empty' });
  });

  it('says why it cannot read a measure', () => {
    expect(parseLengthCm('10,5')).toEqual(fails('decimal-cm'));
    expect(parseLengthCm('250,5 cm')).toEqual(fails('decimal-cm'));
    expect(parseLengthCm('2,555')).toEqual(fails('too-many-decimals'));
    expect(parseLengthCm('1.000')).toEqual(fails('too-many-decimals'));
    expect(parseLengthCm('abc')).toEqual(fails('not-a-number'));
    expect(parseLengthCm('2 m 50')).toEqual(fails('not-a-number'));
    expect(parseLengthCm('3 pies')).toEqual(fails('not-a-number'));
    expect(parseLengthCm('-3')).toEqual(fails('negative'));
    expect(parseLengthCm('0')).toEqual(fails('zero'));
    expect(parseLengthCm('0,0')).toEqual(fails('zero'));
    expect(parseLengthCm('0 cm')).toEqual(fails('zero'));
  });
});

describe('lengthErrorMessage', () => {
  it('says what to do, with the name of the measure', () => {
    expect(lengthErrorMessage('not-a-number', 'el largo')).toBe(
      'Escribe el largo con números: en metros (2,5) o en centímetros (250).',
    );
    expect(lengthErrorMessage('negative', 'el ancho')).toBe(
      'Escribe el ancho sin el signo menos.',
    );
    expect(lengthErrorMessage('zero', 'el espacio al frente')).toBe(
      'El espacio al frente no puede ser 0: escríbelo en metros (2,5) o en centímetros (250).',
    );
    expect(lengthErrorMessage('decimal-cm', 'el alto')).toBe(
      'Los centímetros van sin decimales. Si son metros, agrega «m» (10,5 m).',
    );
    expect(lengthErrorMessage('too-many-decimals', 'el fondo')).toBe(
      'Escribe el fondo en centímetros sin puntos (1000) o en metros con hasta dos decimales (2,55).',
    );
  });
});

describe('formatMeters', () => {
  it('writes meters with a decimal comma and no trailing zeros', () => {
    expect(formatMeters(250)).toBe('2,5');
    expect(formatMeters(255)).toBe('2,55');
    expect(formatMeters(205)).toBe('2,05');
    expect(formatMeters(300)).toBe('3');
    expect(formatMeters(1000)).toBe('10');
    expect(formatMeters(45)).toBe('0,45');
  });
});

describe('lengthNotice', () => {
  it('says how meters were read, and nothing for centimeters', () => {
    expect(lengthNotice(parseLengthCm('2.5'))).toBe(
      'Entendimos 2,5 m = 250 cm',
    );
    expect(lengthNotice(parseLengthCm('3'))).toBe('Entendimos 3 m = 300 cm');
    expect(lengthNotice(parseLengthCm('250'))).toBeNull();
    expect(lengthNotice(parseLengthCm(''))).toBeNull();
    expect(lengthNotice(parseLengthCm('abc'))).toBeNull();
  });
});

describe('formatAreaWithMeters', () => {
  it('adds the meters after the centimeters', () => {
    expect(formatAreaWithMeters(360, 270)).toBe('360 × 270 cm (3,6 × 2,7 m)');
  });
});
