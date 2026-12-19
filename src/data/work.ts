/**
 * The work shown in the galleries of Inicio, El taller and A medida (D-70,
 * CONTENIDO.md §11): images generated with AI, always "De ejemplo", with
 * the wood of each one and, when known, where it is.
 */

import type { ImageMetadata } from 'astro';
import closet from '../assets/trabajos/a-medida-closet.jpeg';
import kitchen from '../assets/trabajos/a-medida-cocina.jpeg';
import door from '../assets/trabajos/a-medida-puerta.jpeg';
import sideboard from '../assets/trabajos/trabajo-1.jpeg';
import stairs from '../assets/trabajos/trabajo-2.jpeg';
import bed from '../assets/trabajos/trabajo-3.jpeg';
import type { WoodId } from '../domain/catalog';

export interface WorkImage {
  readonly src: ImageMetadata;
  readonly alt: string;
  /** What it is: "Cocina abierta con isla". */
  readonly caption: string;
  readonly wood: WoodId;
  /** Where it is, if known: "Casa campestre". */
  readonly place?: string;
  /** Where the crop keeps the subject, e.g. "30% 50%". */
  readonly position?: string;
}

export const WORK = {
  kitchen: {
    src: kitchen,
    alt: 'Cocina con isla y muebles de madera de puertas lisas hasta el techo, abierta a un jardín por ventanales.',
    caption: 'Cocina abierta con isla',
    wood: 'flor-morado',
    place: 'Casa campestre',
  },
  closet: {
    src: closet,
    alt: 'Vestier de madera oscura con puertas de listones verticales, repisas con ropa doblada, cajones y un perchero.',
    caption: 'Vestier con puertas de listones',
    wood: 'nogal-cafetero',
  },
  door: {
    src: door,
    alt: 'Puerta principal alta de madera con un tirador vertical negro, en una casa de concreto rodeada de plantas y con montañas al fondo.',
    caption: 'Puerta principal pivotante',
    wood: 'cedro',
    place: 'Casa contemporánea',
    position: '30% 50%',
  },
  sideboard: {
    src: sideboard,
    alt: 'Aparador largo de madera con puertas corredizas, una de ellas de listones, sobre patas finas, en un comedor con ventanales a un jardín.',
    caption: 'Aparador moderno',
    wood: 'nogal-cafetero',
  },
  stairs: {
    src: stairs,
    alt: 'Escalera de peldaños gruesos de madera que salen del muro, con baranda negra, en un hall de doble altura con un ventanal a las montañas.',
    caption: 'Escalera flotante',
    wood: 'flor-morado',
  },
  bed: {
    src: bed,
    alt: 'Cama baja de madera con un cabecero ancho de esterilla y nocheros flotantes, en una alcoba con vista a la ciudad y a las montañas.',
    caption: 'Cama de plataforma con cabecero de esterilla',
    wood: 'cedro',
    place: 'Apartamento en Medellín',
  },
} as const satisfies Record<string, WorkImage>;
