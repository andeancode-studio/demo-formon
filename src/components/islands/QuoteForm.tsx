/**
 * The quote form (RF-05 to RF-08, DISENO.md §5, D-45): five steps that end
 * in a WhatsApp message. Hydrated with client:load on /cotizar.
 *
 * The rules live in domain/: validation (quote.ts), the steps and the saved
 * draft (quote-form.ts), the URL (quote-url.ts) and the message
 * (whatsapp.ts). This component keeps the state, draws it and talks to the
 * browser: the history (so the phone's back button goes to the previous
 * step) and sessionStorage (so a reload does not lose what was typed).
 */
import type { ComponentChildren, Ref } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  CATEGORIES,
  DELIVERY_OPTIONS,
  FABRICS,
  PROTECTIONS,
  TONES,
  WOODS,
  formatDimensions,
  getDeliveryOption,
  getFabric,
  getFurniturePath,
  getPriceFrom,
  getProtection,
  getTone,
  getWood,
  isDeliveryId,
  isFabricId,
  isProtectionId,
  isToneId,
  isWoodId,
  seatingLabel,
  type CategoryId,
  type Tone,
} from '../../domain/catalog';
import type { FrontColumn, ShapeId } from '../../domain/furniture-shape';
import {
  customSizeRange,
  type CustomSizeRange,
  type MeasureRange,
} from '../../domain/custom-size';
import { lengthNotice, parseLengthCm } from '../../domain/length-input';
import {
  measureNames,
  spaceNames,
  type MeasureNames,
  type SpaceNames,
} from '../../domain/measure-names';
import { formatPriceFrom } from '../../domain/money';
import {
  suggestOtherPiece,
  validateQuote,
  type QuoteDraft,
  type QuoteErrors,
  type QuoteField,
} from '../../domain/quote';
import {
  EMPTY_DRAFT,
  LAST_STEP,
  QUOTE_STEPS,
  applyPrefill,
  chooseProject,
  choosePiece,
  chooseTone,
  firstStepWithErrors,
  initialStep,
  isQuoteStep,
  moveMeasuresTo,
  protectionAllowed,
  readSavedQuote,
  readStepState,
  restoresDraft,
  stepHistoryState,
  serializeSavedQuote,
  stepErrors,
  stepTitle,
  toCustomProject,
  typedDimensions,
  type FormPiece,
  type QuoteStep,
} from '../../domain/quote-form';
import { parseQuoteParams } from '../../domain/quote-url';
import {
  RECOMMEND,
  buildQuoteMessage,
  buildWhatsAppUrl,
} from '../../domain/whatsapp';
import ToneBoard from '../finish/ToneBoard';
import '../quote/quote.css';
import PlanSheet, { type PlanSizeChoice, type PlanWood } from './PlanSheet';

/** A catalog piece as the form needs it (serializable props). */
export interface QuoteFormPiece extends FormPiece {
  readonly shape: ShapeId;
  readonly front?: readonly FrontColumn[];
  readonly lowerShelf?: boolean;
  /** A small 4:3 picture, so the customer recognizes the piece. */
  readonly thumb: string;
  /** A larger 4:3 picture, for "Tu pedido" on desktop. */
  readonly photo: string;
}

/** A wood with its sample, its board and its close-up (RF-14). */
export interface QuoteWood extends PlanWood {
  readonly description: string;
  /** Inline style of the board: the grain image or the color. */
  readonly board: string;
  /** The grain at its real size, for "Ver la madera de cerca". */
  readonly zoom?: string;
  /** CSS variables of the wood under the tone samples (D-51). */
  readonly toneWood: string;
}

interface Props {
  pieces: readonly QuoteFormPiece[];
  /** Every wood with its sample (the grain or the color). */
  woods: readonly QuoteWood[];
  /** Absolute site URL, for the link to the piece in the message. */
  siteUrl: string;
}

const STORAGE_KEY = 'formon:cotizacion';
const CUSTOM_VALUE = 'a-medida';

/** Desktop: the button says what comes next (DISENO.md §5). */
const NEXT_LABELS: Readonly<Record<QuoteStep, string>> = {
  1: 'Continuar con la madera',
  2: 'Continuar con el acabado',
  3: 'Continuar con la entrega',
  4: 'Revisar el pedido',
  5: '',
};

const EDIT_LABELS: Readonly<Record<1 | 2 | 3 | 4, string>> = {
  1: 'Cambiar el mueble',
  2: 'Cambiar la madera o el tamaño',
  3: 'Cambiar el acabado o la cantidad',
  4: 'Cambiar la entrega o tus datos',
};

/** Ids of the fields, for labels, error links and aria-describedby. */
const fieldId = (field: QuoteField | 'space') => `cotizar-${field}`;
const errorId = (field: QuoteField) => `cotizar-${field}-error`;

// ── sessionStorage, wrapped: private modes and full storage throw ───────────

function readStorage(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStorage(value: string | null): void {
  try {
    if (value === null) sessionStorage.removeItem(STORAGE_KEY);
    else sessionStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Without storage the form still works; only a reload loses the draft.
  }
}

export default function QuoteForm({ pieces, woods, siteUrl }: Props) {
  const [draft, setDraft] = useState<QuoteDraft>(EMPTY_DRAFT);
  const [step, setStep] = useState<QuoteStep>(1);
  const [errors, setErrors] = useState<QuoteErrors>({});
  // Errors of a measure, shown when the customer leaves it (D-56); unlike
  // `errors`, they do not open the list at the top of the step (D-46).
  const [blurErrors, setBlurErrors] = useState<QuoteErrors>({});
  const [ready, setReady] = useState(false);
  // "Cambiamos a laca mate…", after the aged white replaced oil (D-51).
  const [toLacquer, setToLacquer] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const woodDialog = useRef<HTMLDialogElement>(null);
  const focusAfterRender = useRef<
    'heading' | 'summary' | 'custom-notice' | null
  >(null);
  // Arrived at the custom project from "Otra medida" (D-62): step 1 says it.
  const [customNotice, setCustomNotice] = useState(false);
  // Position in the history entries this page added (0 = the first).
  const historyIndex = useRef(0);
  // Arrived with "Otra medida" (the piece page's "A la medida de tu
  // espacio", D-59): the page goes down to the measures once it is drawn.
  const toMeasures = useRef(false);
  // A finger or the mouse is down, and how many times the step changed:
  // see `checkOnLeave`.
  const pressing = useRef(false);
  const stepChanges = useRef(0);

  // Start from the saved draft and what the URL brings (D-45).
  useEffect(() => {
    const prefill = parseQuoteParams(location.search, pieces);
    const saved = readSavedQuote(readStorage());
    const first = initialStep(saved, prefill);
    setDraft(applyPrefill(saved?.draft ?? EMPTY_DRAFT, prefill, pieces));
    setStep(first);
    history.replaceState(stepHistoryState(first, 0), '');
    toMeasures.current = prefill.customSize === true && first === 2;
    setReady(true);

    // The browser's (or the phone's) back button: the previous step.
    const onPopState = (event: PopStateEvent) => {
      const state = readStepState(event.state);
      if (!state) return;
      historyIndex.current = state.index;
      // Across the swap of the piece for a custom project, the draft of
      // that moment comes back (D-62).
      setDraft((current) =>
        state.draft && restoresDraft(current, state) ? state.draft : current,
      );
      setStep(state.quoteStep);
      setErrors({});
      setBlurErrors({});
      focusAfterRender.current = 'heading';
    };
    addEventListener('popstate', onPopState);
    const press = () => (pressing.current = true);
    const release = () => (pressing.current = false);
    addEventListener('pointerdown', press, true);
    addEventListener('pointerup', release, true);
    addEventListener('pointercancel', release, true);
    return () => {
      removeEventListener('popstate', onPopState);
      removeEventListener('pointerdown', press, true);
      removeEventListener('pointerup', release, true);
      removeEventListener('pointercancel', release, true);
    };
  }, [pieces]);

  useEffect(() => {
    stepChanges.current += 1;
  }, [step]);

  // Down to the fields, without the focus: on a phone it would open the
  // keyboard before the customer asks for it (D-59).
  useEffect(() => {
    if (!ready || !toMeasures.current) return;
    toMeasures.current = false;
    requestAnimationFrame(() =>
      document
        .querySelector('.q-custom-size')
        ?.scrollIntoView({ block: 'start' }),
    );
  }, [ready]);

  useEffect(() => watchKeyboard(), []);

  useEffect(() => {
    if (ready) writeStorage(serializeSavedQuote({ draft, step }));
  }, [ready, draft, step]);

  // An entry that keeps a draft (D-62) follows what is written while it is
  // the current one, so "Atrás" and "Adelante" bring back the latest.
  useEffect(() => {
    const entry = readStepState(history.state);
    if (!entry?.draft || entry.draft.itemKind !== draft.itemKind) return;
    history.replaceState(
      stepHistoryState(entry.quoteStep, entry.index, draft),
      '',
    );
  }, [draft]);

  // After a step change, the new title; after a failed "Continuar", the
  // list of errors. Screen readers start reading there.
  useEffect(() => {
    // From "Otra medida" to the custom project (D-62): down to the chosen
    // option, the notice and the box, and the focus on the notice. Not on
    // the box: on a phone it would open the keyboard unasked.
    if (focusAfterRender.current === 'custom-notice') {
      const notice = document.getElementById(CUSTOM_NOTICE_ID);
      notice?.closest('.q-step-custom')?.scrollIntoView({ block: 'start' });
      notice?.focus({ preventScroll: true });
      focusAfterRender.current = null;
      return;
    }
    const target =
      focusAfterRender.current === 'summary'
        ? summary.current
        : heading.current;
    if (focusAfterRender.current && target) {
      root.current?.scrollIntoView({ block: 'start' });
      target.focus({ preventScroll: true });
    }
    focusAfterRender.current = null;
  }, [step, errors]);

  const custom = draft.itemKind === 'custom';
  const piece = custom
    ? undefined
    : pieces.find((item) => item.slug === draft.furnitureSlug);

  const chosenWood = woods.find((wood) => wood.id === draft.wood);
  const range = piece?.customSizes ? customSizeRange(piece) : undefined;
  const board = (planNote: boolean) =>
    chosenWood && (
      <WoodBoard
        wood={chosenWood}
        planNote={planNote}
        onZoom={() => woodDialog.current?.showModal()}
      />
    );

  const update = (changes: Partial<QuoteDraft>) => {
    setDraft((current) => ({ ...current, ...changes }));
    // A field that changes loses its error; the others keep theirs.
    const keepOthers = (current: QuoteErrors) =>
      Object.fromEntries(
        Object.entries(current).filter(([field]) => !(field in changes)),
      );
    setErrors(keepOthers);
    setBlurErrors(keepOthers);
  };

  const goTo = (next: QuoteStep, keep?: QuoteDraft) => {
    historyIndex.current += 1;
    history.pushState(stepHistoryState(next, historyIndex.current, keep), '');
    setStep(next);
    setErrors({});
    setBlurErrors({});
    focusAfterRender.current = 'heading';
  };

  // "Volver" is the same as the back button while there is a step behind
  // in the history; arriving from the piece page, it goes to step 1.
  const goBack = () => {
    if (historyIndex.current > 0) {
      history.back();
      return;
    }
    const previous = step - 1;
    if (!isQuoteStep(previous)) return;
    history.replaceState(stepHistoryState(previous, 0), '');
    setStep(previous);
    setErrors({});
    setBlurErrors({});
    focusAfterRender.current = 'heading';
  };

  const result = validateQuote(draft, pieces);

  const continueFrom = () => {
    const own = result.ok ? {} : stepErrors(result.errors, step);
    if (Object.keys(own).length > 0) {
      setErrors(own);
      focusAfterRender.current = 'summary';
      return;
    }
    const next = step + 1;
    if (isQuoteStep(next)) goTo(next);
  };

  // The review needs a valid quote; if something changed, back to the step.
  useEffect(() => {
    if (!ready || step !== LAST_STEP || result.ok) return;
    const broken = firstStepWithErrors(result.errors);
    if (broken) {
      setStep(broken);
      setErrors(stepErrors(result.errors, broken));
      focusAfterRender.current = 'summary';
    }
  }, [ready, step, result]);

  const message = result.ok ? buildQuoteMessage(result.quote, { siteUrl }) : '';
  const whatsappUrl = buildWhatsAppUrl(message);

  // Leaving a measure checks it, if it has something (D-56): an empty one
  // only says "Escribe…" when the customer taps "Siguiente" (D-46).
  // The field is left by tapping something else, often "Continuar": an
  // error appearing at that moment would push the button away before the
  // finger is lifted, and the tap would be lost. So it waits until the
  // pointer is up (the click has happened), and is dropped if that click
  // moved to another step.
  const checkOnLeave = (field: QuoteField) => {
    const typed = draft[field].trim() !== '';
    const message = typed && !result.ok ? result.errors[field] : undefined;
    const onStep = stepChanges.current;
    const show = () => {
      if (stepChanges.current !== onStep) return;
      setBlurErrors((current) => {
        const others = Object.fromEntries(
          Object.entries(current).filter(([key]) => key !== field),
        );
        return message ? { ...others, [field]: message } : others;
      });
    };
    if (!pressing.current) show();
    else
      addEventListener('pointerup', () => setTimeout(show), {
        once: true,
      });
  };

  const fieldProps = (field: QuoteField) => ({
    error: errors[field] ?? blurErrors[field],
    field,
    value: draft[field],
    onInput: (value: string) => update({ [field]: value }),
    onBlur: () => checkOnLeave(field),
  });

  return (
    <div ref={root} class="q-root" data-step={step}>
      <Progress step={step} custom={custom} onGo={goTo} onBack={goBack} />
      {piece && step > 1 && (
        <PieceStrip piece={piece} always={step === LAST_STEP} />
      )}

      <div class={step === LAST_STEP ? 'q-layout q-layout-review' : 'q-layout'}>
        <form
          class="q-main"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            continueFrom();
          }}
        >
          <h2 ref={heading} tabIndex={-1} class="q-title font-heading">
            {stepTitle(step, custom)}
          </h2>

          <ErrorSummary boxRef={summary} errors={errors} />

          {step === 1 && (
            <PieceStep
              pieces={pieces}
              draft={draft}
              error={errors.furnitureSlug}
              onPiece={(next) => {
                setDraft((current) => choosePiece(current, next));
                setErrors({});
                setCustomNotice(false);
              }}
              onCustom={() => {
                setDraft((current) => chooseProject(current, 'otro'));
                setErrors({});
              }}
              description={fieldProps('description')}
              notice={customNotice}
            />
          )}

          {step === 2 && piece && (
            <>
              <p class="q-help">
                Toca una madera o un tamaño y mira cómo cambia tu mueble en el
                plano.
              </p>
              {/* The container of the sheet on PC (D-61). */}
              <div class="q-sheet">
                <PlanSheet
                  slug={piece.slug}
                  name={piece.name}
                  shape={piece.shape}
                  category={piece.category}
                  front={piece.front}
                  lowerShelf={piece.lowerShelf}
                  sizes={piece.sizes}
                  woods={woods.filter((wood) =>
                    piece.woods.some((option) => option.wood === wood.id),
                  )}
                  control={{
                    wood: draft.wood,
                    onWoodChange: (wood) => update({ wood: wood }),
                    size:
                      draft.sizeKind === 'custom'
                        ? 'custom'
                        : Math.max(
                            0,
                            piece.sizes.findIndex(
                              (size) => size.label === draft.sizeLabel,
                            ),
                          ),
                    onSizeChange: (choice: PlanSizeChoice) => {
                      update(
                        choice === 'custom'
                          ? { sizeKind: 'custom' }
                          : {
                              sizeKind: 'standard',
                              sizeLabel: piece.sizes[choice]?.label ?? '',
                            },
                      );
                    },
                    allowCustom: piece.customSizes,
                    // With help and no measures, the first size as a
                    // reference (D-50).
                    customDimensions:
                      typedDimensions(draft) ??
                      (draft.measureAdvice ? (piece.sizes[0] ?? null) : null),
                    referenceNote:
                      draft.measureAdvice && !typedDimensions(draft)
                        ? 'Dibujo de referencia: la medida final la definimos contigo.'
                        : undefined,
                    customFields: (
                      <div class="q-custom-size">
                        <DimensionFields
                          fieldProps={fieldProps}
                          names={measureNames(piece)}
                          range={range}
                          optional={draft.measureAdvice}
                        />
                        <label class="q-check">
                          <input
                            type="checkbox"
                            name="asesoria-medidas"
                            checked={draft.measureAdvice}
                            onChange={(event) =>
                              update({
                                measureAdvice: event.currentTarget.checked,
                              })
                            }
                          />
                          <span>Quiero que me asesoren con las medidas</span>
                        </label>
                        {draft.measureAdvice && (
                          <SpaceFields
                            fieldProps={fieldProps}
                            names={spaceNames(piece)}
                            folded={false}
                            hint="Si nos das las medidas del lugar, te recomendamos la medida exacta. También puedes mandarnos una foto del espacio por WhatsApp."
                          />
                        )}
                        <SizeWayOut
                          other={suggestOtherPiece(draft, piece, pieces)}
                          onOther={(other) => {
                            setDraft((current) =>
                              moveMeasuresTo(current, other),
                            );
                            setErrors({});
                            // The button goes away: the focus stays on the form.
                            requestAnimationFrame(() =>
                              document
                                .getElementById(fieldId('widthCm'))
                                ?.focus(),
                            );
                          }}
                          onCustom={() => {
                            // The entry left keeps the piece, the new one the
                            // project: "Atrás" brings the piece back (D-62).
                            const project = toCustomProject(draft, piece);
                            history.replaceState(
                              stepHistoryState(
                                step,
                                historyIndex.current,
                                draft,
                              ),
                              '',
                            );
                            setDraft(project);
                            goTo(1, project);
                            setCustomNotice(true);
                            focusAfterRender.current = 'custom-notice';
                          }}
                        />
                      </div>
                    ),
                    woodDetail: board(true),
                  }}
                />
              </div>
              <FieldError field="sizeLabel" message={errors.sizeLabel} />
              <FieldError field="wood" message={errors.wood} />
              {/* With help, the space is next to the box (D-50). */}
              {!(draft.sizeKind === 'custom' && draft.measureAdvice) && (
                <SpaceFields
                  fieldProps={fieldProps}
                  names={spaceNames(piece)}
                />
              )}
            </>
          )}

          {step === 2 && custom && (
            <>
              <Choices
                name="madera"
                field="wood"
                legend="Madera"
                hint="Si no sabes cuál, el taller te aconseja."
                value={draft.wood}
                error={errors.wood}
                onChange={(value) => update({ wood: value })}
                options={[
                  {
                    value: '',
                    label: 'Por definir',
                    description: 'Quiero que el taller me aconseje',
                  },
                  ...WOODS.map((wood) => ({
                    value: wood.id,
                    label: wood.name,
                    description: `${wood.description}.`,
                    swatch: woods.find((item) => item.id === wood.id)
                      ?.background,
                  })),
                ]}
              />
              {board(false)}
              <fieldset class="q-group">
                <legend class="q-label">
                  Medidas del mueble <span class="q-optional">(opcional)</span>
                </legend>
                <p class="q-hint">
                  Si ya las tienes. Si no, el taller te ayuda a tomarlas.
                </p>
                <DimensionFields
                  fieldProps={fieldProps}
                  names={measureNames()}
                />
              </fieldset>
              <SpaceFields fieldProps={fieldProps} names={spaceNames()} />
            </>
          )}

          {step === 3 && (
            <>
              <ToneChoices
                tones={
                  piece
                    ? TONES.filter((tone) => piece.tones.includes(tone.id))
                    : TONES
                }
                wood={chosenWood ?? woods[0]}
                value={draft.tone}
                error={errors.tone}
                onChange={(tone) => {
                  const result = chooseTone(draft, tone);
                  update(result.draft);
                  setToLacquer(result.switched);
                }}
              />
              <Choices
                name="proteccion"
                field="protection"
                legend="¿Cómo la protegemos?"
                hint="Es la capa que cuida la madera. No cambia el color."
                value={draft.protection}
                error={errors.protection}
                onChange={(protection) => {
                  update({ protection });
                  setToLacquer(false);
                }}
                options={[
                  ...PROTECTIONS.filter(
                    (protection) =>
                      !piece || piece.protections.includes(protection.id),
                  ).map((protection) => {
                    const allowed = protectionAllowed(draft, protection.id);
                    return {
                      value: protection.id,
                      label: protection.name,
                      description: allowed
                        ? `${protection.description}.`
                        : 'No va con el blanco envejecido: el aceite lo pone amarillo.',
                      disabled: !allowed,
                    };
                  }),
                  {
                    value: '',
                    label: 'No sé, recomiéndenme',
                    description:
                      'Te decimos cuál te conviene según el uso del mueble.',
                  },
                ]}
                note={
                  toLacquer
                    ? 'Cambiamos a laca mate: el blanco envejecido solo se hace con laca.'
                    : undefined
                }
              />
              {piece?.upholstered && (
                <Choices
                  name="tela"
                  field="fabric"
                  legend="Tela de los cojines"
                  hint="Es el tipo de tela. El color lo escoges con nuestro muestrario."
                  value={draft.fabric}
                  error={errors.fabric}
                  onChange={(value) => update({ fabric: value })}
                  options={[
                    ...FABRICS.map((fabric) => ({
                      value: fabric.id,
                      label: fabric.name,
                      description: `${fabric.description}.`,
                    })),
                    {
                      value: '',
                      label: 'Por definir',
                      description: 'Quiero ver el muestrario',
                    },
                  ]}
                />
              )}
              <Quantity
                value={draft.quantity}
                error={errors.quantity}
                onInput={(value) => update({ quantity: value })}
              />
            </>
          )}

          {step === 4 && (
            <>
              <Choices
                name="entrega"
                field="delivery"
                legend="¿Dónde entregamos?"
                columns
                value={draft.delivery}
                error={errors.delivery}
                onChange={(value) => update({ delivery: value })}
                options={DELIVERY_OPTIONS.map((option) => ({
                  value: option.id,
                  label: option.name,
                }))}
              />
              {isDeliveryId(draft.delivery) &&
                getDeliveryOption(draft.delivery).kind === 'ask-place' && (
                  <div class="q-nested">
                    <TextField
                      {...fieldProps('deliveryPlace')}
                      label={placeQuestion(draft.delivery)}
                      autoComplete="address-level2"
                      spellCheck={false}
                      next="name"
                    />
                  </div>
                )}
              <TextField
                {...fieldProps('name')}
                label="Tu nombre"
                autoComplete="name"
                spellCheck={false}
              />
              <TextField
                {...fieldProps('comments')}
                label="Comentarios"
                optional
                hint="Para cuándo lo necesitas, si es para la finca o cualquier detalle."
                multiline
              />
            </>
          )}

          {step === LAST_STEP && result.ok && (
            <Review
              message={message}
              onSend={() => dialog.current?.showModal()}
              onEdit={goTo}
            />
          )}

          {/* Phone: a bar fixed at the bottom while the step scrolls, with
              "Siguiente" and the step that comes (D-52); "Paso anterior" is
              up by the progress. Desktop: both buttons after the step. */}
          <div
            class={
              step === LAST_STEP ? 'q-nav q-nav-review' : 'q-nav q-nav-bar'
            }
          >
            {step < LAST_STEP && (
              <button type="submit" class="q-btn q-btn-primary q-next">
                <span class="q-next-wide">{NEXT_LABELS[step]}</span>
                <NextOnPhone step={step} custom={custom} />
              </button>
            )}
            {step > 1 && (
              <button
                type="button"
                class="q-btn q-btn-outline q-back-wide"
                onClick={goBack}
              >
                Volver al paso anterior
              </button>
            )}
          </div>
        </form>

        {step < LAST_STEP && (
          <OrderSummary
            draft={draft}
            piece={piece}
            custom={custom}
            finishAsked={step >= 3}
          />
        )}
      </div>

      <dialog
        ref={dialog}
        class="q-dialog"
        aria-labelledby="cotizar-demo-titulo"
        aria-describedby="cotizar-demo-texto"
      >
        {/* RF-08: for the owner of the business, in "usted" (D-48). */}
        <h2 id="cotizar-demo-titulo" class="q-dialog-title font-heading">
          Así le llega el pedido al taller
        </h2>
        <p id="cotizar-demo-texto" class="q-dialog-text">
          En su sitio, este pedido le llega directo a usted. Aquí puede
          enviárselo a usted mismo para ver cómo llega.
        </p>
        <div class="q-dialog-actions">
          <a
            class="q-btn q-btn-primary"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              // Sent: the draft is no longer needed (D-45).
              writeStorage(null);
              dialog.current?.close();
            }}
          >
            <WhatsAppIcon />
            Abrir WhatsApp
          </a>
          <button
            type="button"
            class="q-btn q-btn-outline"
            onClick={() => dialog.current?.close()}
          >
            Volver al pedido
          </button>
        </div>
      </dialog>

      <dialog
        ref={woodDialog}
        class="q-dialog q-dialog-wood"
        aria-labelledby="cotizar-madera-titulo"
      >
        {chosenWood && (
          <>
            <h2 id="cotizar-madera-titulo" class="q-dialog-title font-heading">
              {chosenWood.name}, de cerca
            </h2>
            {chosenWood.zoom && (
              <img
                class="q-wood-zoom"
                src={chosenWood.zoom}
                width={800}
                height={800}
                alt={`La veta del ${chosenWood.name.toLowerCase()}, de cerca.`}
              />
            )}
            <p class="q-dialog-text">{chosenWood.description}.</p>
          </>
        )}
        <div class="q-dialog-actions">
          <button
            type="button"
            class="q-btn q-btn-outline"
            onClick={() => woodDialog.current?.close()}
          >
            Cerrar
          </button>
        </div>
      </dialog>
    </div>
  );
}

function placeQuestion(delivery: string): string {
  if (!isDeliveryId(delivery)) return '¿En qué municipio?';
  const { region } = getDeliveryOption(delivery);
  return region ? `¿En qué municipio del ${region}?` : '¿En qué municipio?';
}

/** "Siguiente" and, below, "Paso 3: acabado y cantidad" (D-52). */
function NextOnPhone({ step, custom }: { step: QuoteStep; custom: boolean }) {
  const next = step + 1;
  if (!isQuoteStep(next)) return null;
  return (
    <span class="q-next-phone">
      <span class="q-next-word">Siguiente</span>
      <span class="q-next-step">
        Paso {next}: {stepTitle(next, custom).toLowerCase()}
      </span>
    </span>
  );
}

// ── Progress: a dimension line with a mark at each step ─────────────────────

function Progress({
  step,
  custom,
  onGo,
  onBack,
}: {
  step: QuoteStep;
  custom: boolean;
  onGo: (step: QuoteStep) => void;
  onBack: () => void;
}) {
  return (
    <nav class="q-steps" aria-label="Pasos del pedido">
      <ol>
        {QUOTE_STEPS.map((_, index) => {
          const number = index + 1;
          if (!isQuoteStep(number)) return null;
          const state =
            number < step ? 'done' : number === step ? 'current' : 'todo';
          const content = (
            <>
              <span class="q-step-number font-figures">{number}</span>
              <span class="q-step-label">{stepTitle(number, custom)}</span>
              {state === 'done' && <span class="sr-only">, listo</span>}
            </>
          );
          return (
            <li
              key={number}
              class={`q-step q-step-${state}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              {state === 'done' ? (
                <button
                  type="button"
                  class="q-step-link"
                  onClick={() => onGo(number)}
                >
                  {content}
                </button>
              ) : (
                <span class="q-step-link">{content}</span>
              )}
            </li>
          );
        })}
      </ol>
      {/* Phone only: where you are and the way back (D-52). */}
      <div class="q-steps-now">
        {/* "Paso 2 de 5: madera y tamaño" (D-52). Hidden from screen
            readers: the list above already says the current step. */}
        <p aria-hidden="true">
          Paso {step} de {LAST_STEP}: {stepTitle(step, custom).toLowerCase()}
        </p>
        {step > 1 && (
          <button type="button" class="q-back-link" onClick={onBack}>
            Paso anterior
          </button>
        )}
      </div>
    </nav>
  );
}

// ── Errors ───────────────────────────────────────────────────────────────────

function ErrorSummary({
  boxRef,
  errors,
}: {
  boxRef: Ref<HTMLDivElement>;
  errors: QuoteErrors;
}) {
  const entries = Object.entries(errors) as [QuoteField, string][];
  if (entries.length === 0) return null;
  return (
    <div ref={boxRef} class="q-error-summary" tabIndex={-1} role="alert">
      <p class="q-error-summary-title">
        {entries.length === 1
          ? 'Revisa 1 dato para continuar'
          : `Revisa ${entries.length} datos para continuar`}
      </p>
      <ul>
        {entries.map(([field, message]) => (
          <li key={field}>
            <a
              href={`#${fieldId(field)}`}
              onClick={(event) => {
                // Move the focus into the field, not only the scroll.
                const element = document.getElementById(fieldId(field));
                const input = element?.matches('input, textarea')
                  ? element
                  : element?.querySelector<HTMLElement>('input, textarea');
                if (input) {
                  event.preventDefault();
                  input.focus();
                }
              }}
            >
              {unitsTogether(message)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FieldError({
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
function unitsTogether(text: string): string {
  return text.replace(/(\d) (cm|m)\b/g, '$1\u00a0$2');
}

// ── Fields ───────────────────────────────────────────────────────────────────

/**
 * The keyboard's Enter in a one-line field (D-55, D-62): "Siguiente" moves
 * to the next field and, in the last one, Enter only closes the keyboard.
 * It never sends the step: the button below does that.
 */
function enterMovesOn(next: QuoteField | undefined) {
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
}

function TextField({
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
          autoComplete={autoComplete}
          spellcheck={spellCheck}
          {...enterMovesOn(next)}
        />
      )}
      <FieldError field={field} message={error} />
    </div>
  );
}

type FieldPropsOf = (field: QuoteField) => {
  error: string | undefined;
  field: QuoteField;
  value: string;
  onInput: (value: string) => void;
  onBlur: () => void;
};

type MeasureField =
  'widthCm' | 'depthCm' | 'heightCm' | 'spaceWidthCm' | 'spaceDepthCm';

/** The fields that open the phone's keyboard (the same as in quote.css). */
const TYPED_FIELD = "input[type='text'], textarea";

/**
 * Marks the page with `data-keyboard` while the phone's keyboard is open
 * (D-55): a text field has the focus and the visible height is well below
 * the tallest seen at this width. The focus alone is not enough: Android's
 * back button closes the keyboard and leaves the focus in the field, and
 * the bar with "Siguiente" must come back then. Returns the cleanup.
 */
function watchKeyboard(): () => void {
  const viewport = window.visualViewport;
  if (!viewport) return () => undefined;
  const page = document.documentElement;
  let width = 0;
  let tallest = 0;
  const update = () => {
    if (innerWidth !== width) {
      // A phone turned on its side starts over.
      width = innerWidth;
      tallest = 0;
    }
    // Times the scale, so zooming in with two fingers is not the keyboard.
    const visible = viewport.height * viewport.scale;
    tallest = Math.max(tallest, visible, innerHeight);
    const typing = document.activeElement?.matches(TYPED_FIELD) ?? false;
    page.toggleAttribute('data-keyboard', typing && visible < tallest * 0.8);
  };
  // After focusout the focus has not landed yet: read it on the next turn.
  const later = () => setTimeout(update, 0);
  update();
  viewport.addEventListener('resize', update);
  addEventListener('focusin', later);
  addEventListener('focusout', later);
  return () => {
    viewport.removeEventListener('resize', update);
    removeEventListener('focusin', later);
    removeEventListener('focusout', later);
    page.removeAttribute('data-keyboard');
  };
}

interface LengthFieldProps {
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
function LengthField({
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

const METERS_OR_CENTIMETERS =
  'Escríbelas en metros (2,5) o en centímetros (250).';

/**
 * The three measures of the piece, named as the customer reads them (D-56:
 * "Largo (de punta a punta)" of a table), with the piece's range (D-49).
 * One under the other, each with its error and its notice right below.
 */
function DimensionFields({
  fieldProps,
  names,
  range,
  optional = false,
}: {
  fieldProps: FieldPropsOf;
  names: MeasureNames;
  range?: CustomSizeRange;
  /** With help with the measures, each one may stay empty (D-50). */
  optional?: boolean;
}) {
  const fields = [
    { field: 'widthCm', next: 'depthCm' },
    { field: 'depthCm', next: 'heightCm' },
    { field: 'heightCm', next: undefined },
  ] as const;
  const hint = (field: keyof MeasureNames) => {
    const measure: MeasureRange | undefined = range?.[field];
    const help = names[field].help;
    return (
      [
        help && capitalize(help),
        measure && `Entre ${measure.min} y ${measure.max} cm`,
      ]
        .filter(Boolean)
        .join('. ') || undefined
    );
  };
  return (
    <div class="q-dims">
      <p class="q-hint q-dims-intro">{METERS_OR_CENTIMETERS}</p>
      {fields.map(({ field, next }) => (
        <LengthField
          key={field}
          {...fieldProps(field)}
          field={field}
          label={names[field].label}
          hint={hint(field)}
          optional={optional}
          next={next}
        />
      ))}
    </div>
  );
}

/**
 * "Otra medida" beyond the piece (D-49): first another piece of the catalog
 * that takes the measures, then the custom project.
 */
function SizeWayOut({
  other,
  onOther,
  onCustom,
}: {
  other: QuoteFormPiece | undefined;
  onOther: (piece: QuoteFormPiece) => void;
  onCustom: () => void;
}) {
  return (
    <div class="q-way-out" aria-live="polite">
      {other && (
        <div class="q-suggest">
          <img
            src={other.thumb}
            alt=""
            width={72}
            height={54}
            class="q-strip-image"
          />
          <p class="q-suggest-text">
            Para esa medida te sirve el{' '}
            <a href={getFurniturePath(other)}>{other.name}</a>.
          </p>
          <button
            type="button"
            class="q-btn q-btn-outline q-suggest-button"
            onClick={() => onOther(other)}
          >
            Cotizar el {other.name} con estas medidas
          </button>
        </div>
      )}
      <p class="q-offer">
        {other ? 'O, si es otra cosa, ' : '¿Necesitas otra medida? '}
        <button type="button" class="q-link" onClick={onCustom}>
          {other ? 'cuéntanos' : 'Cuéntanos'} tu proyecto a medida
        </button>
      </p>
    </div>
  );
}

/** The piece on screen from step 2 on: on the phone, and in the review. */
function PieceStrip({
  piece,
  always,
}: {
  piece: QuoteFormPiece;
  always: boolean;
}) {
  return (
    <div class={always ? 'q-strip q-strip-always' : 'q-strip'}>
      <img
        src={piece.thumb}
        alt=""
        width={72}
        height={54}
        class="q-strip-image"
      />
      <p class="q-strip-text">
        <span class="q-strip-key">Tu mueble</span>
        <span class="q-strip-name">{piece.name}</span>
      </p>
    </div>
  );
}

/**
 * The board of the chosen wood, with its real grain (RF-14). With a
 * close-up, the board itself opens it, with a magnifier in its corner
 * (D-59): it is not one of the wood radios, so changing the wood never
 * opens the close-up.
 */
function WoodBoard({
  wood,
  planNote,
  onZoom,
}: {
  wood: QuoteWood;
  planNote: boolean;
  onZoom: () => void;
}) {
  const woodName = wood.name.toLowerCase();
  const notes = [
    `Así es la veta real del ${woodName}.`,
    wood.zoom ? 'Tócala para verla de cerca.' : '',
    planNote ? 'En el plano, el color es solo una referencia.' : '',
  ];
  return (
    <div class="q-board">
      {wood.zoom ? (
        <button
          type="button"
          class="q-board-face q-board-zoom"
          style={wood.board}
          aria-label={`Ver la veta del ${woodName} de cerca`}
          onClick={onZoom}
        >
          <span class="q-board-loupe">
            <ZoomIcon />
          </span>
        </button>
      ) : (
        <span class="q-board-face" style={wood.board} aria-hidden="true" />
      )}
      <p class="q-board-note">{notes.filter(Boolean).join(' ')}</p>
    </div>
  );
}

function ZoomIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6" />
    </svg>
  );
}

/**
 * "Medidas de tu espacio" (optional, D-48). Folded behind a button (D-52),
 * so nobody fills it thinking it is required; it starts open when it has a
 * value or an error, and when asking for help with the measures (D-50).
 */
function SpaceFields({
  fieldProps,
  names,
  folded = true,
  hint = 'Si ya mediste la pared o el rincón donde va el mueble, el taller lo tiene en cuenta.',
}: {
  fieldProps: FieldPropsOf;
  /** "Largo de la pared" or "Largo del comedor" (D-56). */
  names: SpaceNames;
  folded?: boolean;
  hint?: string;
}) {
  const width = fieldProps('spaceWidthCm');
  const depth = fieldProps('spaceDepthCm');
  const used = Boolean(
    width.value.trim() || depth.value.trim() || width.error || depth.error,
  );
  const [open, setOpen] = useState(!folded || used);
  if (!open && !used) {
    return (
      <div class="q-group">
        <button
          type="button"
          class="q-btn q-btn-outline q-space-open"
          onClick={() => {
            setOpen(true);
            // The button is replaced by the fields: the focus goes to the
            // first one, not to the top of the page.
            requestAnimationFrame(() =>
              document.getElementById(fieldId('spaceWidthCm'))?.focus(),
            );
          }}
        >
          ¿Ya mediste el lugar? Agrégalo (opcional)
        </button>
      </div>
    );
  }
  return (
    <fieldset class="q-group" id={fieldId('space')}>
      <legend class="q-label">
        Medidas de tu espacio <span class="q-optional">(opcional)</span>
      </legend>
      <p class="q-hint">{hint}</p>
      <div class="q-dims">
        <p class="q-hint q-dims-intro">{METERS_OR_CENTIMETERS}</p>
        <LengthField
          {...fieldProps('spaceWidthCm')}
          field="spaceWidthCm"
          label={names.widthCm.label}
          next="spaceDepthCm"
        />
        <LengthField
          {...fieldProps('spaceDepthCm')}
          field="spaceDepthCm"
          label={names.depthCm.label}
          hint={names.depthCm.help}
        />
      </div>
    </fieldset>
  );
}

interface ChoiceOption {
  value: string;
  label: string;
  description?: string;
  /** Inline style of a wood sample. */
  swatch?: string;
  /** Shown, but it cannot be chosen (the description says why). */
  disabled?: boolean;
}

/** Radio buttons as rows of a title block (DISENO.md §7). */
function Choices({
  name,
  field,
  legend,
  hint,
  options,
  value,
  error,
  columns = false,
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
          error ? 'q-choices-invalid' : '',
        ].join(' ')}
      >
        {options.map((option) => (
          <label
            key={option.value}
            class={option.disabled ? 'q-choice q-choice-disabled' : 'q-choice'}
          >
            <input
              type="radio"
              name={`cotizar-${name}`}
              value={option.value}
              checked={option.value === value}
              disabled={option.disabled}
              onChange={() => onChange(option.value)}
            />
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

/**
 * "¿De qué color la quieres?" (D-51): each tone painted over the chosen
 * wood, as planks to pick, and "No sé, recomiéndenme".
 */
function ToneChoices({
  tones,
  wood,
  value,
  error,
  onChange,
}: {
  tones: readonly Tone[];
  wood: QuoteWood | undefined;
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
}) {
  const field: QuoteField = 'tone';
  const hintId = `${fieldId(field)}-ayuda`;
  const options: {
    value: string;
    tone: Tone | null;
    label: string;
    description: string;
  }[] = [
    ...tones.map((tone) => ({
      value: tone.id,
      tone,
      label: tone.name,
      description: `${tone.description}.`,
    })),
    {
      value: '',
      tone: null,
      label: 'No sé, recomiéndenme',
      description: 'Te mostramos muestras y te aconsejamos.',
    },
  ];
  return (
    <fieldset
      class="q-group"
      id={fieldId(field)}
      aria-describedby={[hintId, error ? errorId(field) : '']
        .filter(Boolean)
        .join(' ')}
    >
      <legend class="q-label q-label-big">¿De qué color la quieres?</legend>
      <p class="q-hint" id={hintId}>
        {wood ? `Así se ve sobre ${lowerFirst(wood.name)}. ` : ''}
        <strong>Es una simulación.</strong> Pide la muestra.
      </p>
      <div
        class={['q-tones', error ? 'q-choices-invalid' : ''].join(' ')}
        style={wood?.toneWood}
      >
        {options.map((option) => (
          <label key={option.value} class="q-tone">
            <ToneBoard tone={option.tone} />
            <span class="q-tone-pick">
              <input
                type="radio"
                name="cotizar-tono"
                value={option.value}
                checked={option.value === value}
                onChange={() => onChange(option.value)}
              />
              <span class="q-choice-name">{option.label}</span>
            </span>
            <span class="q-choice-description">{option.description}</span>
          </label>
        ))}
      </div>
      <FieldError field={field} message={error} />
    </fieldset>
  );
}

const lowerFirst = (text: string) =>
  text.charAt(0).toLowerCase() + text.slice(1);

/** How many: big − and + buttons around the number. */
function Quantity({
  value,
  error,
  onInput,
}: {
  value: string;
  error: string | undefined;
  onInput: (value: string) => void;
}) {
  const current = /^\d+$/.test(value.trim()) ? Number(value) : 0;
  const step = (delta: number) =>
    onInput(String(Math.min(20, Math.max(1, current + delta))));
  return (
    <div class="q-field">
      <label htmlFor={fieldId('quantity')} class="q-label q-label-big">
        Cantidad
      </label>
      <div class="q-quantity">
        <button
          type="button"
          class="q-quantity-button"
          aria-label="Quitar una unidad"
          disabled={current <= 1}
          onClick={() => step(-1)}
        >
          −
        </button>
        <input
          id={fieldId('quantity')}
          name="quantity"
          autoComplete="off"
          class={
            error
              ? 'q-input q-quantity-input q-input-invalid'
              : 'q-input q-quantity-input'
          }
          type="text"
          inputMode="numeric"
          {...enterMovesOn(undefined)}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId('quantity') : undefined}
          onInput={(event) => onInput(event.currentTarget.value)}
        />
        <button
          type="button"
          class="q-quantity-button"
          aria-label="Agregar una unidad"
          disabled={current >= 20}
          onClick={() => step(1)}
        >
          +
        </button>
      </div>
      <FieldError field="quantity" message={error} />
    </div>
  );
}

// ── Step 1: the piece ────────────────────────────────────────────────────────

/** The name and, when the sizes say it, the seats: "6 u 8 puestos" (D-54). */
function PieceName({ piece }: { piece: QuoteFormPiece }) {
  const seats = seatingLabel(piece);
  if (!seats) return <span class="q-choice-name">{piece.name}</span>;
  return (
    <span class="q-choice-text">
      <span class="q-choice-name">{piece.name}</span>
      <span class="q-choice-description">{seats}</span>
    </span>
  );
}

const CUSTOM_NOTICE_ID = 'cotizar-aviso-a-medida';

function PieceStep({
  pieces,
  draft,
  error,
  onPiece,
  onCustom,
  description,
  notice,
}: {
  pieces: readonly QuoteFormPiece[];
  draft: QuoteDraft;
  error: string | undefined;
  onPiece: (piece: QuoteFormPiece) => void;
  onCustom: () => void;
  description: ReturnType<FieldPropsOf>;
  /** Came from "Otra medida": the project was chosen for the customer. */
  notice: boolean;
}) {
  const custom = draft.itemKind === 'custom';
  const byCategory = (id: CategoryId) =>
    pieces.filter((piece) => piece.category === id);
  return (
    <>
      <fieldset
        class="q-group q-group-first"
        id={fieldId('furnitureSlug')}
        aria-describedby={error ? errorId('furnitureSlug') : undefined}
      >
        <legend class="q-label q-label-big">¿Qué quieres cotizar?</legend>
        {CATEGORIES.map((category) => (
          <div
            key={category.id}
            class="q-category"
            role="group"
            aria-labelledby={`cotizar-categoria-${category.id}`}
          >
            <p class="q-category-title" id={`cotizar-categoria-${category.id}`}>
              {category.name}
            </p>
            <div class="q-choices q-choices-columns">
              {byCategory(category.id).map((piece) => (
                <label key={piece.slug} class="q-choice q-piece">
                  <input
                    type="radio"
                    name="cotizar-mueble"
                    value={piece.slug}
                    checked={!custom && draft.furnitureSlug === piece.slug}
                    onChange={() => onPiece(piece)}
                  />
                  <img
                    src={piece.thumb}
                    alt=""
                    width={72}
                    height={54}
                    loading="lazy"
                    decoding="async"
                    class="q-piece-image"
                  />
                  <PieceName piece={piece} />
                </label>
              ))}
            </div>
          </div>
        ))}
        <div
          class="q-category q-step-custom"
          role="group"
          aria-labelledby="cotizar-categoria-a-medida"
        >
          <p class="q-category-title" id="cotizar-categoria-a-medida">
            A medida
          </p>
          <div class="q-choices">
            <label class="q-choice">
              <input
                type="radio"
                name="cotizar-mueble"
                value={CUSTOM_VALUE}
                checked={custom}
                onChange={onCustom}
              />
              <span class="q-choice-text">
                <span class="q-choice-name">Un proyecto a medida</span>
                <span class="q-choice-description">
                  Cocina, clóset, puerta u otro mueble que no está en el
                  catálogo.
                </span>
              </span>
            </label>
          </div>
        </div>
        <FieldError field="furnitureSlug" message={error} />
      </fieldset>
      {custom && notice && (
        <p class="q-notice-box" id={CUSTOM_NOTICE_ID} tabIndex={-1}>
          Elegiste un proyecto a medida. Revisa lo que escribimos y agrega lo
          que falte.
        </p>
      )}
      {custom && (
        <TextField
          {...description}
          label="Cuéntanos qué necesitas"
          hint="Qué mueble es, para qué espacio y cualquier detalle. Por ejemplo: clóset de tres cuerpos con puertas corredizas para la alcoba principal."
          multiline
        />
      )}
    </>
  );
}

// ── "Tu pedido": what is chosen so far (desktop) ────────────────────────────

const PENDING = 'Falta elegir';

function OrderSummary({
  draft,
  piece,
  custom,
  finishAsked,
}: {
  draft: QuoteDraft;
  piece: QuoteFormPiece | undefined;
  custom: boolean;
  /** Step 3 was reached: an empty tone or protection is a choice. */
  finishAsked: boolean;
}) {
  const toDefine = custom ? 'Por definir' : PENDING;
  const size = piece?.sizes.find((item) => item.label === draft.sizeLabel);
  const dimensions =
    draft.sizeKind === 'custom' ? typedDimensions(draft) : size;
  const delivery = isDeliveryId(draft.delivery)
    ? getDeliveryOption(draft.delivery)
    : undefined;
  const rows: { key: string; value: ComponentChildren; pending?: boolean }[] = [
    {
      key: 'Mueble',
      value: custom ? 'Proyecto a medida' : (piece?.name ?? PENDING),
      pending: !custom && !piece,
    },
    {
      key: 'Madera',
      value: isWoodId(draft.wood) ? getWood(draft.wood).name : toDefine,
      pending: !isWoodId(draft.wood),
    },
    {
      key: custom ? 'Medidas' : 'Tamaño',
      value: dimensions ? (
        <>
          {draft.sizeKind === 'standard' && size ? `${size.label} ` : ''}
          <span class="q-summary-figures font-figures">
            {formatDimensions(dimensions)}
          </span>
        </>
      ) : draft.sizeKind === 'custom' && draft.measureAdvice ? (
        // Help with the measures (D-50): the workshop defines them.
        'A medida, por definir'
      ) : (
        toDefine
      ),
      pending:
        !dimensions && !(draft.sizeKind === 'custom' && draft.measureAdvice),
    },
    // Empty is "No sé, recomiéndenme" once step 3 asked for it (D-51).
    {
      key: 'Tono',
      value: isToneId(draft.tone)
        ? getTone(draft.tone).name
        : finishAsked
          ? RECOMMEND
          : PENDING,
      pending: !isToneId(draft.tone) && !finishAsked,
    },
    {
      key: 'Protección',
      value: isProtectionId(draft.protection)
        ? getProtection(draft.protection).name
        : finishAsked
          ? RECOMMEND
          : PENDING,
      pending: !isProtectionId(draft.protection) && !finishAsked,
    },
    ...(piece?.upholstered
      ? [
          {
            key: 'Tela',
            value: isFabricId(draft.fabric)
              ? getFabric(draft.fabric).name
              : 'Por definir',
            pending: !isFabricId(draft.fabric),
          },
        ]
      : []),
    { key: 'Cantidad', value: draft.quantity.trim() || PENDING },
    {
      key: 'Entrega',
      value: delivery
        ? delivery.kind === 'ask-place' && draft.deliveryPlace.trim()
          ? draft.deliveryPlace.trim()
          : delivery.name
        : PENDING,
      pending: !delivery,
    },
    ...(piece && isWoodId(draft.wood)
      ? [
          {
            key: 'Precio en la página',
            value: capitalize(formatPriceFrom(getPriceFrom(piece, draft.wood))),
          },
        ]
      : []),
  ];
  return (
    <aside class="q-summary" aria-labelledby="cotizar-resumen">
      <p class="q-summary-title" id="cotizar-resumen">
        Tu pedido
      </p>
      {piece && (
        <img
          src={piece.photo}
          alt=""
          width={320}
          height={240}
          class="q-summary-photo"
        />
      )}
      <dl>
        {rows.map((row) => (
          <div key={row.key}>
            <dt>{row.key}</dt>
            <dd class={row.pending ? 'q-summary-pending' : undefined}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// ── Step 5: the order note ───────────────────────────────────────────────────

/** WhatsApp shows *text* in bold; the note does the same. */
function boldParts(line: string): ComponentChildren {
  return line
    .split(/(\*[^*]+\*)/)
    .map((part, index) =>
      part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
        <strong key={index}>{part.slice(1, -1)}</strong>
      ) : (
        part
      ),
    );
}

function Review({
  message,
  onSend,
  onEdit,
}: {
  message: string;
  onSend: () => void;
  onEdit: (step: QuoteStep) => void;
}) {
  return (
    <>
      <p class="q-help">
        Este es el mensaje que le llega al taller por WhatsApp. Si algo no está
        bien, cámbialo antes de enviarlo.
      </p>
      <div class="q-review">
        <article class="q-note" aria-labelledby="cotizar-nota">
          <header class="q-note-head">
            <h3 id="cotizar-nota" class="q-note-title">
              Nota de pedido
            </h3>
            <span class="q-note-shop">Formón, taller de muebles</span>
          </header>
          <div class="q-note-body">
            {message
              .split('\n')
              .map((line, index) =>
                line === '' ? (
                  <br key={index} />
                ) : (
                  <p key={index}>{boldParts(line)}</p>
                ),
              )}
          </div>
        </article>
        <div class="q-review-side">
          <button
            type="button"
            class="q-btn q-btn-primary q-btn-send"
            onClick={onSend}
          >
            <WhatsAppIcon />
            Enviar pedido por WhatsApp
          </button>
          <p class="q-hint q-send-hint">
            Se abre WhatsApp con el mensaje listo. Tú eliges el chat y lo
            envías.
          </p>
          <ul class="q-edit">
            {([1, 2, 3, 4] as const).map((step) => (
              <li key={step}>
                <button
                  type="button"
                  class="q-link"
                  onClick={() => onEdit(step)}
                >
                  {EDIT_LABELS[step]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

/** The WhatsApp mark (Simple Icons, CREDITOS.md), drawn in white. */
function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
