/**
 * The flow of the quote form in steps (D-45, DISENO.md §5): which fields
 * each step asks for, the empty draft, choosing a piece and reading a saved
 * draft back. Pure, so the island only keeps the state and draws it.
 */

import {
  MAX_DIMENSION_CM,
  MIN_DIMENSION_CM,
  canProtect,
  isProtectionId,
  isToneId,
  type ProtectionId,
  type Dimensions,
  type WoodId,
} from './catalog';
import type {
  QuotableFurniture,
  QuoteDraft,
  QuoteErrors,
  QuoteField,
} from './quote';
import type { QuotePrefill } from './quote-url';
import { parseLengthCm } from './length-input';
import { axesText, measureNames } from './measure-names';
import {
  PROJECT_MEASURE_FIELDS,
  opensAtPlace,
  type ProjectKind,
} from './custom-project';

/** The custom project has its own steps 2 to 4 (D-67). */
export const QUOTE_STEPS = [
  { title: 'El mueble' },
  { title: 'Madera y tamaño', customTitle: 'Dónde va' },
  { title: 'Acabado y cantidad', customTitle: 'Cómo lo imaginas' },
  { title: 'Entrega y tus datos', customTitle: 'Para cuándo y tus datos' },
  { title: 'Revisar y enviar' },
] as const;

/** 1 to 5, like the numbers the customer sees. */
export type QuoteStep = 1 | 2 | 3 | 4 | 5;
export const LAST_STEP: QuoteStep = 5;

/** The fields each step asks for; the last one only shows the message. */
const STEP_FIELDS: Readonly<Record<QuoteStep, readonly QuoteField[]>> = {
  1: ['furnitureSlug', 'description'],
  2: [
    'wood',
    'sizeLabel',
    'widthCm',
    'depthCm',
    'heightCm',
    'spaceWidthCm',
    'spaceDepthCm',
  ],
  3: ['tone', 'protection', 'fabric', 'quantity'],
  4: [
    'delivery',
    'deliveryPlace',
    'access',
    'floor',
    'when',
    'name',
    'comments',
  ],
  5: [],
};

/** The steps of the custom project (D-67). */
const CUSTOM_STEP_FIELDS: Readonly<Record<QuoteStep, readonly QuoteField[]>> = {
  1: ['furnitureSlug', 'description'],
  2: ['kitchenLayout', 'doorPlace', ...PROJECT_MEASURE_FIELDS, 'quantity'],
  3: ['projectStyle', 'projectDesign', 'wood'],
  4: [
    'when',
    'delivery',
    'deliveryPlace',
    'access',
    'floor',
    'name',
    'comments',
  ],
  5: [],
};

export function isQuoteStep(value: unknown): value is QuoteStep {
  return (
    value === 1 || value === 2 || value === 3 || value === 4 || value === 5
  );
}

/** The title of a step; step 2 says "medidas" in a custom project. */
export function stepTitle(step: QuoteStep, custom: boolean): string {
  const info: { title: string; customTitle?: string } = QUOTE_STEPS[step - 1];
  return custom && info.customTitle ? info.customTitle : info.title;
}

/**
 * The errors of one step, in the order of its fields. `validateQuote` checks
 * the whole draft; the form shows only the errors of the step on screen, so
 * the empty fields of later steps do not count yet.
 */
export function stepErrors(
  errors: QuoteErrors,
  step: QuoteStep,
  custom = false,
): QuoteErrors {
  const result: QuoteErrors = {};
  for (const field of (custom ? CUSTOM_STEP_FIELDS : STEP_FIELDS)[step]) {
    const message = errors[field];
    if (message !== undefined) result[field] = message;
  }
  return result;
}

/** The first step with an error, or `null` when the draft is valid. */
export function firstStepWithErrors(
  errors: QuoteErrors,
  custom = false,
): QuoteStep | null {
  for (const step of [1, 2, 3, 4] as const) {
    if (Object.keys(stepErrors(errors, step, custom)).length > 0) return step;
  }
  return null;
}

// ── Drafts ───────────────────────────────────────────────────────────────────

export const EMPTY_DRAFT: QuoteDraft = {
  itemKind: 'catalog',
  furnitureSlug: '',
  description: '',
  wood: '',
  tone: '',
  protection: '',
  fabric: '',
  sizeKind: 'standard',
  sizeLabel: '',
  widthCm: '',
  depthCm: '',
  heightCm: '',
  measureAdvice: false,
  spaceWidthCm: '',
  spaceDepthCm: '',
  quantity: '1',
  delivery: '',
  deliveryPlace: '',
  access: '',
  floor: '',
  when: '',
  name: '',
  comments: '',
  projectKind: '',
  kitchenLayout: '',
  wallBCm: '',
  wallCCm: '',
  doorPlace: '',
  projectStyle: '',
  projectDesign: '',
};

/** A piece the form can offer, with the wood its cover image shows. */
export type FormPiece = QuotableFurniture & { readonly coverWood: WoodId };

/**
 * Chooses a catalog piece: its cover wood and its first size, so the drawing
 * matches the photo (D-45). The tone and the protection stay if the piece
 * offers them; the fabric is chosen again.
 */
export function choosePiece(draft: QuoteDraft, piece: FormPiece): QuoteDraft {
  if (draft.itemKind === 'catalog' && draft.furnitureSlug === piece.slug) {
    return draft;
  }
  return {
    ...draft,
    itemKind: 'catalog',
    furnitureSlug: piece.slug,
    wood: piece.coverWood,
    tone:
      isToneId(draft.tone) && piece.tones.includes(draft.tone)
        ? draft.tone
        : '',
    protection:
      isProtectionId(draft.protection) &&
      piece.protections.includes(draft.protection)
        ? draft.protection
        : '',
    fabric: '',
    sizeKind: 'standard',
    sizeLabel: piece.sizes[0]?.label ?? '',
    widthCm: '',
    depthCm: '',
    heightCm: '',
  };
}

/**
 * Moves "Otra medida" to another piece that takes it (D-49): the measures
 * typed and the wood (if the other piece offers it) stay.
 */
export function moveMeasuresTo(
  draft: QuoteDraft,
  piece: FormPiece,
): QuoteDraft {
  const offered = piece.woods.some((option) => option.wood === draft.wood);
  return {
    ...choosePiece(draft, piece),
    wood: offered ? draft.wood : piece.coverWood,
    sizeKind: 'custom',
    sizeLabel: '',
    widthCm: draft.widthCm,
    depthCm: draft.depthCm,
    heightCm: draft.heightCm,
  };
}

/** The measures of the custom project, emptied when it changes. */
const NO_PROJECT_MEASURES = Object.fromEntries(
  PROJECT_MEASURE_FIELDS.map((field) => [field, '']),
) as Record<(typeof PROJECT_MEASURE_FIELDS)[number], string>;

/**
 * Chooses a custom project (D-67): a kitchen, a closet, a door or another
 * piece. The wood starts "No sé". Changing the project empties what only
 * made sense for the other one (its measures and its design); the measures
 * of a catalog piece stay only for "Otro mueble", where they mean the same.
 */
export function chooseProject(
  draft: QuoteDraft,
  kind: ProjectKind,
): QuoteDraft {
  if (draft.itemKind === 'custom' && draft.projectKind === kind) return draft;
  const fromCatalog = draft.itemKind === 'catalog';
  const keepMeasures = fromCatalog && kind === 'otro';
  return {
    ...draft,
    itemKind: 'custom',
    projectKind: kind,
    furnitureSlug: '',
    wood: fromCatalog ? '' : draft.wood,
    tone: '',
    protection: '',
    fabric: '',
    sizeKind: 'custom',
    sizeLabel: '',
    ...(keepMeasures ? { wallBCm: '', wallCCm: '' } : NO_PROJECT_MEASURES),
    projectDesign: '',
    quantity: '1',
  };
}

/**
 * From "Otra medida" of a piece to a custom project (D-49), when the measure
 * is beyond what the piece can be: the wood, the finish and the measures
 * stay, and the description starts with the piece, so nothing is typed twice.
 */
export function toCustomProject(
  draft: QuoteDraft,
  piece: Pick<FormPiece, 'name' | 'shape' | 'category'>,
): QuoteDraft {
  const measures = [draft.widthCm, draft.depthCm, draft.heightCm].map((raw) => {
    const reading = parseLengthCm(raw);
    return reading.kind === 'ok' ? reading.cm : null;
  });
  const typed = measures.every((cm) => cm !== null)
    ? ` de ${measures.join(' × ')} cm (${axesText(measureNames(piece))})`
    : '';
  return {
    ...draft,
    itemKind: 'custom',
    projectKind: 'otro',
    furnitureSlug: '',
    fabric: '',
    sizeKind: 'custom',
    sizeLabel: '',
    wallBCm: '',
    wallCCm: '',
    quantity: '1',
    description: draft.description.trim() || `${piece.name}${typed}.`,
  };
}

/**
 * Applies what the URL chose on top of a draft. The URL wins for the piece,
 * its wood and its size; the rest of the draft (name, delivery…) stays.
 */
export function applyPrefill(
  draft: QuoteDraft,
  prefill: QuotePrefill,
  pieces: readonly FormPiece[],
): QuoteDraft {
  let next = draft;
  const piece = pieces.find((item) => item.slug === prefill.furnitureSlug);
  if (piece) {
    next = choosePiece(next, piece);
    if (prefill.wood) next = { ...next, wood: prefill.wood };
    if (prefill.sizeLabel) {
      next = { ...next, sizeKind: 'standard', sizeLabel: prefill.sizeLabel };
    }
    if (prefill.customSize) {
      next = { ...next, sizeKind: 'custom', sizeLabel: '' };
    }
  }
  if (prefill.project && prefill.project !== 'a-medida') {
    next = chooseProject(next, prefill.project);
  }
  if (prefill.spaceWidthCm !== undefined) {
    next = { ...next, spaceWidthCm: String(prefill.spaceWidthCm) };
  }
  if (prefill.spaceDepthCm !== undefined) {
    next = { ...next, spaceDepthCm: String(prefill.spaceDepthCm) };
  }
  return next;
}

/**
 * The custom measures as typed, when all three can be read (meters or
 * centimeters, D-56) and are in range: the plan draws them while the
 * customer types (DISENO.md §5).
 */
export function typedDimensions(draft: QuoteDraft): Dimensions | null {
  const read = (raw: string) => {
    const reading = parseLengthCm(raw);
    if (reading.kind !== 'ok') return null;
    return reading.cm >= MIN_DIMENSION_CM && reading.cm <= MAX_DIMENSION_CM
      ? reading.cm
      : null;
  };
  const widthCm = read(draft.widthCm);
  const depthCm = read(draft.depthCm);
  const heightCm = read(draft.heightCm);
  return widthCm === null || depthCm === null || heightCm === null
    ? null
    : { widthCm, depthCm, heightCm };
}

// ── The tone and the protection together (D-51) ──────────────────────────────

/**
 * Chooses a tone. The aged white only goes with lacquer, so oil changes to
 * lacquer; `switched` tells the form to say so.
 */
export function chooseTone(
  draft: QuoteDraft,
  tone: string,
): { draft: QuoteDraft; switched: boolean } {
  const switched =
    isToneId(tone) &&
    isProtectionId(draft.protection) &&
    !canProtect(tone, draft.protection);
  return {
    draft: {
      ...draft,
      tone,
      protection: switched ? 'laca-mate' : draft.protection,
    },
    switched,
  };
}

/** Whether a protection can go with the chosen tone (none chosen: all). */
export function protectionAllowed(
  draft: Pick<QuoteDraft, 'tone'>,
  protection: ProtectionId,
): boolean {
  return !isToneId(draft.tone) || canProtect(draft.tone, protection);
}

// ── The saved draft (sessionStorage, D-45) ───────────────────────────────────

/**
 * The shape of the saved draft. It changes when a field changes meaning
 * (2: the finish became a tone and a protection, D-51; 3: the custom
 * project became an assistant, D-67), so an older draft
 * is dropped instead of bringing back a choice that no longer exists.
 */
export const SAVED_QUOTE_VERSION = 3;

/**
 * The sessionStorage key of the draft. The privacy notice lists it
 * (src/agency/privacy.ts), and an e2e test checks that nothing else is kept.
 */
export const QUOTE_DRAFT_STORAGE_KEY = 'formon:cotizacion';

export interface SavedQuote {
  readonly draft: QuoteDraft;
  readonly step: QuoteStep;
}

/** The text kept in sessionStorage. */
export function serializeSavedQuote(saved: SavedQuote): string {
  return JSON.stringify({ version: SAVED_QUOTE_VERSION, ...saved });
}

/**
 * Reads a saved draft back. Storage holds plain text that anyone can edit,
 * so every field is checked: a broken value gives `null` and the form
 * starts empty, and a missing field takes its empty value.
 */
export function readSavedQuote(json: string | null): SavedQuote | null {
  if (json === null) return null;
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;
  const { version, draft, step } = data as {
    version?: unknown;
    draft?: unknown;
    step?: unknown;
  };
  if (
    version !== SAVED_QUOTE_VERSION ||
    typeof draft !== 'object' ||
    draft === null ||
    !isQuoteStep(step)
  ) {
    return null;
  }
  const raw = draft as Record<string, unknown>;
  const fields = Object.fromEntries(
    Object.entries(EMPTY_DRAFT).map(([key, empty]) => {
      const value = raw[key];
      return [key, typeof value === 'string' ? value : empty];
    }),
  ) as Record<Exclude<keyof QuoteDraft, 'measureAdvice'>, string>;
  return {
    step,
    draft: {
      ...fields,
      itemKind: fields.itemKind === 'custom' ? 'custom' : 'catalog',
      sizeKind: fields.sizeKind === 'custom' ? 'custom' : 'standard',
      measureAdvice: raw.measureAdvice === true,
    },
  };
}

/**
 * The step to open. Without a piece in the URL, the saved one (or the 1st).
 * With a piece the customer comes from its page, which already chose it:
 * the 2nd, or the saved step if the draft of that same piece went further
 * (D-53).
 */
export function initialStep(
  saved: SavedQuote | null,
  prefill: QuotePrefill,
): QuoteStep {
  const savedStep = saved?.step ?? 1;
  const { project } = prefill;
  if (project !== undefined) {
    // A project from A medida (D-67): at "Dónde va", or at step 1 to
    // describe another piece or to choose.
    if (project === 'a-medida' || !opensAtPlace(project)) return 1;
    const sameProject =
      saved?.draft.itemKind === 'custom' && saved.draft.projectKind === project;
    return sameProject && savedStep > 2 ? savedStep : 2;
  }
  if (prefill.furnitureSlug === undefined) return savedStep;
  const samePiece = prefill.furnitureSlug === saved?.draft.furnitureSlug;
  return samePiece && savedStep > 2 ? savedStep : 2;
}

// ── The history of the steps ─────────────────────────────────────────────────

/**
 * The state of a step's entry in the browser history. `draft` is kept only
 * where the piece is swapped for a custom project (D-62): the entry left
 * keeps the piece, the new one the project, so "Atrás" brings back exactly
 * what was there (the piece, its wood, its size and what was written).
 */
export interface StepState {
  readonly quoteStep: QuoteStep;
  readonly index: number;
  readonly draft?: QuoteDraft;
}

/** What goes into `history.pushState` / `replaceState`. */
export function stepHistoryState(
  quoteStep: QuoteStep,
  index: number,
  draft?: QuoteDraft,
): { quoteStep: QuoteStep; index: number; saved?: string } {
  return draft
    ? {
        quoteStep,
        index,
        saved: serializeSavedQuote({ draft, step: quoteStep }),
      }
    : { quoteStep, index };
}

/** Reads a history entry back; anything else in the history gives `null`. */
export function readStepState(state: unknown): StepState | null {
  if (typeof state !== 'object' || state === null) return null;
  const { quoteStep, index, saved } = state as Record<string, unknown>;
  if (!isQuoteStep(quoteStep) || typeof index !== 'number') return null;
  const draft =
    typeof saved === 'string' ? readSavedQuote(saved)?.draft : undefined;
  return draft ? { quoteStep, index, draft } : { quoteStep, index };
}

/**
 * Whether coming back to an entry brings its draft back: only across the
 * swap, from the project to the piece or the other way. Within the same
 * kind, "Atrás" keeps what was written since (D-45).
 */
export function restoresDraft(current: QuoteDraft, entry: StepState): boolean {
  return entry.draft !== undefined && entry.draft.itemKind !== current.itemKind;
}
