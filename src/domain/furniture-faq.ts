/**
 * The questions at the end of a piece page, built from its data (lead time,
 * custom sizes, woods, finishes and category) instead of being written by
 * hand for each of the 16 pieces. The fixed answers come from CONTENIDO.md
 * §5, §7 (FAQ of A medida) and §4 (care of each finish).
 */

import {
  MAX_DIMENSION_CM,
  MIN_DIMENSION_CM,
  formatLeadTime,
  getFinish,
  type CategoryId,
  type FinishId,
  type LeadTime,
  type WoodId,
} from './catalog';
import { SHOP } from './shop';

export interface FaqEntry {
  readonly question: string;
  readonly answer: string;
}

export interface FaqPiece {
  readonly category: CategoryId;
  readonly leadTimeWeeks: LeadTime;
  readonly customSizes: boolean;
  readonly woods: readonly WoodId[];
  readonly finishes: readonly FinishId[];
}

/** How to look after each finish (CONTENIDO.md §4). */
export const FINISH_CARE: Readonly<Record<FinishId, string>> = {
  natural:
    'con un paño seco o apenas húmedo, y una capa nueva de aceite una vez al año',
  'laca-mate':
    'con un paño húmedo y jabón neutro; sin alcohol ni productos abrasivos',
  entintado: 'con un paño seco o apenas húmedo',
  patinado: 'con un paño seco; los productos abrasivos gastan la pátina',
};

/** What the category adds to the care answer, when there is something. */
const CATEGORY_CARE: Partial<Readonly<Record<CategoryId, string>>> = {
  comedores:
    'En la mesa, usa individuales bajo las ollas calientes y seca lo que se riegue.',
};

export function buildFurnitureFaq(piece: FaqPiece): FaqEntry[] {
  const lead = formatLeadTime(piece.leadTimeWeeks).toLowerCase();
  return [
    {
      question: '¿Cuánto tarda en estar listo?',
      answer: `${capitalize(lead)}, desde que apruebas el diseño y pagas el anticipo. Mientras tanto te mandamos fotos del avance.`,
    },
    {
      question: '¿Qué incluye el precio?',
      answer: `El mueble terminado, en la madera y el acabado que elijas, y la instalación. Llevamos a ${SHOP.deliveryArea}; el envío depende de la distancia y va en la cotización.`,
    },
    {
      question: '¿Lo hacen a otra medida?',
      answer: piece.customSizes
        ? `Sí. En el cotizador escribe el ancho, el fondo y el alto que necesitas (de ${MIN_DIMENSION_CM} a ${MAX_DIMENSION_CM} cm) y te enviamos el diseño y el precio en 1 a 2 días hábiles.`
        : 'Este mueble se hace en los tamaños de esta página. Si necesitas otra cosa, cuéntanos tu proyecto en A medida.',
    },
    {
      question: '¿Cómo cuido la madera?',
      answer: careAnswer(piece),
    },
    {
      question: '¿Cómo se paga?',
      answer: '50 % para empezar y 50 % al entregar.',
    },
    {
      question: '¿Tiene garantía?',
      answer: 'Un año en estructura y ensambles.',
    },
  ];
}

function careAnswer(piece: FaqPiece): string {
  const byFinish = piece.finishes.map(
    (id) => `${getFinish(id).name}: ${FINISH_CARE[id]}.`,
  );
  const sentences = [
    'Límpiala según el acabado.',
    ...byFinish,
    'En todos, evita el sol directo de todo el día y el agua encharcada.',
  ];
  if (piece.woods.includes('pino-patula')) {
    sentences.push('El pino ya viene inmunizado contra insectos y humedad.');
  }
  const extra = CATEGORY_CARE[piece.category];
  if (extra) sentences.push(extra);
  return sentences.join(' ');
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
