/**
 * What the site keeps in sessionStorage, in the words of the privacy notice
 * (AGENCIA-TEXTOS.md §6.1.6). The notice is built from this list and an
 * e2e test checks that the browser keeps nothing else: a new key without
 * its sentence here fails that test.
 */
import { QUOTE_DRAFT_STORAGE_KEY } from '../domain/quote-form';

/** Set when the visitor closes the demo banner (D-77). */
export const BANNER_CLOSED_KEY = 'agency.bannerClosed';

export const SESSION_STORAGE_ITEMS = [
  {
    key: BANNER_CLOSED_KEY,
    text: 'si usted cerró el aviso de demostración',
  },
  {
    key: QUOTE_DRAFT_STORAGE_KEY,
    text: 'el borrador del cotizador, para que no pierda lo escrito si recarga la página',
  },
] as const;

export const SESSION_STORAGE_KEYS: readonly string[] =
  SESSION_STORAGE_ITEMS.map((item) => item.key);
