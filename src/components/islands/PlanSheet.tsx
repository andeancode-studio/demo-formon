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
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  formatDimensions,
  getLargestDimensions,
  type CategoryId,
  type Size,
} from '../../domain/catalog';
import type { FrontColumn, ShapeId } from '../../domain/furniture-shape';
import {
  describeClearance,
  getClearance,
  getRequiredSpace,
} from '../../domain/space-fit';
import { FitPlan } from '../plan/FitPlan';
import { MeasurePlan } from '../plan/MeasurePlan';
import '../plan/plan.css';

interface Props {
  slug: string;
  name: string;
  shape: ShapeId;
  category: CategoryId;
  front?: readonly FrontColumn[] | undefined;
  lowerShelf?: boolean | undefined;
  sizes: readonly Size[];
  /** The floor plan "Espacio que necesitas" (the piece page). */
  spaceView?: boolean;
  /**
   * The woods of the piece, as more labels of the page's wood radios
   * (WoodPicker, ids "madera-<id>"): choosing one here paints the drawing,
   * without JavaScript, and both lists stay in step.
   */
  woods?: readonly PlanWood[];
  /** For the design lab: the size and the door drawn at first. */
  initialSize?: number;
  initialDoor?: boolean;
}

export interface PlanWood {
  readonly id: string;
  readonly name: string;
  /** Inline style of the sample: the grain image or the color. */
  readonly background: string;
}

const figures = (size: Size) => formatDimensions(size).replace(' cm', '');

export default function PlanSheet({
  slug,
  name,
  shape,
  category,
  front,
  lowerShelf,
  sizes,
  spaceView = false,
  woods = [],
  initialSize = 0,
  initialDoor = false,
}: Props) {
  const [sizeIndex, setSizeIndex] = useState(initialSize);
  const [door, setDoor] = useState(initialDoor);
  // Only redraws caused by the visitor are animated, not the first paint.
  const [changed, setChanged] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // The browser may already show another choice when the island wakes up:
  // the visitor clicked before it loaded (a slow phone), or came back with
  // "Atrás" and the browser restored the form. Start from what is on screen.
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const checked = element.querySelector<HTMLInputElement>(
      `input[name="tamano-${slug}"]:checked`,
    );
    const index = sizes.findIndex((option) => option.label === checked?.value);
    if (index >= 0) setSizeIndex(index);
    const doorSwitch = element.querySelector<HTMLInputElement>(
      'input[role="switch"]',
    );
    if (doorSwitch) setDoor(doorSwitch.checked);
  }, [slug, sizes]);

  const size = sizes[sizeIndex] ?? sizes[0];
  if (!size) throw new Error(`${name}: needs at least one size`);
  const details = { front, lowerShelf };
  const redraw = changed ? 'plan-redraw' : undefined;

  return (
    <div
      ref={root}
      class={spaceView ? 'plan-sheet plan-sheet-views' : 'plan-sheet'}
    >
      <div class="plan-view plan-view-front">
        {/* Two drawings: the plain one for narrow screens, the annotated
            one (chained dimensions and callouts) where it is readable.
            CSS shows one (plan.css, container query); the other is
            display: none, so screen readers find only one. */}
        <div key={`${sizeIndex}-${door}`} class={redraw}>
          <MeasurePlan
            dimensions={size}
            fitTo={getLargestDimensions(sizes)}
            shape={shape}
            details={details}
            door={door}
            name={name}
            class="plan-drawing-basic"
          />
          <MeasurePlan
            dimensions={size}
            fitTo={getLargestDimensions(sizes)}
            shape={shape}
            details={details}
            door={door}
            name={name}
            annotations
            class="plan-drawing-full"
          />
        </div>
      </div>

      <div class="plan-sheet-block">
        <div class="plan-cell">
          <span class="plan-key">Mueble</span>
          <span class="plan-name">{name}</span>
        </div>
        <div class="plan-cell">
          <span class="plan-key">Medidas en centímetros</span>
          <span class="plan-measures font-figures">{figures(size)}</span>
          <span class="plan-hint">ancho × fondo × alto</span>
        </div>
        {woods.length > 0 && (
          <div class="plan-cell plan-woods">
            <span class="plan-key">Madera</span>
            <span class="plan-hint">
              Elige una madera y mira cómo queda tu mueble.
            </span>
            <div class="plan-wood-list">
              {woods.map((wood) => (
                <label
                  key={wood.id}
                  for={`madera-${wood.id}`}
                  class="plan-wood"
                >
                  <span
                    class="plan-wood-swatch"
                    style={wood.background}
                    aria-hidden="true"
                  />
                  {wood.name}
                </label>
              ))}
            </div>
          </div>
        )}
        {sizes.length > 1 && (
          <fieldset class="plan-cell plan-sizes">
            <legend class="plan-key">Tamaño</legend>
            {sizes.map((option, index) => (
              <label key={option.label} class="plan-size">
                <input
                  type="radio"
                  name={`tamano-${slug}`}
                  value={option.label}
                  checked={index === sizeIndex}
                  onChange={() => {
                    setSizeIndex(index);
                    setChanged(true);
                  }}
                />
                <span class="plan-size-label">{option.label}</span>
                <span class="plan-size-figures font-figures">
                  {figures(option)}
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <div class="plan-cell">
          <label class="plan-switch">
            <input
              type="checkbox"
              role="switch"
              checked={door}
              onChange={(event) => {
                setDoor(event.currentTarget.checked);
                setChanged(true);
              }}
            />
            <span>Comparar con una puerta</span>
          </label>
        </div>
        <p class="plan-cell plan-note">
          El frente se dibuja a escala real y el fondo a la mitad, como en los
          planos de ebanistería. La línea punteada es el espacio total que
          ocupa.
        </p>
      </div>

      {spaceView && (
        <SpaceNeeded
          key={sizeIndex}
          class={redraw}
          name={name}
          shape={shape}
          category={category}
          details={details}
          size={size}
        />
      )}
    </div>
  );
}

// ── "Espacio que necesitas" ──────────────────────────────────────────────────

interface SpaceNeededProps {
  class: string | undefined;
  name: string;
  shape: ShapeId;
  category: CategoryId;
  details: {
    front?: readonly FrontColumn[] | undefined;
    lowerShelf?: boolean | undefined;
  };
  size: Size;
}

/** The piece seen from above with the free space it needs around it. */
function SpaceNeeded({
  class: className,
  name,
  shape,
  category,
  details,
  size,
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
        (ancho × fondo), {around}.
      </p>
      <div class={className}>
        <FitPlan
          label={`Vista desde arriba de ${name} con el espacio libre que necesita: ${required.widthCm} × ${required.depthCm} cm, ${around}.`}
          piece={size}
          shape={shape}
          details={details}
          clearance={clearance}
          space={null}
        />
      </div>
    </section>
  );
}
