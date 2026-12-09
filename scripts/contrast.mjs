// Fails (exit 1) if any token pair in tokens.css misses its WCAG AA target.
import { readFileSync } from 'node:fs';
import { checkContrast } from './contrast-lib.mjs';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const { results } = checkContrast(css);

let failed = 0;
for (const r of results) {
  const mark = r.pass ? 'ok  ' : 'FAIL';
  if (!r.pass) failed++;
  console.log(
    `${mark} ${r.theme.padEnd(5)} ${r.fg.padEnd(14)} on ${r.bg.padEnd(16)} ${String(r.ratio).padStart(5)} (min ${r.min})  ${r.use}`,
  );
}
console.log(failed ? `\n${failed} pair(s) below target.` : '\nAll pairs meet WCAG AA.');
process.exit(failed ? 1 : 0);
