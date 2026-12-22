/**
 * The credits and licenses shown on /creditos (D-91): a summary of
 * CREDITOS.md for the visitor. CREDITOS.md stays the full record, file by
 * file; a new photo, font, icon or library goes there and here.
 */

export interface Link {
  readonly label: string;
  readonly href: string;
}

/** A photo taken by someone else, with its author and license. */
export interface PhotoCredit {
  readonly what: string;
  readonly author: string;
  readonly source: Link;
  readonly license: Link;
}

/** Something used under a license: data, a font, an icon. */
export interface ResourceCredit {
  readonly what: string;
  readonly author: string;
  readonly license: Link;
}

/** Code that reaches the browser: its notice must go with it (MIT). */
export interface CodeCredit {
  readonly name: string;
  readonly use: string;
  readonly copyright: string;
  readonly href: string;
}

const PEXELS_LICENSE = {
  label: 'Licencia de Pexels',
  href: 'https://www.pexels.com/license/',
};
const UNSPLASH_LICENSE = {
  label: 'Licencia de Unsplash',
  href: 'https://unsplash.com/license',
};

export const PHOTO_CREDITS: readonly PhotoCredit[] = [
  {
    what: 'Manos trabajando la madera (El taller, foto principal)',
    author: 'Daniel Reche',
    source: {
      label: 'Pexels',
      href: 'https://www.pexels.com/es-es/foto/manos-aficion-hobby-ocio-7109995/',
    },
    license: PEXELS_LICENSE,
  },
  {
    what: 'Persona marcando madera con un lápiz (El taller, historia)',
    author: 'Minh Đức',
    source: {
      label: 'Unsplash',
      href: 'https://unsplash.com/es/fotos/persona-marcando-madera-con-un-lapiz-IAR-l-Cq4Is',
    },
    license: UNSPLASH_LICENSE,
  },
  {
    what: 'Pila de tablones de madera (El taller, madera legal; Inicio)',
    author: 'Árpád Czapp',
    source: {
      label: 'Unsplash',
      href: 'https://unsplash.com/es/fotos/una-pila-de-tablones-de-madera-sentados-encima-de-una-mesa-47PzUnZ0_i8',
    },
    license: UNSPLASH_LICENSE,
  },
];

export const AI_IMAGES_NOTE =
  'Las imágenes de los muebles, los trabajos a medida, las vetas de las maderas y la portada fueron generadas con IA (Gemini, de Google), cuyos términos permiten usarlas con fines comerciales. Son ilustrativas: Formón es un taller ficticio y no muestran muebles reales.';

export const RESOURCE_CREDITS = {
  map: {
    what: 'Datos del mapa de El Retiro (El taller e Inicio)',
    author: '© colaboradores de OpenStreetMap',
    license: {
      label: 'Open Database License (ODbL) 1.0',
      href: 'https://www.openstreetmap.org/copyright',
    },
  },
  font: {
    what: 'Tipografía Archivo',
    author: 'Omnibus-Type',
    license: {
      label: 'SIL Open Font License 1.1',
      href: 'https://openfontlicense.org/',
    },
  },
  icon: {
    what: 'Ícono de WhatsApp (la marca es de WhatsApp LLC)',
    author: 'Simple Icons',
    license: {
      label: 'CC0 1.0',
      href: 'https://creativecommons.org/publicdomain/zero/1.0/deed.es',
    },
  },
} as const satisfies Record<string, ResourceCredit>;

export const CODE_CREDITS: readonly CodeCredit[] = [
  {
    name: 'PhotoSwipe',
    use: 'el visor de las fotos ampliadas',
    copyright: 'Copyright (c) 2014-2022 Dmitry Semenov, https://dimsemenov.com',
    href: 'https://photoswipe.com',
  },
  {
    name: 'Preact',
    use: 'las partes interactivas, como el cotizador',
    copyright: 'Copyright (c) 2015-present Jason Miller',
    href: 'https://preactjs.com',
  },
  {
    name: 'Astro',
    use: 'el script que activa las partes interactivas',
    copyright: 'Copyright (c) 2021 Fred K. Schott',
    href: 'https://astro.build',
  },
];

/** The MIT License, as it comes with the three libraries (in English). */
export const MIT_LICENSE = [
  'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
  'The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.',
  'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
] as const;
