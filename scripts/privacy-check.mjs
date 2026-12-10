/**
 * Fails if the built site contains private data: the phone number from the private CV, or any term
 * from the private deny-list (one per line). Both live in content-source/private/ (git-ignored), so
 * nothing sensitive is ever written into the public repo. Without the private folder (e.g. in CI)
 * the check is skipped with a notice.
 *
 * Usage: node scripts/privacy-check.mjs [dir]   (default: dist)
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const PRIVATE = 'content-source/private';
const TEXT_EXT = new Set(['.html', '.xml', '.txt', '.json', '.js', '.css', '.svg', '.webmanifest']);

/** Phone numbers in the private CV, as regexes that allow any separators between digits. */
export function privatePatterns() {
  const patterns = [];
  const cv = join(PRIVATE, 'cv.md');
  if (existsSync(cv)) {
    const text = readFileSync(cv, 'utf8');
    for (const m of text.matchAll(/\+?\d[\d\s().-]{8,}\d/g)) {
      const digits = m[0].replace(/\D/g, '');
      if (digits.length < 10) continue;
      const core = digits.slice(-10); // match with or without the country code
      patterns.push({
        label: 'phone number from the private CV',
        re: new RegExp(core.split('').join('[\\s().-]*')),
      });
    }
  }
  const deny = join(PRIVATE, 'denylist.txt');
  if (existsSync(deny)) {
    for (const line of readFileSync(deny, 'utf8').split(/\r?\n/)) {
      const term = line.trim();
      if (!term || term.startsWith('#')) continue;
      const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      patterns.push({ label: 'a term from the private deny-list', re: new RegExp(`\\b${esc}\\b`, 'i') });
    }
  }
  return patterns;
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (TEXT_EXT.has(extname(p))) yield p;
  }
}

export function checkDir(dir) {
  const patterns = privatePatterns();
  if (!patterns.length) return { skipped: true, hits: [] };
  const hits = [];
  for (const file of walk(dir)) {
    const text = readFileSync(file, 'utf8');
    for (const { label, re } of patterns) if (re.test(text)) hits.push(`${file}: ${label}`);
  }
  return { skipped: false, hits };
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/').replace(/^\//, '')}`) {
  const dir = process.argv[2] ?? 'dist';
  const { skipped, hits } = checkDir(dir);
  if (skipped) console.log('privacy: no private sources found, check skipped.');
  else if (hits.length) {
    console.error(`privacy: private data found in the build:\n  ${hits.join('\n  ')}`);
    process.exit(1);
  } else console.log(`privacy: ${dir} is clean.`);
}
