import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compactScript } from './compact-script';

describe('compactScript', () => {
  it('drops comment lines, comment blocks, blank lines and indentation', () => {
    const source = [
      '// @ts-check',
      '/*',
      ' * What it does.',
      ' */',
      '(() => {',
      '  /** @param {string} url */',
      '  const a = 1;',
      '',
      '  /* one line */',
      '  return a;',
      '})();',
    ].join('\r\n');
    expect(compactScript(source)).toBe(
      ['(() => {', 'const a = 1;', 'return a;', '})();'].join('\n'),
    );
  });

  it('keeps a line with code after its comment (a JSDoc type cast)', () => {
    expect(
      compactScript('  /** @type {HTMLElement} */ (mark).dataset.vtMark,'),
    ).toBe('/** @type {HTMLElement} */ (mark).dataset.vtMark,');
  });

  it('keeps code that only looks like a comment further in the line', () => {
    expect(compactScript("const url = 'https://a.b'; // note")).toBe(
      "const url = 'https://a.b'; // note",
    );
  });

  it('leaves page-transitions.js valid and much smaller', () => {
    const source = readFileSync(
      new URL('./page-transitions.js', import.meta.url),
      'utf8',
    );
    const compact = compactScript(source);
    // Throws if the result is not valid JavaScript.
    expect(() => new Function(compact)).not.toThrow();
    expect(compact.length).toBeLessThan(source.length * 0.6);
    expect(compact).toContain("'pagereveal'");
    // Every line of code is still there: only comments and blanks go.
    const code = source
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /[\w)\]}]/.test(line.replace(/\/\*.*?\*\//g, '')))
      .filter((line) => !line.startsWith('//') && !line.startsWith('*'));
    for (const line of code) expect(compact).toContain(line);
  });
});
