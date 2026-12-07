/** Main sections of the site (DISENO.md §7: always visible, no hamburger). */
export const NAV_ITEMS = [
  { id: 'catalogo', label: 'Catálogo', href: '/catalogo' },
  { id: 'a-medida', label: 'A medida', href: '/a-medida' },
  { id: 'taller', label: 'El taller', href: '/taller' },
] as const;

export type NavId = (typeof NAV_ITEMS)[number]['id'];

export const QUOTE_HREF = '/cotizar';
