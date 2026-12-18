import { describe, expect, it } from 'vitest';
import { SHOP, keepTimeTogether } from './shop';

describe('keepTimeTogether', () => {
  it('joins "a. m." and "p. m." to the hour with no-break spaces', () => {
    expect(keepTimeTogether('8:00 a. m. a 5:30 p. m.')).toBe(
      '8:00 a. m. a 5:30 p. m.',
    );
  });

  it('leaves other text alone', () => {
    expect(keepTimeTogether('Lunes a viernes')).toBe('Lunes a viernes');
  });
});

describe('SHOP', () => {
  it('puts the pin in El Retiro (D-20, D-65)', () => {
    expect(SHOP.mapPin.lat).toBeCloseTo(6.057, 2);
    expect(SHOP.mapPin.lon).toBeCloseTo(-75.503, 2);
  });
});
