/**
 * The custom project ("proyecto a medida", D-67, CONTENIDO.md §11): what the
 * guided assistant of the quote form asks, in the customer's words. A
 * kitchen, a closet, a door or another piece; where it goes and how to
 * measure it; the style and a design to point at; and for when.
 *
 * Pure: the quote validates with it and the form draws from it.
 */

import {
  MAX_DIMENSION_CM,
  MIN_DIMENSION_CM,
  type Wood,
  type WoodId,
} from './catalog';
import { measureNames } from './measure-names';
import { SPACE_MAX_CM, SPACE_MIN_CM } from './space-fit';

// ── What the customer wants to make ─────────────────────────────────────────

export const PROJECT_KINDS = ['cocina', 'closet', 'puerta', 'otro'] as const;
export type ProjectKind = (typeof PROJECT_KINDS)[number];

export interface ProjectInfo {
  readonly id: ProjectKind;
  /** The option: "Una cocina". */
  readonly name: string;
  readonly description: string;
  /** In the first line of the message: "una cocina"; `null` = the description. */
  readonly inMessage: string | null;
}

const PROJECT_INFO: Readonly<Record<ProjectKind, Omit<ProjectInfo, 'id'>>> = {
  cocina: {
    name: 'Una cocina',
    description: 'Muebles de cocina, alacenas o isla',
    inMessage: 'una cocina',
  },
  closet: {
    name: 'Un clóset',
    description: 'Clóset o vestier',
    inMessage: 'un clóset',
  },
  puerta: {
    name: 'Una puerta',
    description: 'Principal, de alcoba o de baño',
    inMessage: 'una puerta',
  },
  otro: {
    name: 'Otro mueble',
    description: 'Algo que no está en el catálogo',
    inMessage: null,
  },
};

export const PROJECTS: readonly ProjectInfo[] = PROJECT_KINDS.map((id) => ({
  id,
  ...PROJECT_INFO[id],
}));

export const isProjectKind = (value: string): value is ProjectKind =>
  (PROJECT_KINDS as readonly string[]).includes(value);

export function getProject(id: ProjectKind): ProjectInfo {
  return { id, ...PROJECT_INFO[id] };
}

/** The projects that open the assistant at "Dónde va" from a link. */
export function opensAtPlace(kind: ProjectKind): boolean {
  return kind !== 'otro';
}

// ── Choices of one step: an id, a name and a short description ─────────────

export interface ProjectOption<T extends string = string> {
  readonly id: T;
  readonly name: string;
  readonly description: string;
}

function options<T extends string>(
  list: readonly (readonly [T, string, string])[],
): readonly ProjectOption<T>[] {
  return list.map(([id, name, description]) => ({ id, name, description }));
}

function isOption<T extends string>(
  list: readonly ProjectOption<T>[],
  value: string,
): value is T {
  return list.some((option) => option.id === value);
}

// ── Where it goes ────────────────────────────────────────────────────────────

export const KITCHEN_LAYOUTS = options([
  ['recta', 'En una pared', 'Todo el mueble en una sola pared'],
  ['l', 'En L', 'En dos paredes que forman una esquina'],
  ['u', 'En U', 'En tres paredes'],
] as const);
export type KitchenLayout = (typeof KITCHEN_LAYOUTS)[number]['id'];

/** How many walls each layout uses; without a layout, one. */
const WALLS: Readonly<Record<KitchenLayout, 1 | 2 | 3>> = {
  recta: 1,
  l: 2,
  u: 3,
};

/** In the message: "Forma: en L". */
export const KITCHEN_LAYOUT_TEXT: Readonly<Record<KitchenLayout, string>> = {
  recta: 'en una pared',
  l: 'en L',
  u: 'en U',
};

export const isKitchenLayout = (value: string): value is KitchenLayout =>
  isOption(KITCHEN_LAYOUTS, value);

export function wallCount(layout: KitchenLayout | ''): 1 | 2 | 3 {
  return layout === '' ? 1 : WALLS[layout];
}

export const DOOR_PLACES = options([
  ['calle', 'Da a la calle', 'Le dan el sol o la lluvia'],
  ['adentro', 'Adentro de la casa', 'De alcoba, de baño o de estudio'],
] as const);
export type DoorPlace = (typeof DOOR_PLACES)[number]['id'];

/** In the message: "Va: da a la calle". */
export const DOOR_PLACE_TEXT: Readonly<Record<DoorPlace, string>> = {
  calle: 'da a la calle',
  adentro: 'adentro de la casa',
};

export const isDoorPlace = (value: string): value is DoorPlace =>
  isOption(DOOR_PLACES, value);

// ── The measures of each project ─────────────────────────────────────────────

/** The fields of the draft the measures of a project use. */
export const PROJECT_MEASURE_FIELDS = [
  'widthCm',
  'wallBCm',
  'wallCCm',
  'depthCm',
  'heightCm',
] as const;
export type ProjectMeasureField = (typeof PROJECT_MEASURE_FIELDS)[number];

export interface ProjectMeasure {
  readonly field: ProjectMeasureField;
  /** The label of the field: "Pared 1". */
  readonly label: string;
  /** Under the label: "Del piso al techo". */
  readonly help?: string;
  /** In a sentence, masculine (D-56): "el largo de la pared 1". */
  readonly name: string;
  /** In the message: "pared 1". */
  readonly short: string;
  readonly min: number;
  readonly max: number;
}

const WALL_RANGE = { min: SPACE_MIN_CM, max: SPACE_MAX_CM } as const;
const CEILING_RANGE = { min: 180, max: 400 } as const;

const CEILING: ProjectMeasure = {
  field: 'heightCm',
  label: 'Alto hasta el techo',
  help: 'Del piso al techo',
  name: 'el alto hasta el techo',
  short: 'alto hasta el techo',
  ...CEILING_RANGE,
};

const KITCHEN_WALLS: readonly ProjectMeasureField[] = [
  'widthCm',
  'wallBCm',
  'wallCCm',
];

function kitchenWall(index: number): ProjectMeasure {
  const number = index + 1;
  return {
    field: KITCHEN_WALLS[index] ?? 'widthCm',
    label: `Pared ${number}`,
    help: 'De esquina a esquina, donde van los muebles',
    name: `el largo de la pared ${number}`,
    short: `pared ${number}`,
    ...WALL_RANGE,
  };
}

/**
 * The measures a project asks for, in order (CONTENIDO.md §11). All of them
 * are optional: someone who does not have them sends photos instead.
 */
export function projectMeasures(
  kind: ProjectKind,
  layout: KitchenLayout | '' = '',
): readonly ProjectMeasure[] {
  switch (kind) {
    case 'cocina':
      return [
        ...Array.from({ length: wallCount(layout) }, (_, index) =>
          kitchenWall(index),
        ),
        CEILING,
      ];
    case 'closet':
      return [
        {
          field: 'widthCm',
          label: 'Largo de la pared',
          help: 'De lado a lado, donde va el clóset',
          name: 'el largo de la pared',
          short: 'pared',
          ...WALL_RANGE,
        },
        CEILING,
      ];
    case 'puerta':
      return [
        {
          field: 'widthCm',
          label: 'Ancho del hueco',
          help: 'De lado a lado, por dentro del muro',
          name: 'el ancho del hueco',
          short: 'ancho',
          min: 50,
          max: 300,
        },
        {
          field: 'heightCm',
          label: 'Alto del hueco',
          help: 'Del piso hasta arriba',
          name: 'el alto del hueco',
          short: 'alto',
          min: 150,
          max: 400,
        },
      ];
    case 'otro': {
      const names = measureNames();
      return (['widthCm', 'depthCm', 'heightCm'] as const).map((field) => ({
        field,
        label: names[field].label,
        ...(names[field].help && { help: capitalize(names[field].help) }),
        name: names[field].name,
        short: names[field].short,
        min: MIN_DIMENSION_CM,
        max: MAX_DIMENSION_CM,
      }));
    }
  }
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Only the door asks how many: a kitchen or a closet is one project. */
export function asksQuantity(kind: ProjectKind): boolean {
  return kind === 'puerta';
}

// ── How the customer imagines it ─────────────────────────────────────────────

export const PROJECT_STYLES = options([
  ['moderno', 'Moderno', 'Líneas rectas y lisas, sin adornos'],
  ['campestre', 'Campestre', 'Madera a la vista y cálida, como de finca'],
  ['clasico', 'Clásico', 'Con tableros y molduras, de los de siempre'],
] as const);
export type ProjectStyle = (typeof PROJECT_STYLES)[number]['id'];

export const isProjectStyle = (value: string): value is ProjectStyle =>
  isOption(PROJECT_STYLES, value);

export type DesignSketch =
  | 'flat-doors'
  | 'framed-doors'
  | 'open-shelves'
  | 'swing-doors'
  | 'sliding-doors'
  | 'slatted-doors'
  | 'open-closet'
  | 'flat-door'
  | 'panel-door'
  | 'glass-door'
  | 'slatted-door';

export interface ProjectDesign extends ProjectOption {
  /** Which drawing the form shows for it. */
  readonly sketch: DesignSketch;
  /** In the message, lowercase: "Diseño: puertas lisas". */
  readonly inMessage: string;
}

export interface DesignQuestion {
  readonly question: string;
  readonly designs: readonly ProjectDesign[];
}

const design = (
  id: string,
  name: string,
  description: string,
  sketch: DesignSketch,
): ProjectDesign => ({
  id,
  name,
  description,
  sketch,
  inMessage: name.charAt(0).toLowerCase() + name.slice(1),
});

const DESIGNS: Readonly<Record<ProjectKind, DesignQuestion | null>> = {
  cocina: {
    question: '¿Cómo te gustan las puertas?',
    designs: [
      design(
        'lisas',
        'Puertas lisas',
        'Sin marcos; fáciles de limpiar',
        'flat-doors',
      ),
      design(
        'marco',
        'Puertas con marco',
        'Un marco alrededor de cada puerta',
        'framed-doors',
      ),
      design(
        'repisas',
        'Repisas abiertas arriba',
        'Repisas a la vista en vez de alacenas',
        'open-shelves',
      ),
    ],
  },
  closet: {
    question: '¿Cómo te gustan las puertas?',
    designs: [
      design(
        'batientes',
        'Puertas que abren',
        'Dejan ver todo el clóset de una vez',
        'swing-doors',
      ),
      design(
        'corredizas',
        'Puertas corredizas',
        'No necesitan espacio al frente para abrir',
        'sliding-doors',
      ),
      design(
        'listones',
        'Puertas de listones',
        'Dejan pasar el aire',
        'slatted-doors',
      ),
      design(
        'abierto',
        'Abierto, sin puertas',
        'Tipo vestier: todo a la vista',
        'open-closet',
      ),
    ],
  },
  puerta: {
    question: '¿Cómo te gusta la puerta?',
    designs: [
      design('lisa', 'Lisa', 'Sencilla y moderna', 'flat-door'),
      design(
        'tableros',
        'Con tableros',
        'Con relieves, de las de siempre',
        'panel-door',
      ),
      design('vidrio', 'Con vidrio', 'Deja pasar la luz', 'glass-door'),
      design(
        'listones',
        'De listones',
        'Tablas verticales, estilo campestre',
        'slatted-door',
      ),
    ],
  },
  otro: null,
};

/** The design question of a project; "Otro mueble" has none. */
export function designQuestion(kind: ProjectKind): DesignQuestion | null {
  return DESIGNS[kind];
}

export function findDesign(
  kind: ProjectKind,
  id: string,
): ProjectDesign | undefined {
  return DESIGNS[kind]?.designs.find((item) => item.id === id);
}

// ── For when ─────────────────────────────────────────────────────────────────

export const PROJECT_TIMES = options([
  ['pronto', 'Lo antes posible', ''],
  ['1-2-meses', 'En uno o dos meses', ''],
  ['3-meses', 'En tres meses o más', ''],
] as const);
export type ProjectTime = (typeof PROJECT_TIMES)[number]['id'];

export const isProjectTime = (value: string): value is ProjectTime =>
  isOption(PROJECT_TIMES, value);

/** "Un proyecto a medida tarda de 2 a 8 semanas" (CONTENIDO.md §5). */
export const PROJECT_LEAD_TIME_WEEKS = { min: 2, max: 8 } as const;

export function getOption<T extends string>(
  list: readonly ProjectOption<T>[],
  id: T,
): ProjectOption<T> {
  const found = list.find((option) => option.id === id);
  if (!found) throw new RangeError(`Unknown option: ${id}`);
  return found;
}

// ── The questions of the A medida page ──────────────────────────────────────

/** CONTENIDO.md §7 and §11: the measures first, they worry people most. */
export const CUSTOM_PROJECT_FAQ: readonly {
  readonly question: string;
  readonly answer: string;
}[] = [
  {
    question: '¿Necesito tener las medidas?',
    answer:
      'No. Mándanos fotos del espacio por WhatsApp y te ayudamos a tomarlas.',
  },
  {
    question: '¿Cuánto tarda mi mueble?',
    answer:
      'Entre 2 y 6 semanas según el mueble; lo a medida depende del proyecto.',
  },
  {
    question: '¿Cómo se paga?',
    answer: '50 % para empezar y 50 % al entregar.',
  },
  {
    question: '¿Hacen envíos?',
    answer:
      'Sí, a Medellín, el Valle de Aburrá y el Oriente antioqueño. El costo depende de la distancia.',
  },
  {
    question: '¿Tienen garantía?',
    answer: 'Un año en estructura y ensambles.',
  },
  {
    question: '¿Puedo ver los muebles antes?',
    answer: 'Claro: visítanos en el taller en El Retiro.',
  },
];

// ── The guide to the woods of the A medida page ─────────────────────────────

/** "Buena para…" (CONTENIDO.md §11). */
export const WOOD_USES: Readonly<Record<WoodId, string>> = {
  'pino-patula': 'Clósets, repisas y muebles de interior',
  'flor-morado':
    'Cocinas, comedores y escaleras: aguanta el uso de todos los días',
  'nogal-cafetero': 'Clósets, puertas y muebles finos',
  cedro: 'Puertas y clósets: es estable y aromático',
};

/** The relative price in words: "La más económica" or "Precio medio". */
export function woodPriceLabel(wood: Pick<Wood, 'priceTier'>): string {
  return wood.priceTier === 1
    ? 'La más económica'
    : wood.priceTier === 2
      ? 'Precio medio'
      : 'Precio alto';
}
