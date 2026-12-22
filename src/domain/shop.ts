/**
 * The fictitious workshop (CONTENIDO.md §8): the data shown in the footer,
 * the privacy page and the structured data. One place, so they never differ.
 */

export interface OpeningHours {
  /** Visible text, e.g. "Lunes a viernes, 8:00 a. m. a 5:30 p. m.". */
  readonly label: string;
  /** schema.org days, e.g. ["Monday", …]. */
  readonly days: readonly string[];
  readonly opens: string;
  readonly closes: string;
}

/** Keeps "8:00 a. m." on one line (no-break spaces, U+00A0). */
export function keepTimeTogether(text: string): string {
  return text.replace(/ ([ap])\. m\./g, ' $1. m.');
}

export const SHOP = {
  name: 'Formón',
  fullName: 'Formón · Taller de muebles',
  tagline: 'Taller de muebles en madera maciza',
  foundedYear: 1988,
  town: 'El Retiro',
  region: 'Antioquia',
  /** D-20: no exact address, so it cannot be a real house or business. */
  addressNote: 'dirección de ejemplo',
  /** The pin of the map: the main park of El Retiro (D-20, D-65). */
  mapPin: { lat: 6.05735, lon: -75.50265 },
  /** How to get there from Medellín (CONTENIDO.md §8, El taller). */
  directions:
    'Desde Medellín, por la vía Las Palmas, en cerca de una hora en carro.',
  deliveryArea: 'Medellín, el Valle de Aburrá y el Oriente antioqueño',
  /** "Envíos" on El taller, as one sentence (CONTENIDO.md §8, D-82). */
  deliveryText:
    'Llevamos e instalamos en Medellín, el Valle de Aburrá, El Retiro, La Ceja, Rionegro, Llanogrande y el resto del Oriente antioqueño. El envío depende de la distancia y va en la cotización.',
  deliveryTowns: [
    'Medellín',
    'Valle de Aburrá',
    'El Retiro',
    'La Ceja',
    'Rionegro',
    'Llanogrande',
    'Oriente antioqueño',
  ],
  hours: [
    {
      label: 'Lunes a viernes, 8:00 a. m. a 5:30 p. m.',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '08:00',
      closes: '17:30',
    },
    {
      label: 'Sábados, 8:00 a. m. a 1:00 p. m.',
      days: ['Saturday'],
      opens: '08:00',
      closes: '13:00',
    },
  ] satisfies readonly OpeningHours[],
  /** RNF-08 and D-33: always visible, in the footer (CONTENIDO.md §8). */
  fictionNotice:
    'Formón es un taller ficticio: una demo de AndeanCode. Las imágenes de los muebles, los trabajos y las maderas son ilustrativas, generadas con IA.',
} as const;
