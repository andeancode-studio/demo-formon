/** Main sections of the site (DISENO.md §7; on the phone, in the menu, D-69). */
export const NAV_ITEMS = [
  { id: 'catalogo', label: 'Catálogo', href: '/catalogo' },
  { id: 'a-medida', label: 'A medida', href: '/a-medida' },
  { id: 'taller', label: 'El taller', href: '/taller' },
] as const;

export type NavId = (typeof NAV_ITEMS)[number]['id'];

/** A page the header can mark as current: a section, or the quote form. */
export type CurrentPage = NavId | 'cotizar';

export const QUOTE_HREF = '/cotizar';
