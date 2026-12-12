/**
 * The measure plan of a piece as a technical sheet (DISENO.md §7), with the
 * only size selector of the page (D-41), the door to compare with and
 * "¿Me cabe?" (RF-13). Hydrated with client:visible on the piece page; the
 * design lab renders it as static HTML.
 *
 * All decisions come from domain/: this component keeps the state (size,
 * door, what the customer typed) and shows the results.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { TargetedSubmitEvent } from 'preact';
import {
  formatDimensions,
  getLargestDimensions,
  type CategoryId,
  type Size,
} from '../../domain/catalog';
import type { FrontColumn, ShapeId } from '../../domain/furniture-shape';
import {
  checkFit,
  describeClearance,
  describeFit,
  getClearance,
  getRequiredSpace,
  parseSpaceMeasure,
  suggestSize,
  type Clearance,
  type FitStatus,
  type Space,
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
  customSizes: boolean;
  /** Where "Cotizar a la medida" goes. */
  quoteHref?: string;
  /** "¿Me cabe?" below the sheet (the piece page). */
  fitTool?: boolean;
  /** For the design lab: the size and the door drawn at first. */
  initialSize?: number;
  initialDoor?: boolean;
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
  customSizes,
  quoteHref = `/cotizar?mueble=${slug}`,
  fitTool = false,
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

  const chooseSize = (index: number) => {
    setSizeIndex(index);
    setChanged(true);
  };

  return (
    <div ref={root} class="plan-tools">
      <div class="plan-sheet">
        <div class="plan-sheet-drawing">
          <div
            key={`${sizeIndex}-${door}`}
            class={changed ? 'plan-redraw' : undefined}
          >
            <MeasurePlan
              dimensions={size}
              fitTo={getLargestDimensions(sizes)}
              shape={shape}
              details={details}
              door={door}
              name={name}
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
                    onChange={() => chooseSize(index)}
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
      </div>

      {fitTool && (
        <FitCheck
          name={name}
          shape={shape}
          clearance={getClearance({ shape, category, front })}
          details={details}
          sizes={sizes}
          sizeIndex={sizeIndex}
          onSize={chooseSize}
          customSizes={customSizes}
          quoteHref={quoteHref}
        />
      )}
    </div>
  );
}

// ── "¿Me cabe?" ──────────────────────────────────────────────────────────────

interface FitCheckProps {
  name: string;
  shape: ShapeId;
  clearance: Clearance;
  details: {
    front?: readonly FrontColumn[] | undefined;
    lowerShelf?: boolean | undefined;
  };
  sizes: readonly Size[];
  sizeIndex: number;
  onSize: (index: number) => void;
  customSizes: boolean;
  quoteHref: string;
}

interface FieldErrors {
  width?: string | undefined;
  depth?: string | undefined;
}

function FitCheck({
  name,
  shape,
  clearance,
  details,
  sizes,
  sizeIndex,
  onSize,
  customSizes,
  quoteHref,
}: FitCheckProps) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [space, setSpace] = useState<Space | null>(null);
  const widthInput = useRef<HTMLInputElement>(null);
  const depthInput = useRef<HTMLInputElement>(null);

  const size = sizes[sizeIndex] ?? sizes[0];
  if (!size) return null;
  const required = getRequiredSpace(size, clearance);
  const result = space && checkFit(size, clearance, space);
  const text = result && describeFit(result, clearance);
  const suggestion = space && suggestSize(sizes, sizeIndex, clearance, space);
  const suggested = suggestion && sizes[suggestion.index];

  const onSubmit = (event: TargetedSubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Read the fields when the form is sent, not on every key: what was
    // typed before the island woke up counts too.
    const width = parseSpaceMeasure(widthInput.current?.value ?? '', 'width');
    const depth = parseSpaceMeasure(depthInput.current?.value ?? '', 'depth');
    const next: FieldErrors = {
      width: width.ok ? undefined : width.error,
      depth: depth.ok ? undefined : depth.error,
    };
    setErrors(next);
    if (width.ok && width.value !== null && depth.ok) {
      setSpace({ widthCm: width.value, depthCm: depth.value });
    } else {
      setSpace(null);
      // Take the visitor to the first field to fix.
      (next.width ? widthInput : depthInput).current?.focus();
    }
  };

  const drawingLabel = space
    ? `Vista desde arriba de tu espacio de ${space.widthCm}${
        space.depthCm === null ? ' cm de ancho' : ` × ${space.depthCm} cm`
      }, con ${name} y el espacio libre recomendado.${text ? ` ${text.title}.` : ''}`
    : `Vista desde arriba del espacio que necesita ${name}: ${required.widthCm} × ${required.depthCm} cm, ${describeClearance(clearance)}.`;

  return (
    <section class="plan-sheet fit-sheet" aria-labelledby="me-cabe">
      <div class="plan-sheet-drawing fit-drawing">
        <FitPlan
          label={drawingLabel}
          piece={size}
          shape={shape}
          details={details}
          clearance={clearance}
          space={space}
        />
        <p class="fit-legend">
          <span class="fit-legend-item">
            <span
              class="fit-legend-swatch fit-legend-zone"
              aria-hidden="true"
            />
            Espacio libre recomendado
          </span>
          <span class="fit-legend-item">
            <span
              class="fit-legend-swatch fit-legend-wall"
              aria-hidden="true"
            />
            Pared
          </span>
          {result && result.status === 'too-small' && (
            <span class="fit-legend-item">
              <span
                class="fit-legend-swatch fit-legend-over"
                aria-hidden="true"
              />
              Lo que no cabe
            </span>
          )}
        </p>
      </div>

      <div class="plan-sheet-block">
        <div class="plan-cell">
          <h3 id="me-cabe" class="fit-title">
            ¿Me cabe?
          </h3>
          <p class="plan-hint">
            Escribe las medidas del lugar donde va el mueble. Lo dibujamos visto
            desde arriba, con el espacio que conviene dejar libre.
          </p>
        </div>

        <form class="plan-cell fit-form" noValidate onSubmit={onSubmit}>
          <Field
            id="me-cabe-ancho"
            label="Ancho del espacio"
            hint="De pared a pared, donde va el mueble"
            error={errors.width}
            inputRef={widthInput}
          />
          <Field
            id="me-cabe-fondo"
            label="Fondo del espacio"
            optional
            error={errors.depth}
            inputRef={depthInput}
          />
          <button type="submit" class="fit-button">
            Comprobar
          </button>
        </form>

        {!result && (
          <div class="plan-cell">
            <p class="plan-hint">Para usarlo cómodo necesita un espacio de</p>
            <p class="plan-measures font-figures">
              {required.widthCm} × {required.depthCm}{' '}
              <span class="plan-measures-unit">cm</span>
            </p>
            <p class="plan-hint">
              ancho × fondo, {describeClearance(clearance)}.
            </p>
          </div>
        )}

        <div class="plan-cell fit-result" aria-live="polite" aria-atomic="true">
          {result && text && (
            <>
              <p class="fit-status">
                <StatusIcon status={result.status} />
                <span>{text.title}</span>
              </p>
              <p>{text.detail}</p>
              {suggestion && suggested && (
                <p class="fit-extra">
                  El tamaño «{suggested.label}»{' '}
                  {suggestion.status === 'roomy'
                    ? 'sí cabe con holgura.'
                    : 'cabe justo.'}{' '}
                  <button
                    type="button"
                    class="fit-link"
                    onClick={() => onSize(suggestion.index)}
                  >
                    Ver ese tamaño
                  </button>
                </p>
              )}
              {result.status !== 'roomy' && customSizes && (
                <p class="fit-extra">
                  También lo hacemos a la medida de tu espacio.{' '}
                  <a href={quoteHref}>Cotizar a la medida</a>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  optional?: boolean;
  error: string | undefined;
  inputRef: { current: HTMLInputElement | null };
}

function Field({
  id,
  label,
  hint,
  optional = false,
  error,
  inputRef,
}: FieldProps) {
  const describedBy = [hint && `${id}-ayuda`, error && `${id}-error`]
    .filter(Boolean)
    .join(' ');
  return (
    <div class="fit-field">
      <label for={id} class="fit-label">
        {label}
        <span class="sr-only"> en centímetros</span>
        {optional && <span class="fit-optional"> (opcional)</span>}
      </label>
      {hint && (
        <span id={`${id}-ayuda`} class="plan-hint">
          {hint}
        </span>
      )}
      <span class={error ? 'fit-input fit-input-error' : 'fit-input'}>
        <input
          ref={inputRef}
          id={id}
          name={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellcheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
        <span aria-hidden="true">cm</span>
      </span>
      {error && (
        <p id={`${id}-error`} class="fit-error">
          {error}
        </p>
      )}
    </div>
  );
}

/** The result is told by the shape of the icon, not only its color. */
function StatusIcon({ status }: { status: FitStatus }) {
  return (
    <svg
      viewBox="0 0 28 28"
      class={`fit-icon fit-icon-${status}`}
      aria-hidden="true"
      focusable="false"
    >
      {status === 'too-small' ? (
        <>
          <rect x="1" y="1" width="26" height="26" rx="2" />
          <path d="M9 9l10 10M19 9L9 19" />
        </>
      ) : status === 'roomy' ? (
        <>
          <circle cx="14" cy="14" r="13" />
          <path d="M8 14.5l4 4 8-9" />
        </>
      ) : (
        <>
          <circle cx="14" cy="14" r="12.25" />
          <path d="M8 14h12" />
        </>
      )}
    </svg>
  );
}
