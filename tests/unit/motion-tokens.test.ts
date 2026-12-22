import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EASING, MOTION_MS } from '../../src/domain/motion';

/**
 * The motion system (DISENO.md §6.1, D-95): the CSS and the JavaScript use
 * the same three durations and three curves, and nothing else in src/ sets
 * its own duration or curve.
 */

const SRC = join(import.meta.dirname, '../../src');
const css = readFileSync(join(SRC, 'styles/global.css'), 'utf8');

const token = (name: string) => {
  const match = new RegExp(`--${name}:\\s*([^;]+);`).exec(css);
  if (!match?.[1]) throw new Error(`global.css has no --${name}`);
  return match[1].trim();
};

const bezier = (points: readonly number[]) =>
  `cubic-bezier(${points.join(', ')})`;

describe('motion tokens', () => {
  it('has the same durations in the CSS and in motion.ts', () => {
    expect(token('motion-fast')).toBe(`${MOTION_MS.fast}ms`);
    expect(token('motion-base')).toBe(`${MOTION_MS.base}ms`);
    expect(token('motion-slow')).toBe(`${MOTION_MS.slow}ms`);
  });

  it('has the same curves in the CSS and in motion.ts', () => {
    expect(token('ease-out')).toBe(bezier(EASING.out));
    expect(token('ease-in-out')).toBe(bezier(EASING.inOut));
    expect(token('ease-in')).toBe(bezier(EASING.in));
  });
});

/** Every .css, .astro and .tsx file under src/. */
function styleFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return styleFiles(path);
    return /\.(css|astro|tsx)$/.test(name) ? [path] : [];
  });
}

// The home cover's orchestrated moment (D-64) keeps its own choreography.
const EXCEPTIONS = new Set(['components/home/HomeHero.astro']);

describe('motion in src/', () => {
  it('uses only the tokens for durations and curves', () => {
    const offenders = styleFiles(SRC)
      .map((file) => relative(SRC, file).replaceAll('\\', '/'))
      .filter((file) => !EXCEPTIONS.has(file))
      .flatMap((file) =>
        [
          ...readFileSync(join(SRC, file), 'utf8').matchAll(
            /(?:transition|animation)[\w-]*\s*:([^;{}]*)[;}]/g,
          ),
        ]
          .map((match) => (match[1] ?? '').replace(/var\(--[\w-]+\)/g, ''))
          // A literal duration (other than 0) or a curve of its own.
          .filter((value) =>
            /(?<![\d.])(?!0m?s\b)\d+m?s\b|\bease(-in|-out|-in-out)?\b|cubic-bezier/.test(
              value,
            ),
          )
          .map((value) => `${file}: ${value.replace(/\s+/g, ' ').trim()}`),
      );
    expect(offenders).toEqual([]);
  });
});
