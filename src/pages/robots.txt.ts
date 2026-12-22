/**
 * robots.txt (D-86). Formón is a fictitious business: search engines stay
 * out, but the crawlers of link previews (WhatsApp, Facebook, X, LinkedIn,
 * Slack, Telegram) still come in, so a shared link shows its card. Google
 * and Bing come in too, unlike Musgo: a crawler kept out by robots.txt never
 * reads the `noindex` of the pages and may still list a linked URL.
 */
import type { APIRoute } from 'astro';
import { buildRobotsTxt } from '../domain/robots';

export const GET: APIRoute = ({ site }) =>
  new Response(buildRobotsTxt(site), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
