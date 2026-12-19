import { describe, expect, it } from 'vitest';
import { SESSION_STORAGE_KEYS, sessionStorageSentence } from './privacy';

describe('sessionStorageSentence (AGENCIA-TEXTOS.md §6.1.6)', () => {
  it('lists the two items the site keeps', () => {
    expect(sessionStorageSentence()).toBe(
      'El sitio no usa cookies. Usa el almacenamiento de sesión de su navegador (sessionStorage) para dos datos: si usted cerró el aviso de demostración y el borrador del cotizador, para que no pierda lo escrito si recarga la página.',
    );
  });

  it('counts and joins any number of items', () => {
    expect(sessionStorageSentence([{ text: 'A' }])).toMatch(
      /para un dato: A\.$/,
    );
    expect(
      sessionStorageSentence([{ text: 'A' }, { text: 'B' }, { text: 'C' }]),
    ).toMatch(/para tres datos: A, B y C\.$/);
  });

  it('refuses a list it cannot count in words', () => {
    expect(() => sessionStorageSentence([])).toThrow();
  });

  it('has one key per item', () => {
    expect(SESSION_STORAGE_KEYS).toEqual([
      'agency.bannerClosed',
      'formon:cotizacion',
    ]);
  });
});
