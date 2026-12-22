/**
 * Shrinks a script that goes inline in the <head> (page-transitions.js):
 * Astro does not minify `is:inline` scripts, and that one is mostly
 * comments, sent before the content of every page. It drops the lines that
 * are only a comment, the empty lines and the indentation.
 *
 * Not a minifier: it relies on the file's own rule that a comment always
 * starts its line (`//`, or a `/*` block that ends with its own line). A
 * comment after code stays, and so does a line with code after its
 * comment (a JSDoc type cast), which is harmless. Runs only at build time.
 */
export function compactScript(source: string): string {
  const kept: string[] = [];
  let inBlock = false;
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    if (inBlock) {
      inBlock = !line.includes('*/');
      continue;
    }
    if (line.startsWith('/*')) {
      const end = line.indexOf('*/');
      inBlock = end === -1;
      // A type cast is a comment before code, "/** @type {X} */ (a).b":
      // the line stays.
      if (end === -1 || line.slice(end + 2).trim() === '') continue;
    }
    if (line === '' || line.startsWith('//')) continue;
    kept.push(line);
  }
  return kept.join('\n');
}
