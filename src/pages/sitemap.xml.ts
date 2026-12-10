/**
 * sitemap.xml: public routes only (no /styleguide, /dev/*, 404). No dependency: the route list is
 * small and comes from the nav plus the projects collection.
 */
import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { getProjects } from '../lib/content';
import { urlFor } from '../lib/seo';

export const GET: APIRoute = async () => {
  const projects = await getProjects();
  const paths = ['/', ...site.nav.map((n) => n.href), ...projects.map((p) => `/projects/${p.id}`)];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((p) => `  <url><loc>${urlFor(p)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
