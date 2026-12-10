/**
 * robots.txt. Production allows crawling and points to the sitemap. Any other build (previews on
 * *.pages.dev) disallows everything, on top of the noindex meta tag and X-Robots-Tag header.
 */
import type { APIRoute } from 'astro';
import { site } from '../config/site';

export const GET: APIRoute = () => {
  const production = process.env['SITE_ENV'] === 'production';
  const body = production
    ? `User-agent: *\nAllow: /\nDisallow: /dev/\nDisallow: /styleguide\n\nSitemap: ${site.url}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
