/**
 * The custom project's own screens in the quote form (D-67, DISENO.md §5):
 * "Dónde va" with a drawing of how to measure, "Cómo lo imaginas" with
 * drawn examples, "¿Para cuándo?" and the tip to send photos of the space.
 * The rules live in domain/custom-project.ts; these only draw them.
 */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { WOODS } from '../../domain/catalog';
import {
  DOOR_PLACES,
  KITCHEN_LAYOUTS,
  PROJECT_LEAD_TIME_WEEKS,
  PROJECT_STYLES,
  PROJECT_TIMES,
  designQuestion,
  isKitchenLayout,
  isProjectKind,
  projectMeasures,
  type DesignSketch,
  type KitchenLayout,
  type ProjectKind,
  type ProjectMeasure,
  type ProjectMeasureField,
} from '../../domain/custom-project';
import { formatMeters, parseLengthCm } from '../../domain/length-input';
import type { QuoteDraft, QuoteErrors } from '../../domain/quote';
import {
  Choices,
  LengthField,
  METERS_OR_CENTIMETERS,
  type FieldPropsOf,
} from './fields';

const NOT_SURE = 'No sé, recomiéndenme';

// ── Step 2: "Dónde va" ───────────────────────────────────────────────────────

export function PlaceStep({
  draft,
  errors,
  fieldProps,
  onChange,
  children,
}: {
  draft: QuoteDraft;
  errors: QuoteErrors;
  fieldProps: FieldPropsOf;
  onChange: (changes: Partial<QuoteDraft>) => void;
  /** After the measures: "¿Cuántas puertas?". */
  children?: ComponentChildren;
}) {
  const kind = isProjectKind(draft.projectKind) ? draft.projectKind : 'otro';
  const layout = isKitchenLayout(draft.kitchenLayout)
    ? draft.kitchenLayout
    : '';
  const measures = projectMeasures(kind, layout);
  // The measure being typed: its dimension line stands out (D-55).
  const [focused, setFocused] = useState<string | null>(null);

  return (
    <>
      {kind === 'cocina' && (
        <Choices
          name="forma-cocina"
          field="kitchenLayout"
          legend="¿Cómo es tu cocina?"
          value={draft.kitchenLayout}
          error={errors.kitchenLayout}
          onChange={(value) => onChange({ kitchenLayout: value })}
          options={KITCHEN_LAYOUTS.map((option) => ({
            value: option.id,
            label: option.name,
            description: `${option.description}.`,
            figure: <LayoutIcon layout={option.id} />,
          }))}
        />
      )}
      {kind === 'puerta' && (
        <Choices
          name="lugar-puerta"
          field="doorPlace"
          legend="¿Dónde va la puerta?"
          value={draft.doorPlace}
          error={errors.doorPlace}
          onChange={(value) => onChange({ doorPlace: value })}
          options={DOOR_PLACES.map((option) => ({
            value: option.id,
            label: option.name,
            description: `${option.description}.`,
          }))}
        />
      )}
      <fieldset
        class="q-group q-place"
        onFocusIn={(event) =>
          setFocused((event.target as HTMLElement).dataset.measure ?? null)
        }
        onFocusOut={() => setFocused(null)}
      >
        <legend class="q-label q-label-big">
          {kind === 'otro' ? 'Medidas del mueble' : 'Las medidas'}{' '}
          <span class="q-optional">(opcional)</span>
        </legend>
        <p class="q-hint">
          Mide de esquina a esquina. Si no tienes las medidas, sigue: te
          ayudamos con fotos del espacio.
        </p>
        <MeasureGuide
          kind={kind}
          layout={layout}
          measures={measures}
          draft={draft}
          focused={focused}
        />
        <div class="q-dims">
          <p class="q-hint q-dims-intro">{METERS_OR_CENTIMETERS}</p>
          {measures.map((measure, index) => (
            <LengthField
              key={measure.field}
              {...fieldProps(measure.field)}
              field={measure.field}
              label={measure.label}
              hint={measure.help}
              next={measures[index + 1]?.field}
            />
          ))}
        </div>
      </fieldset>
      {children}
    </>
  );
}

/** What the drawing writes on a dimension line: the figure, or its name. */
function lineLabel(measure: ProjectMeasure, draft: QuoteDraft): string {
  const reading = parseLengthCm(draft[measure.field]);
  return reading.kind === 'ok' &&
    reading.cm >= measure.min &&
    reading.cm <= measure.max
    ? `${formatMeters(reading.cm)} m`
    : measure.label;
}

/**
 * "Así se mide" (DISENO.md §5): a small sheet like the plan, with where each
 * measure goes. It is a guide, not to scale; the figures typed appear on
 * their line while the customer writes.
 */
function MeasureGuide({
  kind,
  layout,
  measures,
  draft,
  focused,
}: {
  kind: ProjectKind;
  layout: KitchenLayout | '';
  measures: readonly ProjectMeasure[];
  draft: QuoteDraft;
  focused: string | null;
}) {
  const byField = new Map(measures.map((m) => [m.field, m] as const));
  const dim = (field: ProjectMeasureField) => {
    const measure = byField.get(field);
    return measure
      ? {
          text: lineLabel(measure, draft),
          active: focused === field,
        }
      : undefined;
  };
  const description = measures.map((m) => m.label.toLowerCase()).join(', ');
  return (
    <figure class="q-guide">
      <figcaption class="q-guide-title">Así se mide</figcaption>
      <svg
        viewBox="0 0 360 220"
        role="img"
        aria-label={`Dibujo de cómo medir: ${description}.`}
        class="q-guide-drawing"
      >
        {kind === 'cocina' && (
          <KitchenGuide
            walls={layout === 'u' ? 3 : layout === 'l' ? 2 : 1}
            dims={[dim('widthCm'), dim('wallBCm'), dim('wallCCm')]}
            ceiling={dim('heightCm')}
          />
        )}
        {kind === 'closet' && (
          <FrontGuide
            body="closet"
            width={dim('widthCm')}
            height={dim('heightCm')}
          />
        )}
        {kind === 'puerta' && (
          <FrontGuide
            body="door"
            width={dim('widthCm')}
            height={dim('heightCm')}
          />
        )}
        {kind === 'otro' && (
          <BoxGuide
            width={dim('widthCm')}
            depth={dim('depthCm')}
            height={dim('heightCm')}
          />
        )}
      </svg>
      <p class="q-guide-note">Es una guía: no está a escala.</p>
    </figure>
  );
}

interface Dim {
  text: string;
  active: boolean;
}

/** A dimension line with oblique ticks and its text (DISENO.md §7). */
function DimLine({
  x1,
  y1,
  x2,
  y2,
  dim,
  side = -1,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dim: Dim | undefined;
  /** Which side of the line the text goes: -1 above/left, 1 below/right. */
  side?: -1 | 1;
}) {
  if (!dim) return null;
  const vertical = x1 === x2;
  const tick = (x: number, y: number) => (
    <line x1={x - 4} y1={y + 4} x2={x + 4} y2={y - 4} class="q-guide-tick" />
  );
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  // On a vertical line the text turns and runs along it, as on a plan: it
  // never leaves the drawing, however long the name.
  const text = vertical ? (
    <text
      x={mx + (side < 0 ? -7 : 18)}
      y={my}
      transform={`rotate(-90 ${mx + (side < 0 ? -7 : 18)} ${my})`}
      text-anchor="middle"
      class="q-guide-text"
    >
      {dim.text}
    </text>
  ) : (
    <text
      x={mx}
      y={my + (side < 0 ? -8 : 18)}
      text-anchor="middle"
      class="q-guide-text"
    >
      {dim.text}
    </text>
  );
  return (
    <g class={dim.active ? 'q-guide-dim q-guide-dim-active' : 'q-guide-dim'}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} class="q-guide-line" />
      {tick(x1, y1)}
      {tick(x2, y2)}
      {text}
    </g>
  );
}

/**
 * The kitchen from above: the walls as thick bands, the cabinets along
 * them and a line on each wall; at the right, the height to the ceiling.
 */
function KitchenGuide({
  walls,
  dims,
  ceiling,
}: {
  walls: 1 | 2 | 3;
  dims: readonly (Dim | undefined)[];
  ceiling: Dim | undefined;
}) {
  const left = walls >= 2;
  const right = walls === 3;
  return (
    <>
      {/* Plan: the room from 30 to 230 across, 30 to 190 down. */}
      <rect x="30" y="22" width="200" height="8" class="q-guide-wall" />
      {left && (
        <rect x="22" y="22" width="8" height="168" class="q-guide-wall" />
      )}
      {right && (
        <rect x="230" y="22" width="8" height="168" class="q-guide-wall" />
      )}
      <rect x="30" y="30" width="200" height="30" class="q-guide-body" />
      {left && (
        <rect x="30" y="60" width="30" height="130" class="q-guide-body" />
      )}
      {right && (
        <rect x="200" y="60" width="30" height="130" class="q-guide-body" />
      )}
      <text x="130" y="50" text-anchor="middle" class="q-guide-number">
        1
      </text>
      {left && (
        <text x="45" y="130" text-anchor="middle" class="q-guide-number">
          2
        </text>
      )}
      {right && (
        <text x="215" y="130" text-anchor="middle" class="q-guide-number">
          3
        </text>
      )}
      <DimLine x1={30} y1={82} x2={230} y2={82} dim={dims[0]} side={1} />
      {left && (
        <DimLine x1={78} y1={60} x2={78} y2={190} dim={dims[1]} side={1} />
      )}
      {right && (
        <DimLine x1={182} y1={60} x2={182} y2={190} dim={dims[2]} side={-1} />
      )}
      <Ceiling dim={ceiling} />
    </>
  );
}

/** A small section at the right: floor, ceiling and the height between. */
function Ceiling({ dim }: { dim: Dim | undefined }) {
  if (!dim) return null;
  return (
    <>
      <line x1="262" y1="30" x2="350" y2="30" class="q-guide-floor" />
      <line x1="262" y1="190" x2="350" y2="190" class="q-guide-floor" />
      <text x="306" y="22" text-anchor="middle" class="q-guide-small">
        techo
      </text>
      <text x="306" y="208" text-anchor="middle" class="q-guide-small">
        piso
      </text>
      <DimLine x1={278} y1={30} x2={278} y2={190} dim={dim} side={1} />
    </>
  );
}

/** A closet or a door seen from the front, with width and height. */
function FrontGuide({
  body,
  width,
  height,
}: {
  body: 'closet' | 'door';
  width: Dim | undefined;
  height: Dim | undefined;
}) {
  return (
    <>
      <line x1="20" y1="20" x2="340" y2="20" class="q-guide-floor" />
      <line x1="20" y1="180" x2="340" y2="180" class="q-guide-floor" />
      {body === 'closet' ? (
        <>
          <rect x="60" y="20" width="180" height="160" class="q-guide-body" />
          {[120, 180].map((x) => (
            <line
              key={x}
              x1={x}
              y1="20"
              x2={x}
              y2="180"
              class="q-guide-piece"
            />
          ))}
          {[112, 128, 232].map((x) => (
            <line
              key={x}
              x1={x}
              y1="92"
              x2={x}
              y2="108"
              class="q-guide-piece"
            />
          ))}
        </>
      ) : (
        <>
          <rect
            x="40"
            y="20"
            width="60"
            height="160"
            class="q-guide-wall-face"
          />
          <rect
            x="200"
            y="20"
            width="60"
            height="160"
            class="q-guide-wall-face"
          />
          <rect x="100" y="40" width="100" height="140" class="q-guide-body" />
          <line x1="186" y1="100" x2="186" y2="124" class="q-guide-piece" />
        </>
      )}
      <DimLine
        x1={body === 'closet' ? 60 : 100}
        y1={196}
        x2={body === 'closet' ? 240 : 200}
        y2={196}
        dim={width}
        side={1}
      />
      <DimLine
        x1={290}
        y1={body === 'closet' ? 20 : 40}
        x2={290}
        y2={180}
        dim={height}
        side={1}
      />
    </>
  );
}

/** Another piece: a box in cabinet view, like the plan (D-34). */
function BoxGuide({
  width,
  depth,
  height,
}: {
  width: Dim | undefined;
  depth: Dim | undefined;
  height: Dim | undefined;
}) {
  return (
    <>
      <line x1="20" y1="180" x2="340" y2="180" class="q-guide-floor" />
      <path d="M70 70 L110 40 L270 40 L230 70 Z" class="q-guide-top" />
      <path d="M230 70 L270 40 L270 150 L230 180 Z" class="q-guide-side" />
      <rect x="70" y="70" width="160" height="110" class="q-guide-body" />
      <DimLine x1={70} y1={198} x2={230} y2={198} dim={width} side={1} />
      <DimLine x1={290} y1={70} x2={290} y2={180} dim={height} side={1} />
      {depth && (
        <g
          class={
            depth.active ? 'q-guide-dim q-guide-dim-active' : 'q-guide-dim'
          }
        >
          <line x1="236" y1="32" x2="276" y2="4" class="q-guide-line" />
          <text x="282" y="16" class="q-guide-text">
            {depth.text}
          </text>
        </g>
      )}
    </>
  );
}

/** The plan of each kitchen layout, small, for its option. */
function LayoutIcon({ layout }: { layout: KitchenLayout }) {
  return (
    <svg viewBox="0 0 48 36" width="48" height="36" class="q-layout-icon">
      <rect x="4" y="3" width="40" height="3" class="q-guide-wall" />
      <rect x="4" y="6" width="40" height="7" class="q-guide-body" />
      {layout !== 'recta' && (
        <>
          <rect x="1" y="3" width="3" height="31" class="q-guide-wall" />
          <rect x="4" y="13" width="7" height="21" class="q-guide-body" />
        </>
      )}
      {layout === 'u' && (
        <>
          <rect x="44" y="3" width="3" height="31" class="q-guide-wall" />
          <rect x="37" y="13" width="7" height="21" class="q-guide-body" />
        </>
      )}
    </svg>
  );
}

// ── Step 3: "Cómo lo imaginas" ───────────────────────────────────────────────

export function ImagineStep({
  draft,
  errors,
  woodSwatches,
  onChange,
}: {
  draft: QuoteDraft;
  errors: QuoteErrors;
  /** Inline style of each wood's sample, by id. */
  woodSwatches: Readonly<Record<string, string | undefined>>;
  onChange: (changes: Partial<QuoteDraft>) => void;
}) {
  const kind = isProjectKind(draft.projectKind) ? draft.projectKind : 'otro';
  const question = designQuestion(kind);
  return (
    <>
      <Choices
        name="estilo"
        field="projectStyle"
        legend="¿Qué estilo te gusta?"
        value={draft.projectStyle}
        error={errors.projectStyle}
        onChange={(value) => onChange({ projectStyle: value })}
        options={[
          ...PROJECT_STYLES.map((style) => ({
            value: style.id,
            label: style.name,
            description: `${style.description}.`,
          })),
          {
            value: '',
            label: NOT_SURE,
            description: 'Te mostramos ideas según tu casa.',
          },
        ]}
      />
      {question && (
        <Choices
          name="diseno"
          field="projectDesign"
          legend={question.question}
          hint="Toca el que más se parezca a lo que quieres."
          sketches
          value={draft.projectDesign}
          error={errors.projectDesign}
          onChange={(value) => onChange({ projectDesign: value })}
          options={[
            ...question.designs.map((item) => ({
              value: item.id,
              label: item.name,
              description: `${item.description}.`,
              figure: <DesignDrawing sketch={item.sketch} />,
            })),
            {
              value: '',
              label: NOT_SURE,
              description: 'Te proponemos el diseño.',
              figure: <DesignDrawing sketch={null} />,
            },
          ]}
        />
      )}
      <Choices
        name="madera"
        field="wood"
        legend="¿En qué madera?"
        hint="Si no sabes cuál, el taller te aconseja."
        value={draft.wood}
        error={errors.wood}
        onChange={(value) => onChange({ wood: value })}
        options={[
          ...WOODS.map((wood) => ({
            value: wood.id,
            label: wood.name,
            description: `${wood.description}.`,
            swatch: woodSwatches[wood.id],
          })),
          {
            value: '',
            label: NOT_SURE,
            description: 'Te aconsejamos según el lugar y el uso.',
          },
        ]}
      />
    </>
  );
}

/**
 * The designs drawn from the front, in pencil on the sheet (DISENO.md §5):
 * 120 × 80, so they read as examples to point at, not as photos.
 */
function DesignDrawing({ sketch }: { sketch: DesignSketch | null }) {
  return (
    <svg viewBox="0 0 120 80" class="q-design">
      {sketch === null ? (
        <text x="60" y="48" text-anchor="middle" class="q-design-unsure">
          ?
        </text>
      ) : (
        DESIGN_DRAWINGS[sketch]
      )}
    </svg>
  );
}

const doors = (x: number, y: number, w: number, h: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const dw = w / n;
    return <rect key={i} x={x + i * dw} y={y} width={dw} height={h} />;
  });

const inset = (x: number, y: number, w: number, h: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const dw = w / n;
    return (
      <rect
        key={`i${i}`}
        x={x + i * dw + 3}
        y={y + 3}
        width={dw - 6}
        height={h - 6}
        class="q-design-thin"
      />
    );
  });

const slats = (x: number, y: number, w: number, h: number, gap: number) =>
  Array.from({ length: Math.floor(w / gap) - 1 }, (_, i) => (
    <line
      key={`s${i}`}
      x1={x + (i + 1) * gap}
      y1={y + 3}
      x2={x + (i + 1) * gap}
      y2={y + h - 3}
      class="q-design-thin"
    />
  ));

const KITCHEN_BASE = (
  <>
    <line x1="8" y1="46" x2="112" y2="46" />
    {doors(10, 48, 100, 26, 4)}
  </>
);

const DESIGN_DRAWINGS: Readonly<Record<DesignSketch, ComponentChildren>> = {
  'flat-doors': (
    <>
      {doors(10, 8, 100, 26, 4)}
      {KITCHEN_BASE}
    </>
  ),
  'framed-doors': (
    <>
      {doors(10, 8, 100, 26, 4)}
      {inset(10, 8, 100, 26, 4)}
      <line x1="8" y1="46" x2="112" y2="46" />
      {doors(10, 48, 100, 26, 4)}
      {inset(10, 48, 100, 26, 4)}
    </>
  ),
  'open-shelves': (
    <>
      <line x1="10" y1="16" x2="110" y2="16" />
      <line x1="10" y1="32" x2="110" y2="32" />
      <rect x="20" y="8" width="6" height="8" class="q-design-thin" />
      <rect x="30" y="10" width="10" height="6" class="q-design-thin" />
      <rect x="78" y="25" width="8" height="7" class="q-design-thin" />
      {KITCHEN_BASE}
    </>
  ),
  'swing-doors': (
    <>
      {doors(25, 6, 70, 70, 3)}
      <line x1="45" y1="36" x2="45" y2="46" />
      <line x1="51" y1="36" x2="51" y2="46" />
      <line x1="90" y1="36" x2="90" y2="46" />
    </>
  ),
  'sliding-doors': (
    <>
      <line x1="20" y1="6" x2="100" y2="6" />
      <rect x="22" y="8" width="42" height="68" />
      <rect x="56" y="10" width="42" height="66" class="q-design-fill" />
      <path d="M70 44 h18 m-5 -4 l5 4 l-5 4" class="q-design-thin" />
    </>
  ),
  'slatted-doors': (
    <>
      {doors(25, 6, 70, 70, 3)}
      {slats(25, 6, 23.3, 70, 4.6)}
      {slats(48.3, 6, 23.3, 70, 4.6)}
      {slats(71.6, 6, 23.3, 70, 4.6)}
    </>
  ),
  'open-closet': (
    <>
      <rect x="25" y="6" width="70" height="70" />
      <line x1="60" y1="6" x2="60" y2="76" />
      <line x1="28" y1="18" x2="57" y2="18" class="q-design-thin" />
      <path d="M34 18 l-5 10 h10 z M46 18 l-5 10 h10 z" class="q-design-thin" />
      <line x1="60" y1="30" x2="95" y2="30" class="q-design-thin" />
      <line x1="60" y1="50" x2="95" y2="50" class="q-design-thin" />
      <rect x="66" y="42" width="20" height="8" class="q-design-thin" />
    </>
  ),
  'flat-door': (
    <>
      <rect x="40" y="4" width="40" height="72" />
      <line x1="73" y1="36" x2="73" y2="46" />
    </>
  ),
  'panel-door': (
    <>
      <rect x="40" y="4" width="40" height="72" />
      <rect x="45" y="9" width="13" height="28" class="q-design-thin" />
      <rect x="62" y="9" width="13" height="28" class="q-design-thin" />
      <rect x="45" y="43" width="13" height="28" class="q-design-thin" />
      <rect x="62" y="43" width="13" height="28" class="q-design-thin" />
    </>
  ),
  'glass-door': (
    <>
      <rect x="40" y="4" width="40" height="72" />
      <rect x="46" y="10" width="28" height="34" class="q-design-fill" />
      <line x1="73" y1="50" x2="73" y2="60" />
    </>
  ),
  'slatted-door': (
    <>
      <rect x="40" y="4" width="40" height="72" />
      {slats(40, 4, 40, 72, 5)}
    </>
  ),
};

// ── Step 4: "¿Para cuándo?" ──────────────────────────────────────────────────

/**
 * "¿Para cuándo lo necesitas?", in the project and, since D-78, in a
 * catalog piece too, with that piece's own weeks.
 */
export function WhenChoices({
  value,
  error,
  onChange,
  weeks = PROJECT_LEAD_TIME_WEEKS,
  custom = true,
}: {
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
  /** How long it takes, for the hint (CONTENIDO.md §5). */
  weeks?: { readonly min: number; readonly max: number };
  custom?: boolean;
}) {
  const { min, max } = weeks;
  const what = custom ? 'Un proyecto a medida' : 'Este mueble';
  return (
    <Choices
      name="para-cuando"
      field="when"
      legend="¿Para cuándo lo necesitas?"
      hint={`${what} tarda de ${min} a ${max} semanas desde que apruebas el diseño.`}
      value={value}
      error={error}
      onChange={onChange}
      options={[
        ...PROJECT_TIMES.map((option) => ({
          value: option.id,
          label: option.name,
        })),
        { value: '', label: 'Todavía no sé' },
      ]}
    />
  );
}

// ── Step 5: the photos ───────────────────────────────────────────────────────

/** After the order note: the photos go in the same chat (D-67). */
export function PhotosTip() {
  return (
    <div class="q-photos">
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        <path
          d="M16.5 6.5 8.4 14.6a2 2 0 0 0 2.8 2.8l8.1-8.1a4 4 0 0 0-5.6-5.6L5.5 11.9a6 6 0 0 0 8.5 8.5l6.4-6.4"
          class="q-photos-clip"
        />
      </svg>
      <div>
        <p class="q-photos-title">
          Después de enviarlo, mándanos fotos del espacio
        </p>
        <p class="q-photos-text">
          En el mismo chat de WhatsApp, toca el clip o la cámara y elige las
          fotos. Con ellas te cotizamos mejor.
        </p>
      </div>
    </div>
  );
}
