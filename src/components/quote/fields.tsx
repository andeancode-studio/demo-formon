/**
 * The fields of the quote form, shared by its steps (DISENO.md §7): text,
 * measures in meters or centimeters (D-56) and options as rows of a title
 * block. Each one links its label, its hint and its error, and the
 * keyboard's Enter never sends a step (D-55, D-62).
 */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { lengthNotice, parseLengthCm } from '../../domain/length-input';
import type { QuoteField } from '../../domain/quote';

/** Ids of the fields, for labels, error links and aria-describedby. */
export const fieldId = (field: QuoteField | 'space') => `cotizar-${field}`;
export const errorId = (field: QuoteField) => `cotizar-${field}-error`;

export function FieldError({
  field,
  message,
}: {
  field: QuoteField;
  message: string | undefined;
}) {
  if (!message) return null;
  return (
    <p class="q-error" id={errorId(field)}>
      <span class="q-error-icon" aria-hidden="true">
        !
      </span>
      {unitsTogether(message)}
    </p>
  );
}

/**
 * A figure and its unit on the same line (a no-break space): never "120"
 * at the end of a line and "cm." at the start of the next.
 */
export function unitsTogether(text: string): string {
  return text.replace(/(\d) (cm|m)\b/g, '$1\u00a0$2');
}

/**
 * The keyboard's Enter in a one-line field (D-55, D-62): "Siguiente" moves
 * to the next field and, in the last one, Enter only closes the keyboard.
 * It never sends the step: the button below does that.
 */
export function enterMovesOn(next: QuoteField | undefined) {
  return {
    enterKeyHint: next ? ('next' as const) : ('done' as const),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const field = event.currentTarget as HTMLElement;
      if (next) document.getElementById(fieldId(next))?.focus();
      else field.blur();
    },
  };
}

interface TextFieldProps {
  field: QuoteField;
  label: string;
  value: string;
  error: string | undefined;
  onInput: (value: string) => void;
  hint?: string;
  optional?: boolean;
  multiline?: boolean;
  autoComplete?: string;
  /** Off for proper names: the spell checker underlines them. */
  spellCheck?: boolean;
  /** Where Enter goes; without it Enter closes the keyboard (one line). */
  next?: QuoteField;
  /** The phone keyboard: `numeric` for a floor (D-78). */
  inputMode?: 'numeric';
}

export function TextField({
  field,
  label,
  value,
  error,
  onInput,
  hint,
  optional = false,
  multiline = false,
  autoComplete,
  spellCheck,
  next,
  inputMode,
}: TextFieldProps) {
  const id = fieldId(field);
  const hintId = `${id}-ayuda`;
  const describedBy =
    [hint ? hintId : '', error ? errorId(field) : '']
      .filter(Boolean)
      .join(' ') || undefined;
  const common = {
    id,
    name: field,
    value,
    class: error ? 'q-input q-input-invalid' : 'q-input',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    onInput: (event: Event) =>
      onInput((event.currentTarget as HTMLInputElement).value),
  };
  return (
    <div class="q-field">
      <label htmlFor={id} class="q-label">
        {label}
        {optional && <span class="q-optional"> (opcional)</span>}
      </label>
      {hint && (
        <p class="q-hint" id={hintId}>
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea {...common} rows={4} class={`${common.class} q-textarea`} />
      ) : (
        <input
          {...common}
          type="text"
          inputMode={inputMode}
          autoComplete={autoComplete}
          spellcheck={spellCheck}
          {...enterMovesOn(next)}
        />
      )}
      <FieldError field={field} message={error} />
    </div>
  );
}

export type FieldPropsOf = (field: QuoteField) => {
  error: string | undefined;
  field: QuoteField;
  value: string;
  onInput: (value: string) => void;
  onBlur: () => void;
};

export type MeasureField =
  | 'widthCm'
  | 'depthCm'
  | 'heightCm'
  | 'spaceWidthCm'
  | 'spaceDepthCm'
  | 'wallBCm'
  | 'wallCCm';

export interface LengthFieldProps {
  field: MeasureField;
  label: string;
  /** Under the label: what the name means and the range. */
  hint?: string;
  value: string;
  error: string | undefined;
  onInput: (value: string) => void;
  onBlur: () => void;
  optional?: boolean;
  /** The measure the phone's "Siguiente" key goes to; none on the last. */
  next?: MeasureField;
}

/**
 * A measure in meters or centimeters (D-56): the keyboard with a comma and
 * a point, checked when the customer leaves it, and "Entendimos 2,5 m =
 * 250 cm" under it. On the phone the key says "Siguiente" and moves to the
 * next measure; on the last one it says "Listo" and only closes the
 * keyboard, so the bar with "Siguiente" comes back: Enter never moves to the
 * next step, as many people tap it just to close the keyboard (D-55).
 */
export function LengthField({
  field,
  label,
  hint,
  value,
  error,
  onInput,
  onBlur,
  optional = false,
  next,
}: LengthFieldProps) {
  const [editing, setEditing] = useState(false);
  const id = fieldId(field);
  const hintId = `${id}-ayuda`;
  const noticeId = `${id}-aviso`;
  // Said once the customer leaves the field, not at every key.
  const notice = editing || error ? null : lengthNotice(parseLengthCm(value));
  const describedBy =
    [hint ? hintId : '', error ? errorId(field) : '', notice ? noticeId : '']
      .filter(Boolean)
      .join(' ') || undefined;
  return (
    <div class="q-field q-field-measure">
      <label htmlFor={id} class="q-label">
        {label}
        {optional && <span class="q-optional"> (opcional)</span>}
      </label>
      {hint && (
        <p class="q-hint" id={hintId}>
          {unitsTogether(hint)}
        </p>
      )}
      <input
        id={id}
        name={field}
        type="text"
        inputMode="decimal"
        {...enterMovesOn(next)}
        autoComplete="off"
        value={value}
        class={
          error
            ? 'q-input q-input-length q-input-invalid'
            : 'q-input q-input-length'
        }
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        data-measure={field}
        onInput={(event) => onInput(event.currentTarget.value)}
        onFocus={() => setEditing(true)}
        onBlur={() => {
          setEditing(false);
          onBlur();
        }}
      />
      <div aria-live="polite">
        <FieldError field={field} message={error} />
        {notice && (
          <p class="q-notice" id={noticeId}>
            {unitsTogether(notice)}
          </p>
        )}
      </div>
    </div>
  );
}

export const METERS_OR_CENTIMETERS =
  'Escríbelas en metros (2,5) o en centímetros (250).';

export interface ChoiceOption {
  value: string;
  label: string;
  description?: string;
  /** Inline style of a wood sample. */
  swatch?: string;
  /** Shown, but it cannot be chosen (the description says why). */
  disabled?: boolean;
  /** A small drawing of the option (the designs of a project, D-67). */
  figure?: ComponentChildren;
}

/** Radio buttons as rows of a title block (DISENO.md §7). */
export function Choices({
  name,
  field,
  legend,
  hint,
  options,
  value,
  error,
  columns = false,
  sketches = false,
  note,
  onChange,
}: {
  name: string;
  field: QuoteField;
  legend: string;
  hint?: string;
  options: readonly ChoiceOption[];
  value: string;
  error: string | undefined;
  columns?: boolean;
  /** Cells with a drawing on top, in a grid (the designs, D-67). */
  sketches?: boolean;
  /** A change the form made by itself, read aloud (aria-live). */
  note?: string;
  onChange: (value: string) => void;
}) {
  const hintId = `${fieldId(field)}-ayuda`;
  return (
    <fieldset
      class="q-group"
      id={fieldId(field)}
      aria-describedby={
        [hint ? hintId : '', error ? errorId(field) : '']
          .filter(Boolean)
          .join(' ') || undefined
      }
    >
      <legend class="q-label q-label-big">{legend}</legend>
      {hint && (
        <p class="q-hint" id={hintId}>
          {hint}
        </p>
      )}
      <div
        class={[
          'q-choices',
          columns ? 'q-choices-columns' : '',
          sketches ? 'q-choices-sketches' : '',
          error ? 'q-choices-invalid' : '',
        ].join(' ')}
      >
        {options.map((option) => (
          <label
            key={option.value}
            class={option.disabled ? 'q-choice q-choice-disabled' : 'q-choice'}
            data-press="row"
          >
            <input
              type="radio"
              name={`cotizar-${name}`}
              value={option.value}
              checked={option.value === value}
              disabled={option.disabled}
              onChange={() => onChange(option.value)}
            />
            {option.figure && (
              <span class="q-choice-figure" aria-hidden="true">
                {option.figure}
              </span>
            )}
            {option.swatch && (
              <span
                class="plan-wood-swatch q-swatch"
                style={option.swatch}
                aria-hidden="true"
              />
            )}
            <span class="q-choice-text">
              <span class="q-choice-name">{option.label}</span>
              {option.description && (
                <span class="q-choice-description">{option.description}</span>
              )}
            </span>
          </label>
        ))}
      </div>
      <p class="q-auto-note" aria-live="polite">
        {note}
      </p>
      <FieldError field={field} message={error} />
    </fieldset>
  );
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
