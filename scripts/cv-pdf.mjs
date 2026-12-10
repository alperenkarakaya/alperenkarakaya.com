/**
 * Generates the downloadable CV (public/alperen-karakaya-cv.pdf) from the built /cv page, using its
 * print stylesheet. Run after `npm run build`; commit the PDF and rebuild so it ships.
 *
 * Refuses to write the PDF if the build contains private data (see privacy-check.mjs), and warns
 * while TODO(alperen) markers are still on the page (fails with STRICT_CONTENT=1).
 */
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { checkDir } from './privacy-check.mjs';

const OUT = 'public/alperen-karakaya-cv.pdf';
const PORT = 4345;

if (!existsSync('dist/cv.html')) {
  console.error('cv:pdf: dist/cv.html not found. Run `npm run build` first.');
  process.exit(1);
}
const { skipped, hits } = checkDir('dist');
if (hits.length) {
  console.error(`cv:pdf: private data found in the build, no PDF written:\n  ${hits.join('\n  ')}`);
  process.exit(1);
}
if (skipped) console.warn('cv:pdf: private sources not found, privacy check skipped.');

const todos = (readFileSync('dist/cv.html', 'utf8').match(/TODO\(alperen\)/g) ?? []).length;
if (todos) {
  const msg = `cv:pdf: the CV still has ${todos} TODO(alperen) marker(s).`;
  if (process.env['STRICT_CONTENT'] === '1') {
    console.error(msg);
    process.exit(1);
  }
  console.warn(`${msg} The PDF will show them.`);
}

const server = spawn(`npx astro preview --port ${PORT}`, { shell: true, stdio: 'ignore' });
try {
  const url = `http://localhost:${PORT}/cv`;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(url)).ok) break;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: OUT, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  await browser.close();
  copyFileSync(OUT, 'dist/alperen-karakaya-cv.pdf');
  console.log(`cv:pdf: wrote ${OUT}`);
} finally {
  if (process.platform === 'win32')
    spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  else server.kill();
}
