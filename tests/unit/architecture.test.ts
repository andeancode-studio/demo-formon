import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Architecture rule (ARQUITECTURA.md §4): src/domain/ is pure TypeScript.
 * It must not depend on Astro, Preact, the browser or other src/ folders.
 */

const DOMAIN_DIR = join(import.meta.dirname, '../../src/domain');

const FORBIDDEN_IMPORTS: readonly RegExp[] = [
  /^astro(:|\/|$)/, // astro, astro:content, astro/zod…
  /^@astrojs\//,
  /^preact(\/|$)/,
  /^\.\.\//, // leaving domain/ (e.g. ../data/…)
];

const BROWSER_GLOBALS =
  /\b(window|document|navigator|localStorage|sessionStorage)\s*\./;

const IMPORT_SPECIFIER =
  /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(?\s*['"]([^'"]+)['"]/g;

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

/** Returns the reasons why `source` breaks the domain rule (empty = OK). */
function findDomainViolations(source: string): string[] {
  const code = stripComments(source);
  const violations: string[] = [];

  for (const match of code.matchAll(IMPORT_SPECIFIER)) {
    const specifier = match[1] ?? match[2] ?? '';
    if (FORBIDDEN_IMPORTS.some((pattern) => pattern.test(specifier))) {
      violations.push(`import "${specifier}"`);
    }
  }

  const browserGlobal = BROWSER_GLOBALS.exec(code);
  if (browserGlobal) {
    violations.push(`browser global "${browserGlobal[1] ?? ''}"`);
  }

  return violations;
}

function listDomainFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.ts'))
    .filter((entry) => !entry.name.endsWith('.test.ts'))
    .map((entry) => join(entry.parentPath, entry.name));
}

describe('findDomainViolations', () => {
  it('accepts pure code and imports inside domain/', () => {
    const source = `
      import { formatCop } from './money';
      import type { Wood } from './catalog';
      // window.alert is only mentioned in a comment
      export const total = (n: number) => n * 2;
    `;
    expect(findDomainViolations(source)).toEqual([]);
  });

  it.each([
    [
      `import { getCollection } from 'astro:content';`,
      'import "astro:content"',
    ],
    [`import { z } from 'astro/zod';`, 'import "astro/zod"'],
    [`import { h } from 'preact';`, 'import "preact"'],
    [`import { useState } from 'preact/hooks';`, 'import "preact/hooks"'],
    [`import x from '@astrojs/preact';`, 'import "@astrojs/preact"'],
    [
      `export { a } from '../data/catalog-repository';`,
      'import "../data/catalog-repository"',
    ],
    [`const m = await import('astro:content');`, 'import "astro:content"'],
  ])('rejects %s', (source, expected) => {
    expect(findDomainViolations(source)).toEqual([expected]);
  });

  it('rejects browser globals', () => {
    expect(findDomainViolations('sessionStorage.setItem("r", code);')).toEqual([
      'browser global "sessionStorage"',
    ]);
  });
});

describe('src/domain/', () => {
  it('does not depend on Astro, Preact, the browser or other layers', () => {
    const violations = listDomainFiles(DOMAIN_DIR).flatMap((file) =>
      findDomainViolations(readFileSync(file, 'utf8')).map(
        (reason) => `${relative(DOMAIN_DIR, file)}: ${reason}`,
      ),
    );
    expect(violations).toEqual([]);
  });
});
