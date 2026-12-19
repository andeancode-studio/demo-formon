import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { agency } from '../../src/agency/config';

/**
 * Privacy guard (D-77, AGENCIA-TEXTOS.md §6.1): the notice says that what
 * the visitor writes never leaves the browser. This test fails if code in
 * src/ starts sending data, so the notice and the code never disagree.
 * The only third-party script is Cloudflare Web Analytics, loaded by URL in
 * Analytics.astro and described in the notice.
 */

const SRC_DIR = join(import.meta.dirname, '../../src');
const CODE_FILE = /\.(ts|tsx|astro|js|mjs)$/;
const TEST_FILE = /\.test\.ts$/;

const SENDERS: readonly RegExp[] = [
  /\bfetch\s*\(/,
  /\bsendBeacon\b/,
  /\bXMLHttpRequest\b/,
  /\bWebSocket\b/,
  /\bEventSource\b/,
];

function stripComments(source: string): string {
  return source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

/** The senders found in `source` (empty = OK). */
function findSenders(source: string): string[] {
  const code = stripComments(source);
  return SENDERS.filter((pattern) => pattern.test(code)).map(String);
}

function listCodeFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return listCodeFiles(path);
    return CODE_FILE.test(entry.name) && !TEST_FILE.test(entry.name)
      ? [path]
      : [];
  });
}

describe('privacy guard (D-77)', () => {
  it('detects every way of sending data', () => {
    expect(findSenders('await fetch("/x")')).toHaveLength(1);
    expect(findSenders('navigator.sendBeacon(url, body)')).toHaveLength(1);
    expect(findSenders('new XMLHttpRequest()')).toHaveLength(1);
    expect(findSenders('new WebSocket(url)')).toHaveLength(1);
    expect(findSenders('new EventSource(url)')).toHaveLength(1);
    expect(findSenders('fetch("https://example.com")')).toHaveLength(1);
  });

  it('ignores comments', () => {
    expect(findSenders('// no fetch() here\n/* nor sendBeacon */')).toEqual([]);
    expect(findSenders('<!-- WebSocket -->')).toEqual([]);
  });

  it('finds no code in src/ that sends data', () => {
    const files = listCodeFiles(SRC_DIR);
    expect(files.length).toBeGreaterThan(0);
    const violations = files.flatMap((file) =>
      findSenders(readFileSync(file, 'utf8')).map(
        (sender) => `${relative(SRC_DIR, file)}: ${sender}`,
      ),
    );
    expect(violations).toEqual([]);
  });

  it('has no tracking endpoint while the notice says nothing is sent', () => {
    expect(agency.tracking.endpoint).toBeNull();
  });
});
