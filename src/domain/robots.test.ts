import { describe, expect, it } from 'vitest';
import { buildRobotsTxt, NOINDEX_READERS, PREVIEW_CRAWLERS } from './robots';

const SITE = new URL('https://demo-formon.andeancode.workers.dev');

/** The groups of robots.txt: user agent → its single rule. */
function groups(text: string): Map<string, string> {
  const result = new Map<string, string>();
  for (const block of text.trim().split(/\n\n+/)) {
    const agent = /^User-agent: (.+)$/m.exec(block)?.[1];
    const rule = /^(Allow|Disallow): (.+)$/m.exec(block);
    if (agent && rule) result.set(agent, `${rule[1]} ${rule[2]}`);
  }
  return result;
}

describe('buildRobotsTxt (D-86)', () => {
  it('keeps everyone out by default', () => {
    expect(groups(buildRobotsTxt(SITE)).get('*')).toBe('Disallow /');
  });

  it('lets in the crawlers of link previews', () => {
    const rules = groups(buildRobotsTxt(SITE));
    for (const agent of PREVIEW_CRAWLERS) {
      expect(rules.get(agent)).toBe('Allow /');
    }
  });

  it('lets in Google and Bing so they read noindex', () => {
    const rules = groups(buildRobotsTxt(SITE));
    for (const agent of NOINDEX_READERS) {
      expect(rules.get(agent)).toBe('Allow /');
    }
  });

  it('points to the sitemap of the site, if there is one', () => {
    expect(buildRobotsTxt(SITE)).toContain(
      'Sitemap: https://demo-formon.andeancode.workers.dev/sitemap-index.xml',
    );
    expect(buildRobotsTxt(undefined)).not.toContain('Sitemap');
  });
});
