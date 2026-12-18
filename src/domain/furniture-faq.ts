/**
 * The questions at the end of a piece page, built from its data (lead time,
 * custom sizes, woods, finishes and category) instead of being written by
 * hand for each of the 16 pieces. The fixed answers come from CONTENIDO.md
 * §5, §7 (FAQ of A medida) and §4 (care of each protection, D-51).
 */

import {
  formatLeadTime,
  getProtection,
  type CategoryId,
  type ProtectionId,
  type LeadTime,
  type Size,
  type WoodId,
} from './catalog';
import { customSizeRange, formatRange } from './custom-size';
import type { ShapeId } from './furniture-shape';
import { measureNames } from './measure-names';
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
  readonly protections: readonly ProtectionId[];
  readonly shape: ShapeId;
  readonly sizes: readonly Size[];
}

/**
 * How to look after each protection (CONTENIDO.md §4): the care depends on
 * the coat on top, not on the tone under it (D-51).
 */
export const PROTECTION_CARE: Readonly<Record<ProtectionId, string>> = {
  aceite:
    'con un paño seco o apenas húmedo, y una capa nueva de aceite una vez al año',
  'laca-mate':
    'con un paño húmedo y jabón neutro; sin alcohol ni productos abrasivos',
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
        ? customSizeAnswer(piece)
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
    // What the sheet used to say under the drawing (D-59), in the
    // customer's words.
    {
      question: '¿El dibujo está a escala?',
      answer:
        'Sí. Lo que ves de frente está a escala. Lo que va hacia atrás se dibuja más corto para que veas el mueble completo; las medidas escritas son las reales. La línea punteada muestra todo el espacio que ocupa.',
    },
  ];
}

/**
 * The range of "Otra medida" (D-49), so nobody asks for a 4 m sofa, with the
 * names of the measures of this piece, as in the quote (D-56): the length
 * of a table, the width of a bed, the depth of what goes against a wall.
 */
function customSizeAnswer(piece: FaqPiece): string {
  const range = customSizeRange(piece);
  const names = measureNames(piece);
  return `Sí. En el cotizador eliges "Otra medida" y escribes ${names.widthCm.name} (${formatRange(range.widthCm)}), ${names.depthCm.name} (${formatRange(range.depthCm)}) y ${names.heightCm.name} (${formatRange(range.heightCm)}). Te enviamos el diseño y el precio en 1 a 2 días hábiles. Si necesitas algo más grande o distinto, cuéntanos tu proyecto a medida.`;
}

function careAnswer(piece: FaqPiece): string {
  const byProtection = piece.protections.map(
    (id) => `${getProtection(id).name}: ${PROTECTION_CARE[id]}.`,
  );
  const sentences = [
    'Límpiala según la protección.',
    ...byProtection,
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
