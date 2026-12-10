import { test, expect } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';

const SITE = 'https://alperenkarakaya.com';
const PUBLIC = [
  '/',
  '/projects',
  '/about',
  '/cv',
  '/projects/gks-credit-scoring',
  '/projects/kobi-assistant',
  '/projects/ai-text-generator',
  '/projects/partial-discharge-detector',
  '/projects/marketing-campaign-planner',
];

/** PNG width and height from the IHDR chunk. */
const pngSize = (file: string) => {
  const b = readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

test.describe('SEO and sharing', () => {
  for (const path of PUBLIC) {
    test(`${path}: title, description, canonical, OG image, JSON-LD`, async ({ page }) => {
      await page.goto(path);
      const head = page.locator('head');

      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);

      const description = (await head.locator('meta[name="description"]').getAttribute('content')) ?? '';
      expect(description.length, description).toBeGreaterThanOrEqual(50);
      expect(description.length, description).toBeLessThanOrEqual(200);

      const canonical = await head.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(path === '/' ? `${SITE}/` : `${SITE}${path}`);
      expect(await head.locator('meta[property="og:url"]').getAttribute('content')).toBe(canonical);

      const image = (await head.locator('meta[property="og:image"]').getAttribute('content')) ?? '';
      const file = `public${image.replace(SITE, '')}`;
      expect(existsSync(file), `${file} exists`).toBe(true);
      expect(pngSize(file)).toEqual({ w: 1200, h: 630 });
      expect(await head.locator('meta[name="twitter:card"]').getAttribute('content')).toBe(
        'summary_large_image',
      );

      const raw = await head.locator('script[type="application/ld+json"]').textContent();
      const ld = JSON.parse(raw ?? '') as { '@graph': { '@type': string | string[] }[] };
      expect(ld['@graph'].length).toBeGreaterThan(0);

      // Nothing unfinished or private in the head.
      const html = await head.innerHTML();
      expect(html).not.toContain('TODO');
      expect(html).not.toMatch(/telephone/i);
    });
  }

  test('every public page has its own title', async ({ page }) => {
    const titles: string[] = [];
    for (const path of PUBLIC) {
      await page.goto(path);
      titles.push(await page.title());
    }
    expect(new Set(titles).size).toBe(titles.length);
  });

  test('case studies are CreativeWork with an author and breadcrumbs', async ({ page }) => {
    await page.goto('/projects/kobi-assistant');
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '');
    const types = ld['@graph'].map((e: { '@type': string | string[] }) => [e['@type']].flat()).flat();
    expect(types).toEqual(expect.arrayContaining(['CreativeWork', 'BreadcrumbList']));
    const work = ld['@graph'][0];
    expect(work.author['@id']).toBe(`${SITE}/#person`);
    expect(work.codeRepository).toMatch(/^https:\/\/github\.com\//);
  });

  test('home carries the Person, without a phone number', async ({ page }) => {
    await page.goto('/');
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '');
    const person = ld['@graph'].find((e: { '@type': string }) => e['@type'] === 'Person');
    expect(person.name).toBe('Alperen Karakaya');
    expect(person.sameAs.length).toBeGreaterThan(0);
    expect(person.telephone).toBeUndefined();
  });

  test('sitemap lists the public routes only; previews disallow crawling', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    for (const p of PUBLIC) expect(sitemap).toContain(`<loc>${p === '/' ? `${SITE}/` : SITE + p}</loc>`);
    expect(sitemap).not.toMatch(/styleguide|\/dev\/|404/);
    expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
  });
});
