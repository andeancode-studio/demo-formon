import { describe, expect, it } from 'vitest';
import { accessText, asksFloor, getAccess, isAccessId } from './access';

describe('access (D-78)', () => {
  it('knows its options', () => {
    expect(isAccessId('ascensor')).toBe(true);
    expect(isAccessId('balcón')).toBe(false);
    expect(() => getAccess('x' as never)).toThrow(RangeError);
  });

  it('asks the floor only with a lift or stairs', () => {
    expect(asksFloor('calle')).toBe(false);
    expect(asksFloor('ascensor')).toBe(true);
    expect(asksFloor('escaleras')).toBe(true);
    expect(asksFloor('')).toBe(false);
  });

  it('says it in the customer words', () => {
    expect(accessText({ kind: 'calle', floor: null })).toBe(
      'a nivel de la calle',
    );
    expect(accessText({ kind: 'ascensor', floor: 5 })).toBe(
      'piso 5, con ascensor',
    );
    expect(accessText({ kind: 'escaleras', floor: 3 })).toBe(
      'piso 3, solo por escaleras',
    );
    expect(accessText({ kind: 'ascensor', floor: null })).toBe('con ascensor');
  });
});
