/**
 * Main sections of the site (DISENO.md §7): in the header, also in a row on
 * the phone (D-73), and in the menu with what each one has (D-74). Inicio
 * first, so there is always a way home besides the logo.
 */
export const NAV_ITEMS = [
  { id: 'inicio', label: 'Inicio', href: '/' },
  { id: 'catalogo', label: 'Catálogo', href: '/catalogo' },
  { id: 'a-medida', label: 'A medida', href: '/a-medida' },
  { id: 'taller', label: 'El taller', href: '/taller' },
] as const;

export type NavId = (typeof NAV_ITEMS)[number]['id'];

/** A page the header can mark as current: a section, or the quote form. */
export type CurrentPage = NavId | 'cotizar';

export const QUOTE_HREF = '/cotizar';
