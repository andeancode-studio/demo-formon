/**
 * The floor plan of a piece (DISENO.md §7): the space seen from above, with
 * its walls, the piece, the recommended free space (hatched, with its
 * centimeters and what it is for written on it) and the dimensions. The
 * piece page uses it for "Espacio que necesitas"; A medida (B6) will use it
 * with the customer's space. The geometry comes from domain/fit-plan.ts. Styles: plan.css.
 */
import { useId, useMemo, useRef } from 'preact/hooks';
import { computeFitPlan, type FitPlanInput } from '../../domain/fit-plan';
import { useTweened } from './use-tweened';
import './plan.css';

interface Props extends FitPlanInput {
  /** Accessible description of the drawing. */
  label: string;
}

export function FitPlan({ label, ...input }: Props) {
  // It adjusts to a new size instead of jumping (D-98), like MeasurePlan.
  const inputs = JSON.stringify(input);
  const target = useMemo(() => computeFitPlan(input), [inputs]);
  const plan = useTweened(target);
  const initial = useRef(target);
  const adjusts = target !== initial.current;
  // Two drawings on one page must not share pattern ids.
  const id = useId();
  const hatch = `${id}-hatch`;
  const crossHatch = `${id}-cross`;

  return (
    <svg
      viewBox={`0 0 ${plan.width} ${plan.height}`}
      role="img"
      aria-label={label}
      class={adjusts ? 'plan-svg fit-svg plan-adjusts' : 'plan-svg fit-svg'}
    >
      <defs>
        <pattern
          id={hatch}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line class="fit-hatch-line" x1="0" y1="0" x2="0" y2="6" />
        </pattern>
        <pattern
          id={crossHatch}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line class="fit-cross-line" x1="0" y1="0" x2="0" y2="5" />
          <line class="fit-cross-line" x1="0" y1="0" x2="5" y2="0" />
        </pattern>
      </defs>

      {plan.needed && <rect class="fit-needed" {...plan.needed} />}

      {plan.zones.map((zone, index) => (
        <rect
          key={index}
          class="fit-zone"
          x={zone.x}
          y={zone.y}
          width={zone.width}
          height={zone.height}
          fill={`url(#${hatch})`}
        />
      ))}

      {plan.walls.map((wall, index) => (
        <rect key={index} class="fit-wall" {...wall} />
      ))}

      {plan.breaks.map((point, index) => (
        <path
          key={index}
          class="fit-break"
          d={`M${point.x - 7} ${point.y + 3} l5 -4 l-2 7 l5 -4`}
        />
      ))}

      {plan.seats.map((seat, index) => (
        <rect
          key={index}
          class={`fit-seat fit-seat-${seat.kind}`}
          x={seat.x}
          y={seat.y}
          width={seat.width}
          height={seat.height}
          rx={seat.kind === 'chair' ? 2 : 1}
        />
      ))}

      {plan.parts.map((part, index) => (
        <rect
          key={index}
          class={part.reference ? 'fit-part fit-reference' : 'fit-part'}
          x={part.x}
          y={part.y}
          width={part.width}
          height={part.height}
        />
      ))}

      {plan.overflow.map((rect, index) => (
        <rect
          key={index}
          class="fit-overflow"
          {...rect}
          fill={`url(#${crossHatch})`}
        />
      ))}

      {plan.zones.map(
        (zone, index) =>
          zone.label && (
            <g key={index}>
              <text
                class="fit-zone-label"
                x={zone.label.x}
                y={zone.label.y}
                text-anchor="middle"
                dominant-baseline="middle"
              >
                <tspan class="fit-zone-figure">{zone.label.text}</tspan>
                <tspan class="plan-unit"> cm</tspan>
              </text>
              {zone.note && (
                <text
                  class="fit-zone-note"
                  x={zone.note.x}
                  y={zone.note.y}
                  text-anchor="middle"
                  dominant-baseline="middle"
                >
                  {zone.note.text}
                </text>
              )}
            </g>
          ),
      )}

      {plan.dimensions.map((dim, index) => (
        <g key={index} class={`fit-dimension fit-dimension-${dim.kind}`}>
          <line {...dim.line} />
          {dim.ticks.map((tick, tickIndex) => (
            <line key={tickIndex} class="plan-tick" {...tick} />
          ))}
          <text
            x={dim.label.x}
            y={dim.label.y}
            text-anchor={dim.label.anchor}
            dominant-baseline="middle"
          >
            <tspan class="plan-figure">
              {dim.label.text.replace(' cm', '')}
            </tspan>
            <tspan class="plan-unit"> cm</tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}
