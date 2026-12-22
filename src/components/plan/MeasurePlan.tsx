/**
 * The measure plan drawing (DISENO.md §2 and §7). All geometry comes from
 * domain/measure-plan.ts; this component only turns it into SVG. One
 * component for both uses (D-41): Astro renders it as static HTML, and the
 * PlanSheet island redraws it when the visitor picks another size.
 *
 * Strokes keep their width in screen pixels (non-scaling-stroke) while the
 * drawing and its figures grow with the screen. When the measures change,
 * the drawing adjusts to the new ones instead of jumping (D-98): its parts
 * keep their identity (keys by position in the list) so they can move.
 * Styles: plan.css.
 */
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { describeDimensions, type Dimensions } from '../../domain/catalog';
import type { MeasureNames } from '../../domain/measure-names';
import type { ShapeDetails, ShapeId } from '../../domain/furniture-shape';
import {
  PLAN_SHEET_CANVAS,
  computeMeasurePlan,
  type Point,
} from '../../domain/measure-plan';
import { useTweened } from './use-tweened';
import './plan.css';

interface Props {
  dimensions: Dimensions;
  shape: ShapeId;
  /** Front of a cabinet, lower shelf of a table (D-42). */
  details?: ShapeDetails;
  /** Largest size of the piece: every size shares one scale. */
  fitTo?: Dimensions;
  door?: boolean;
  /** Name of the piece, for the accessible description. */
  name: string;
  /** Chained dimensions and callouts, for a wide drawing (v2.3). */
  annotations?: boolean;
  /** The names of the measures in the description ("de largo", D-56). */
  names?: MeasureNames;
  /**
   * The measure being written in "Otra medida": its dimension is marked
   * with a thicker line and sawdust behind its figure, never like a link
   * (D-54, D-55).
   */
  highlight?: keyof Dimensions;
  /**
   * Paints the piece with a wood: the SVG patterns of WoodPatterns.astro
   * ("madera-<id>-frente"…). The piece page paints it with CSS instead, so it
   * works without JavaScript; the quote form, which has its own state, uses
   * this prop.
   */
  wood?: string;
  class?: string;
}

/**
 * The figure of a dimension. Marked, it gets a sawdust box behind it,
 * measured from the text once drawn (its size comes from the CSS).
 */
function DimensionFigure({
  label,
  marked,
}: {
  label: { x: number; y: number; text: string; anchor: string };
  marked: boolean;
}) {
  const text = useRef<SVGTextElement>(null);
  const [box, setBox] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  useLayoutEffect(() => {
    const bounds = marked ? text.current?.getBBox() : undefined;
    // A hidden drawing (the other one of the pair) measures 0.
    setBox(bounds && bounds.width > 0 ? bounds : null);
  }, [marked, label.text, label.x, label.y]);
  return (
    <>
      {box && (
        <rect
          class="plan-dim-mark"
          x={box.x - 5}
          y={box.y - 2}
          width={box.width + 10}
          height={box.height + 4}
          rx={2}
        />
      )}
      <text
        ref={text}
        x={label.x}
        y={label.y}
        text-anchor={label.anchor}
        dominant-baseline="middle"
      >
        <tspan class="plan-figure">{label.text.replace(' cm', '')}</tspan>
        <tspan class="plan-unit"> cm</tspan>
      </text>
    </>
  );
}

const points = (list: readonly Point[]) =>
  list.map((p) => `${p.x},${p.y}`).join(' ');

const pathOf = (list: readonly Point[]) =>
  list.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');

export function MeasurePlan({
  dimensions,
  shape,
  details,
  fitTo,
  door = false,
  name,
  annotations = false,
  wood,
  names,
  highlight,
  class: className,
}: Props) {
  // The annotated drawing gets a taller sheet for its extra rows.
  const canvas = annotations
    ? { ...PLAN_SHEET_CANVAS, height: PLAN_SHEET_CANVAS.height + 40 }
    : PLAN_SHEET_CANVAS;
  // Computed again only when what it depends on changes, so the drawing
  // adjusts once per change (useTweened).
  const inputs = JSON.stringify([dimensions, fitTo, shape, details, door]);
  const target = useMemo(
    () =>
      computeMeasurePlan(dimensions, canvas, {
        fitTo,
        shape,
        details,
        door,
        scaleBar: true,
        annotations,
      }),
    [inputs, annotations],
  );
  const plan = useTweened(target);
  // After the first change, what appears (the door, more dimensions) fades
  // in (plan.css); the first paint shows everything at once.
  const initial = useRef(target);
  const adjusts = target !== initial.current;
  const dims = [
    plan.dimensions.width,
    plan.dimensions.depth,
    plan.dimensions.height,
    ...plan.chain,
  ];
  // The main dimensions, in the order of `dims`.
  const marked =
    highlight === undefined
      ? -1
      : (['widthCm', 'depthCm', 'heightCm'] as const).indexOf(highlight);
  const bar = plan.scaleBar;
  const quarter = bar ? bar.length / 4 : 0;
  // Inline style beats the washes of plan.css; reference parts stay plain.
  const paint = (face: string, reference: boolean) =>
    wood && !reference ? { fill: `url(#madera-${wood}-${face})` } : undefined;
  const label = `Plano de ${name}: ${describeDimensions(dimensions, names)}${
    door ? ', junto a una puerta de 2,10 m' : ''
  }.`;

  return (
    <svg
      viewBox={`0 0 ${plan.width} ${plan.height}`}
      role="img"
      aria-label={label}
      class={['plan-svg', adjusts && 'plan-adjusts', className]
        .filter(Boolean)
        .join(' ')}
    >
      {plan.door && (
        <g class="plan-door">
          <path d={pathOf(plan.door.outline)} />
          <line class="plan-floor" {...plan.door.floor} />
          <text
            x={plan.door.label.x}
            y={plan.door.label.y}
            text-anchor="middle"
            dominant-baseline="middle"
          >
            Puerta de 2,10 m
          </text>
        </g>
      )}

      {plan.parts.map((part, index) => (
        <g
          key={index}
          class={part.reference ? 'plan-part plan-reference' : 'plan-part'}
        >
          <polygon
            class="plan-front"
            points={points(part.front)}
            style={paint('frente', part.reference)}
          />
          <polygon
            class="plan-top"
            points={points(part.top)}
            style={paint('arriba', part.reference)}
          />
          <polygon
            class="plan-side"
            points={points(part.side)}
            style={paint('lado', part.reference)}
          />
          {part.lines.map((line, lineIndex) => (
            <line key={lineIndex} class="plan-detail" {...line} />
          ))}
        </g>
      ))}

      <g class="plan-envelope">
        {plan.edges.map((edge, index) => (
          <line key={index} {...edge} />
        ))}
      </g>

      {plan.notes.map((note) => (
        <g key={note.label.text} class="plan-callout">
          <polyline points={points(note.leader)} />
          <circle cx={note.anchor.x} cy={note.anchor.y} r="1.75" />
          <text
            x={note.label.x}
            y={note.label.y}
            text-anchor={note.label.anchor}
            dominant-baseline="middle"
          >
            {note.label.text}
          </text>
        </g>
      ))}

      {dims.map((dim, index) => (
        <g
          key={index}
          class={[
            'plan-dimension',
            index > 2 && 'plan-chain',
            index === marked && 'plan-dimension-marked',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <line class="plan-dim-line" {...dim.line} />
          {dim.extensions.map((line, lineIndex) => (
            <line key={lineIndex} class="plan-extension" {...line} />
          ))}
          {dim.ticks.map((line, lineIndex) => (
            <line key={lineIndex} class="plan-tick" {...line} />
          ))}
          <DimensionFigure label={dim.label} marked={index === marked} />
        </g>
      ))}

      {bar && (
        <g class="plan-scale-bar">
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              class={i % 2 === 0 ? 'plan-dark' : 'plan-light'}
              x={bar.x + i * quarter}
              y={bar.y}
              width={quarter}
              height={4}
            />
          ))}
          <text x={bar.x} y={bar.y - 5}>
            0
          </text>
          <text x={bar.x + 2 * quarter} y={bar.y - 5} text-anchor="middle">
            {bar.lengthCm / 2}
          </text>
          <text x={bar.x + 4 * quarter} y={bar.y - 5} text-anchor="middle">
            {bar.lengthCm}
          </text>
          <text x={bar.x + 4 * quarter + 8} y={bar.y + 4}>
            cm
          </text>
        </g>
      )}
    </svg>
  );
}
