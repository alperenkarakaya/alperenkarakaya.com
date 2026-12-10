/**
 * Open Graph images: one 1200x630 PNG per public route, in public/og/<slug>.png, plus
 * public/apple-touch-icon.png. Rendered with the installed Playwright Chromium from the built
 * pages themselves (the site's own fonts, colours and trace), so no image library is needed and
 * nothing extra runs on the host. Run after a build; commit the PNGs, then rebuild:
 *   npm run build && npm run og && npm run build
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { tracePath } from '../src/lib/trace.ts';

const PORT = 4346;
const OUT = 'public/og';
const HOST = 'alperenkarakaya.com';

if (!existsSync('dist/sitemap.xml')) {
  console.error('og: dist/sitemap.xml not found. Run `npm run build` first.');
  process.exit(1);
}
const paths = [
  ...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)?<\/loc>/g),
].map((m) => m[1] || '/');
const profile = readFileSync('src/content/profile.yaml', 'utf8');
const field = (key) =>
  (profile.match(new RegExp(`^\\s+${key}: (.+)$`, 'm'))?.[1] ?? '').replace(/^['"]|['"]$/g, '');
const name = field('name');
const headline = field('headline');
const heroLine = field('line');
const cvSummary = field('cvSummary');
const [cvFirst, ...cvRest] = cvSummary.split(/(?<=\.)\s+/);
const intro = (profile.match(/^\s+intro:\s*\n\s+- (.+)$/m)?.[1] ?? '').replace(/^['"]|['"]$/g, '');
const slugOf = (p) => (p === '/' ? 'home' : p.replace(/^\//, '').replaceAll('/', '-'));

const CSS = `
  html, body { margin: 0; }
  body > :not(.og) { display: none !important; }
  .og {
    box-sizing: border-box; width: 1200px; height: 630px; padding: 64px 72px 56px;
    display: grid; grid-template-rows: auto 1fr auto auto; gap: 0;
    background-color: var(--bg); color: var(--ink);
    background-image: linear-gradient(var(--grid) 1px, transparent 1px),
      linear-gradient(90deg, var(--grid) 1px, transparent 1px);
    background-size: 48px 48px; background-position: -1px -1px;
  }
  .og__top { display: flex; justify-content: space-between; font: 500 22px/1 var(--font-mono); color: var(--ink-muted); }
  .og__kicker { color: var(--accent-text); }
  .og__main { align-self: center; display: grid; gap: 22px; max-width: 980px; }
  .og__title { margin: 0; font: 700 var(--og-size, 92px)/1.02 var(--font-display); letter-spacing: -0.02em; }
  .og__sub { margin: 0; font: 400 32px/1.35 var(--font-text); color: var(--ink-muted);
    display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .og__trace { width: 100%; height: 72px; margin-bottom: 18px; }
  .og__trace path { fill: none; stroke: var(--accent); stroke-width: 3; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .og__foot { display: flex; justify-content: space-between; align-items: baseline; border-top: 1px solid var(--line-strong); padding-top: 20px; }
  .og__name { font: 700 30px/1 var(--font-display); }
  .og__headline { font: 500 24px/1 var(--font-mono); color: var(--ink-muted); }
`;

const server = spawn(`npx astro preview --port ${PORT}`, { shell: true, stdio: 'ignore' });
try {
  const base = `http://localhost:${PORT}`;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base)).ok) break;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  });

  for (const path of paths) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    const info = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim() ?? '',
      lead: document.querySelector('main .lead')?.textContent?.trim() ?? '',
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
    }));
    // Each card says something the footer (name, headline) doesn't.
    const card =
      path === '/'
        ? { kicker: 'Portfolio', title: heroLine, sub: intro }
        : path.startsWith('/projects/')
          ? { kicker: 'Case study', title: info.h1, sub: info.description }
          : path === '/cv'
            ? { kicker: 'CV', title: cvFirst ?? info.h1, sub: cvRest.join(' ') }
            : path === '/about'
              ? { kicker: info.h1, title: info.lead || info.h1, sub: intro }
              : { kicker: info.h1, title: info.lead || info.h1, sub: '' };
    await page.evaluate(
      ({ card, css, trace, url, name, headline }) => {
        document.documentElement.dataset.theme = 'dark';
        const style = document.createElement('style');
        style.textContent = css;
        document.head.append(style);
        const og = document.createElement('div');
        og.className = 'og';
        og.innerHTML = `
          <div class="og__top"><span class="og__kicker"></span><span class="og__url"></span></div>
          <div class="og__main"><h1 class="og__title"></h1><p class="og__sub"></p></div>
          <svg class="og__trace" viewBox="0 0 1000 96" preserveAspectRatio="none"><path d="${trace}"/></svg>
          <div class="og__foot"><span class="og__name"></span><span class="og__headline"></span></div>`;
        const set = (sel, text) => (og.querySelector(sel).textContent = text);
        set('.og__kicker', card.kicker);
        set('.og__url', url);
        set('.og__title', card.title);
        set('.og__sub', card.sub);
        set('.og__name', name);
        set('.og__headline', headline);
        if (card.title.length > 26)
          og.style.setProperty(
            '--og-size',
            card.title.length > 70 ? '62px' : card.title.length > 44 ? '68px' : '76px',
          );
        document.body.append(og);
      },
      {
        card,
        css: CSS,
        trace: tracePath(1000, 96),
        url: `${HOST}${path === '/' ? '' : path}`,
        name,
        headline,
      },
    );
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${OUT}/${slugOf(path)}.png` });
    console.log(`og: ${OUT}/${slugOf(path)}.png`);
  }

  // Home-screen icon: the favicon on the dark background.
  const icon = await browser.newPage({ viewport: { width: 180, height: 180 }, colorScheme: 'dark' });
  await icon.goto(base + '/');
  await icon.evaluate(() => {
    document.documentElement.dataset.theme = 'dark';
    document.body.innerHTML =
      '<img src="/favicon.svg" alt="" style="position:fixed;inset:24px;width:132px;height:132px">';
    document.body.style.cssText = 'margin:0;background:var(--bg)';
  });
  await icon.waitForLoadState('networkidle');
  await icon.screenshot({ path: 'public/apple-touch-icon.png' });
  console.log('og: public/apple-touch-icon.png');
  await browser.close();
} finally {
  if (process.platform === 'win32')
    spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  else server.kill();
}
