/**
 * The CSP hash of an inline script or style (D-85). Astro hashes what it
 * processes, but not what carries `is:inline`: those components pass their
 * exact text here and add the hash with `Astro.csp.insertScriptHash` or
 * `insertStyleHash`. Runs only at build time (Node), never in the browser.
 */
import { createHash } from 'node:crypto';

export function cspHash(content: string): `sha256-${string}` {
  return `sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}`;
}
