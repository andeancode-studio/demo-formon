/**
 * What the site keeps in sessionStorage, in the words of the privacy notice
 * (AGENCIA-TEXTOS.md §6.1.6). The notice is built from this list and an
 * e2e test checks that the browser keeps nothing else: a new key without
 * its sentence here fails that test.
 */
import { QUOTE_DRAFT_STORAGE_KEY } from '../domain/quote-form';
import { BANNER_CLOSED_KEY } from './banner-state';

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

const COUNT_WORDS = ['', 'un dato', 'dos datos', 'tres datos', 'cuatro datos'];

/**
 * "El sitio no usa cookies. Usa … (sessionStorage) para dos datos: A y B."
 * Built from SESSION_STORAGE_ITEMS so the notice always lists what the
 * site keeps, and nothing else.
 */
export function sessionStorageSentence(
  items: readonly { readonly text: string }[] = SESSION_STORAGE_ITEMS,
): string {
  const texts = items.map((item) => item.text);
  const count = COUNT_WORDS[texts.length];
  if (!count) {
    throw new Error('Write the sessionStorage sentence of the notice by hand.');
  }
  const list =
    texts.length === 1
      ? texts[0]
      : `${texts.slice(0, -1).join(', ')} y ${texts[texts.length - 1]}`;
  return `El sitio no usa cookies. Usa el almacenamiento de sesión de su navegador (sessionStorage) para ${count}: ${list}.`;
}
