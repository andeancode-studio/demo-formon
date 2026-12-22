/**
 * The measure plan of a piece as a technical sheet (DISENO.md §7): two views
 * on one sheet, like a workshop drawing. The front view with its dimensions,
 * and the floor plan "Espacio que necesitas" with the free space around the
 * piece. The title block holds the only size selector of the page (D-41) and
 * the door to compare with; both views follow the chosen size.
 *
 * Hydrated with client:visible on the piece page; the design lab renders it
 * as static HTML. All decisions come from domain/: this component keeps the
 * state (size, door) and shows the results.
 *
 * The quote form uses the same sheet (D-45) through `control`: the form
 * owns the wood and the size, the woods become real radio buttons, and
 * "Otra medida" draws the measures the customer types.
 *
 * On a phone the drawing stays at the top of its sheet while the customer
 * goes through its choices, and flashes when one changes (D-55, plan.css):
 * in the tests nobody noticed the drawing reacting, out of sight above.
 * A polite live region says it too: "Dibujo actualizado: 220 × 100 × 76 cm".
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  formatDimensions,
  getLargestDimensions,
  type CategoryId,
  type Dimensions,
  type Size,
} from '../../domain/catalog';
import type { FrontColumn, ShapeId } from '../../domain/furniture-shape';
import {
  describeClearance,
  getClearance,
  getRequiredSpace,
} from '../../domain/space-fit';
import { formatMeters } from '../../domain/length-input';
import {
  axesText,
  measureNames,
  spaceNames,
  type SpaceNames,
} from '../../domain/measure-names';
import { drawingStaysOnTop } from '../../domain/sticky-drawing';
import { FitPlan } from '../plan/FitPlan';
import { MeasurePlan } from '../plan/MeasurePlan';
import { useStillSignal } from '../plan/use-tweened';
import {
  describeSeats,
  seatingOf,
  type SeatingKind,
} from '../../domain/seating';
import '../plan/plan.css';

interface Props {
  slug: string;
  name: string;
  shape: ShapeId;
  category: CategoryId;
  front?: readonly FrontColumn[];
  lowerShelf?: boolean;
  sizes: readonly Size[];
  /** A dining table drawn with benches (D-57). */
  seating?: 'benches';
  /** The floor plan "Espacio que necesitas" (the piece page). */
  spaceView?: boolean;
  /**
   * The woods of the piece. In the quote form they are the sheet's own
   * radios; on the piece page the wood is chosen above the sheet
   * (WoodPicker) and paints the drawing with CSS (D-59), and their names
   * only go into "Dibujo actualizado…".
   */
  woods?: readonly PlanWood[];
  /** For the design lab: the size and the door drawn at first. */
  initialSize?: number;
  initialDoor?: boolean;
  /** The quote form drives the sheet (D-45). */
  control?: PlanControl;
}

/** A standard size (its index) or "Otra medida". */
export type PlanSizeChoice = number | 'custom';

export interface PlanControl {
  readonly wood: string;
  readonly onWoodChange: (wood: string) => void;
  readonly size: PlanSizeChoice;
  readonly onSizeChange: (size: PlanSizeChoice) => void;
  /** Offer "Otra medida" (the piece accepts custom sizes). */
  readonly allowCustom: boolean;
  /** Drawn while "Otra medida" is chosen; `null` until the three are valid. */
  readonly customDimensions: Dimensions | null;
  /** The fields of "Otra medida", shown under it while it is chosen. */
  readonly customFields?: ComponentChildren;
  /**
   * The drawing is only a reference (help with the measures, D-50): said
   * under it, and the measures read "por definir".
   */
  readonly referenceNote?: string;
  /** Under the woods: the board of the chosen one, with its real grain. */
  readonly woodDetail?: ComponentChildren;
}

export interface PlanWood {
  readonly id: string;
  readonly name: string;
  /** Inline style of the sample: the grain image or the color. */
  readonly background: string;
  /** "desde $3.650.000" beside the wood, in the quote form (D-72). */
  readonly price?: string;
}

const figures = (size: Dimensions) => formatDimensions(size).replace(' cm', '');

export default function PlanSheet({
  slug,
  name,
  shape,
  category,
  front,
  lowerShelf,
  seating,
  sizes,
  spaceView = false,
  woods = [],
  initialSize = 0,
  initialDoor = false,
  control,
}: Props) {
  const [ownSizeIndex, setSizeIndex] = useState(initialSize);
  const [door, setDoor] = useState(initialDoor);
  // Only changes caused by the visitor are said, not the first paint.
  const [changed, setChanged] = useState(false);
  // On the piece page the wood is chosen outside the island (CSS paints the
  // drawing, D-44); it is followed here only to say it (and mark it).
  const [pageWood, setPageWood] = useState<string | undefined>();
  const [announcement, setAnnouncement] = useState('');
  // The measure of "Otra medida" being written, marked in the drawing (D-55).
  const [writing, setWriting] = useState<keyof Dimensions | undefined>();
  const root = useRef<HTMLDivElement>(null);

  // The browser may already show another choice when the island wakes up:
  // the visitor clicked before it loaded (a slow phone), or came back with
  // "Atrás" and the browser restored the form. Start from what is on screen.
  useEffect(() => {
    const element = root.current;
    if (!element || control) return;
    const checked = element.querySelector<HTMLInputElement>(
      `input[name="tamano-${slug}"]:checked`,
    );
    const index = sizes.findIndex((option) => option.label === checked?.value);
    if (index >= 0) setSizeIndex(index);
    const doorSwitch = element.querySelector<HTMLInputElement>(
      'input[role="switch"]',
    );
    if (doorSwitch) setDoor(doorSwitch.checked);
  }, [slug, sizes, control]);

  // The keyboard of a phone (D-55, plan.css). What is visible of the page is
  // the visual viewport: the keyboard takes the rest. The drawing becomes a
  // strip of 30 % of it (160 px at most), follows its top (an iPhone pans
  // the page under the keyboard), and stops staying on top when it would
  // be too small: little visible, or a low screen (domain/sticky-drawing).
  // The field being written, with its error, is kept in sight under it.
  useEffect(() => {
    const view = window.visualViewport;
    const page = document.documentElement;
    // The screen without the keyboard: the tallest seen at this width.
    let tallest = 0;
    let width = window.innerWidth;
    const measure = () => {
      const height = view?.height ?? window.innerHeight;
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        tallest = 0;
      }
      tallest = Math.max(tallest, height, window.innerHeight);
      page.style.setProperty(
        '--plan-strip',
        `${Math.round(Math.min(height * 0.3, 160))}px`,
      );
      page.style.setProperty(
        '--plan-view-top',
        `${Math.round(view?.offsetTop ?? 0)}px`,
      );
      page.toggleAttribute(
        'data-plan-short',
        !drawingStaysOnTop({
          visiblePx: height,
          screenPx: tallest,
          remPx: Number.parseFloat(getComputedStyle(page).fontSize) || 16,
        }),
      );
    };
    const keepFieldInSight = () => {
      const field = document.activeElement?.closest(
        '.plan-stick-scope .q-field',
      );
      if (field)
        requestAnimationFrame(() => field.scrollIntoView({ block: 'nearest' }));
    };
    const onResize = () => {
      measure();
      keepFieldInSight();
    };
    measure();
    view?.addEventListener('resize', onResize);
    view?.addEventListener('scroll', measure);
    window.addEventListener('resize', onResize);
    document.addEventListener('focusin', keepFieldInSight);
    return () => {
      view?.removeEventListener('resize', onResize);
      view?.removeEventListener('scroll', measure);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('focusin', keepFieldInSight);
      page.style.removeProperty('--plan-strip');
      page.style.removeProperty('--plan-view-top');
      page.removeAttribute('data-plan-short');
    };
  }, []);

  // The fields of "Otra medida" say which measure they are (data-measure).
  useEffect(() => {
    const element = root.current;
    if (!element || !control) return;
    const MEASURES: readonly string[] = ['widthCm', 'depthCm', 'heightCm'];
    const onFocus = (event: FocusEvent) => {
      const measure =
        event.target instanceof HTMLElement
          ? event.target.dataset['measure']
          : undefined;
      setWriting(
        measure && MEASURES.includes(measure)
          ? (measure as keyof Dimensions)
          : undefined,
      );
    };
    const onBlur = () => setWriting(undefined);
    element.addEventListener('focusin', onFocus);
    element.addEventListener('focusout', onBlur);
    return () => {
      element.removeEventListener('focusin', onFocus);
      element.removeEventListener('focusout', onBlur);
    };
  }, [control]);

  // The piece page's wood radios ("madera-<id>", WoodPicker).
  useEffect(() => {
    if (control) return;
    const onChange = (event: Event) => {
      const input = event.target;
      if (input instanceof HTMLInputElement && input.id.startsWith('madera-')) {
        setPageWood(input.value);
        setChanged(true);
      }
    };
    document.addEventListener('change', onChange);
    return () => document.removeEventListener('change', onChange);
  }, [control]);

  const choice: PlanSizeChoice = control ? control.size : ownSizeIndex;
  const sizeIndex = choice === 'custom' ? -1 : choice;
  const standard = sizes[sizeIndex] ?? sizes[0];
  if (!standard) throw new Error(`${name}: needs at least one size`);
  // "Otra medida": the typed measures, or nothing until they are valid.
  const size: Dimensions | null =
    choice === 'custom' ? (control?.customDimensions ?? null) : standard;
  // A custom size shares the scale of the standard ones, so the drawing
  // shows how much bigger or smaller it is.
  const fitTo = getLargestDimensions(size ? [...sizes, size] : sizes);
  const wood = control?.wood;
  const shownWood = wood ?? pageWood;
  const details = { front, lowerShelf };
  // "largo × ancho × alto" of a table, "ancho × largo × alto" of a bed (D-56).
  const names = measureNames({ shape, category });
  const chooseSize = (next: PlanSizeChoice) => {
    if (control) control.onSizeChange(next);
    else if (next !== 'custom') setSizeIndex(next);
    setChanged(true);
  };
  const sheetClass = control
    ? 'plan-sheet plan-sheet-quote'
    : spaceView
      ? 'plan-sheet plan-sheet-views'
      : 'plan-sheet';

  // What the drawing shows; a change of it is said, and the drawing adjusts
  // to it (D-98). Without motion it changes at once, so it is marked with
  // color for a second instead.
  const drawn = size ? figures(size) : '';
  const drawnKey = `${drawn}-${door}-${shownWood}`;
  const signal = useStillSignal(drawnKey) ? 'plan-changed' : undefined;
  // Typing "Otra medida" changes the drawing from outside: it counts as a
  // change too, but not the first paint (a draft restored with it).
  const firstDrawn = useRef(drawnKey);
  useEffect(() => {
    if (drawnKey !== firstDrawn.current) setChanged(true);
  }, [drawnKey]);
  useEffect(() => {
    if (!changed || !drawn) return;
    const woodName = woods.find((option) => option.id === shownWood)?.name;
    const text = `Dibujo actualizado: ${drawn} cm${
      woodName ? `, en ${woodName.toLowerCase()}` : ''
    }${door ? ', junto a una puerta' : ''}`;
    // Typing changes it at every key: it is said once the customer stops.
    const timer = setTimeout(() => setAnnouncement(text), 700);
    return () => clearTimeout(timer);
  }, [changed, drawn, door, shownWood, woods]);

  return (
    <div ref={root} class={sheetClass}>
      {/* The drawing stays at the top while its choices go by: the scope
          of the sticky drawing on a phone ends with the title block, so it
          never covers "Espacio que necesitas" (D-55). */}
      <div class="plan-stick-scope">
        <div class="plan-view plan-view-front">
          {/* Next to the drawing, inside the part that stays on top (D-59):
              small to the eye, 44 px for the finger. No drawing, no door. */}
          {size && (
            <label class="plan-switch plan-door-switch">
              <input
                type="checkbox"
                role="switch"
                checked={door}
                onChange={(event) => {
                  setDoor(event.currentTarget.checked);
                  setChanged(true);
                }}
              />
              <DoorIcon />
              <span>Comparar con una puerta</span>
            </label>
          )}
          {/* Two drawings: the plain one for narrow screens, the annotated
            one (chained dimensions and callouts) where it is readable.
            CSS shows one (plan.css, container query); the other is
            display: none, so screen readers find only one. */}
          {size ? (
            <div class={signal}>
              <MeasurePlan
                dimensions={size}
                fitTo={fitTo}
                shape={shape}
                details={details}
                door={door}
                name={name}
                wood={wood}
                names={names}
                highlight={writing}
                class="plan-drawing-basic"
              />
              <MeasurePlan
                dimensions={size}
                fitTo={fitTo}
                shape={shape}
                details={details}
                door={door}
                name={name}
                wood={wood}
                names={names}
                highlight={writing}
                annotations
                class="plan-drawing-full"
              />
              {control?.referenceNote && (
                <p class="plan-reference-note">{control.referenceNote}</p>
              )}
            </div>
          ) : (
            // Without measures there is nothing to draw: the place of the
            // drawing says where to write them (D-59), instead of an empty
            // text that people tapped looking for the fields.
            <div class="plan-empty">
              <button
                type="button"
                class="plan-write"
                data-press="button"
                onClick={() =>
                  root.current
                    ?.querySelector<HTMLInputElement>(
                      '[data-measure="widthCm"]',
                    )
                    ?.focus()
                }
              >
                Escribir mis medidas
              </button>
            </div>
          )}
        </div>

        <div class="plan-sheet-block">
          <div class="plan-cell">
            <span class="plan-key">Mueble</span>
            <span class="plan-name">{name}</span>
          </div>
          <div class="plan-cell">
            <span class="plan-key">Medidas en centímetros</span>
            <span class="plan-measures font-figures">
              {control?.referenceNote
                ? 'Por definir'
                : size
                  ? figures(size)
                  : 'Por escribir'}
            </span>
            <span class="plan-hint">{axesText(names)}</span>
          </div>
          {control && woods.length > 0 && (
            <fieldset class="plan-cell plan-choices">
              <legend class="plan-key">Madera</legend>
              {woods.map((option) => (
                <label key={option.id} class="plan-choice" data-press="row">
                  <input
                    type="radio"
                    name={`madera-${slug}`}
                    value={option.id}
                    checked={option.id === control.wood}
                    onChange={() => {
                      control.onWoodChange(option.id);
                      setChanged(true);
                    }}
                  />
                  <span
                    class="plan-wood-swatch plan-choice-swatch"
                    style={option.background}
                    aria-hidden="true"
                  />
                  <span class="plan-choice-label">{option.name}</span>
                  {option.price && (
                    <span class="plan-choice-price font-figures">
                      {option.price}
                    </span>
                  )}
                </label>
              ))}
              {control.woodDetail}
            </fieldset>
          )}
          {(sizes.length > 1 || control?.allowCustom) && (
            <fieldset class="plan-cell plan-sizes">
              <legend class="plan-key">Tamaño</legend>
              {sizes.map((option, index) => (
                <label key={option.label} class="plan-size" data-press="row">
                  <input
                    type="radio"
                    name={`tamano-${slug}`}
                    value={option.label}
                    checked={index === sizeIndex}
                    onChange={() => chooseSize(index)}
                  />
                  <span class="plan-size-label">{option.label}</span>
                  <span class="plan-size-figures font-figures">
                    {figures(option)}
                  </span>
                </label>
              ))}
              {control?.allowCustom && (
                <label class="plan-size" data-press="row">
                  <input
                    type="radio"
                    name={`tamano-${slug}`}
                    value=""
                    checked={choice === 'custom'}
                    onChange={() => chooseSize('custom')}
                  />
                  <span class="plan-size-label">Otra medida</span>
                  <span class="plan-hint">la escribes tú</span>
                </label>
              )}
              {choice === 'custom' && control?.customFields}
            </fieldset>
          )}
        </div>
      </div>
      <p class="sr-only" aria-live="polite">
        {announcement}
      </p>

      {spaceView && !control && (
        <SpaceNeeded
          class={signal}
          name={name}
          shape={shape}
          category={category}
          details={details}
          size={standard}
          seating={seatingOf({ shape, category, seating })}
          names={spaceNames({ shape, category })}
        />
      )}
    </div>
  );
}

function DoorIcon() {
  return (
    <svg
      class="plan-door-icon"
      viewBox="0 0 16 20"
      width="12"
      height="15"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1.5" y="1" width="13" height="18" rx="0.5" />
      <circle cx="11" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ── "Espacio que necesitas" ──────────────────────────────────────────────────

interface SpaceNeededProps {
  class: string | undefined;
  name: string;
  shape: ShapeId;
  category: CategoryId;
  details: {
    front?: readonly FrontColumn[];
    lowerShelf?: boolean;
  };
  size: Size;
  seating: SeatingKind | null;
  /** "largo × ancho del comedor" or "largo de la pared × espacio al frente". */
  names: SpaceNames;
}

/** The piece seen from above with the free space it needs around it. */
function SpaceNeeded({
  class: className,
  name,
  shape,
  category,
  details,
  size,
  seating,
  names,
}: SpaceNeededProps) {
  const clearance = getClearance({ shape, category, front: details.front });
  const required = getRequiredSpace(size, clearance);
  const around = describeClearance(clearance);

  return (
    <section class="plan-view plan-view-space" aria-labelledby="espacio">
      <h3 id="espacio" class="space-title">
        Espacio que necesitas
      </h3>
      <p class="space-sentence">
        Para usarlo cómodo necesitas un espacio de{' '}
        <span class="space-figures font-figures">
          {required.widthCm} × {required.depthCm} cm
        </span>{' '}
        ({formatMeters(required.widthCm)} × {formatMeters(required.depthCm)} m;{' '}
        {names.axes}), {around}.
      </p>
      <div class={className}>
        <FitPlan
          label={`Vista desde arriba de ${name}${seating ? `, con ${describeSeats(size, seating)},` : ''} con el espacio libre que necesita: ${required.widthCm} × ${required.depthCm} cm, ${around}.`}
          piece={size}
          shape={shape}
          details={details}
          clearance={clearance}
          space={null}
          seating={seating}
        />
      </div>
    </section>
  );
}
