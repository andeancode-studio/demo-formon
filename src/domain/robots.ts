/**
 * The text of robots.txt (D-86): everyone is kept out except the crawlers
 * of link previews and the two search engines that must read the
 * `noindex` of every page to drop the site from their index.
 */

/** Crawlers that build the card of a shared link (D-80). */
export const PREVIEW_CRAWLERS = [
  'WhatsApp',
  'facebookexternalhit',
  'Twitterbot',
  'LinkedInBot',
  'Slackbot',
  'TelegramBot',
] as const;

/** Allowed in only to read `noindex` and leave the site out of results. */
export const NOINDEX_READERS = ['Googlebot', 'Bingbot'] as const;

export function buildRobotsTxt(site: URL | undefined): string {
  const allowed = [...PREVIEW_CRAWLERS, ...NOINDEX_READERS]
    .map((agent) => `User-agent: ${agent}\nAllow: /\n`)
    .join('\n');
  const sitemap = site
    ? `\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`
    : '';
  return `${allowed}\nUser-agent: *\nDisallow: /\n${sitemap}`;
}
