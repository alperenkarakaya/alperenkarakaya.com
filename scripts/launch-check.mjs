/**
 * Launch gate (Phase 8). Run after a production build:
 *   SITE_ENV=production npm run build && npm run launch:check
 * Fails on anything that must not go live. Every failure is listed, not just the first.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { checkDir } from './privacy-check.mjs';

const PDF = 'public/alperen-karakaya-cv.pdf';
const problems = [];
const ok = (msg) => console.log(`  ok    ${msg}`);
const fail = (msg) => {
  problems.push(msg);
  console.log(`  FAIL  ${msg}`);
};

/** Newest modification time under a folder. */
const newest = (dir) =>
  readdirSync(dir).reduce((m, f) => {
    const p = join(dir, f);
    const s = statSync(p);
    return Math.max(m, s.isDirectory() ? newest(p) : s.mtimeMs);
  }, 0);

console.log('Launch check');

// 1. Content: no TODO(alperen) markers, no draft copy.
const todo = spawnSync('node', ['scripts/content-todo.mjs'], {
  env: { ...process.env, STRICT_CONTENT: '1' },
  encoding: 'utf8',
});
const summary = (todo.stdout.match(/\d+ TODO\(alperen\) marker\(s\), \d+ draft block\(s\)/) ?? ['?'])[0];
if (todo.status === 0) ok('content: no TODO markers or draft copy');
else fail(`content: ${summary} (npm run content:todo lists them)`);

// 2. The CV PDF: exists, has no TODO text, and is newer than the content it was made from.
if (!existsSync(PDF)) fail(`${PDF} is missing (npm run build && npm run cv:pdf)`);
else {
  const doc = await getDocument({ data: new Uint8Array(readFileSync(PDF)), verbosity: 0 }).promise;
  let text = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    text += (await page.getTextContent()).items.map((it) => ('str' in it ? it.str : '')).join(' ') + '\n';
  }
  const hits = (text.match(/TODO/g) ?? []).length;
  if (hits) fail(`CV PDF contains "TODO" ${hits} time(s): close the TODOs, then regenerate it`);
  else ok(`CV PDF has no TODO text (${doc.numPages} pages)`);
  if (statSync(PDF).mtimeMs < newest('src/content'))
    fail('CV PDF is older than the content: regenerate it (npm run cv:pdf)');
  else ok('CV PDF is newer than the content');
}

// 3. The build: present, production, no private data, no dev pages.
if (!existsSync('dist/index.html')) fail('dist/ is missing: run SITE_ENV=production npm run build first');
else {
  const { skipped, hits } = checkDir('dist');
  if (hits.length) fail(`private data in the build:\n          ${hits.join('\n          ')}`);
  else if (skipped) fail('privacy check skipped (private sources not found on this machine)');
  else ok('no private data in the build');
  for (const dev of ['dist/styleguide.html', 'dist/dev/content.html']) {
    if (existsSync(dev)) fail(`${dev} must be removed before launch`);
    else ok(`${dev} is gone`);
  }
  if (readFileSync('dist/index.html', 'utf8').includes('name="robots" content="noindex'))
    fail('the build is not a production build (noindex present): SITE_ENV=production npm run build');
  else ok('production build (indexable)');
}

console.log(problems.length ? `\n${problems.length} problem(s). Not ready to launch.` : '\nReady to launch.');
process.exit(problems.length ? 1 : 0);
