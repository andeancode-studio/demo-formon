/**
 * A tone painted over the grain of a wood (D-51): a small plank, like the
 * stain samples a workshop shows. The same plank goes in the piece page
 * ("Así se ve cada acabado") and in step 3 of the quote form.
 *
 * The plank paints its own layer (the tone); the wood comes from an
 * ancestor as CSS variables (`--tone-wood`, the texture, and
 * `--tone-wood-color`, its color), so the piece page can switch it with
 * `:has()` and no JavaScript, and the form with a prop. Plain markup, no
 * state: Astro renders it as HTML and the form hydrates it.
 */
import type { Tone, ToneTint } from '../../domain/catalog';
import './finish.css';

/** The CSS variables of a wood: its texture over its color. */
export function woodVariables(color: string, texture?: string): string {
  return texture
    ? `--tone-wood-color: ${color}; --tone-wood: url("${texture}")`
    : `--tone-wood-color: ${color}`;
}

/** The layer of a tone: a stain multiplies; the white is a veil on top. */
function tintVariables(tint: ToneTint): string {
  const percent = Math.round(tint.opacity * 100);
  const color =
    percent === 100
      ? tint.color
      : `color-mix(in srgb, ${tint.color} ${percent}%, transparent)`;
  return `--tone-layer: linear-gradient(${color}, ${color}); --tone-blend: ${tint.blend}`;
}

/**
 * The plank of a tone, or an empty dashed one for "No sé, recomiéndenme"
 * (`null`). Decorative: the name next to it says what it is.
 */
export default function ToneBoard({ tone }: { tone: Tone | null }) {
  if (tone === null) {
    return <span class="tone-board tone-board-open" aria-hidden="true" />;
  }
  return (
    <span
      class="tone-board"
      style={tone.tint ? tintVariables(tone.tint) : undefined}
      aria-hidden="true"
    />
  );
}
