// Lists every TODO(alperen) marker in content and config. Exit code is 0 (informational);
// set STRICT_CONTENT=1 to fail when any marker or draft copy remains (use before launch).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOTS = ['src/content', 'src/config'];
const MARK = 'TODO(alperen)';
const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

let todos = 0;
let drafts = 0;
for (const r of ROOTS) {
  for (const file of walk(join(root, r))) {
    if (!/\.(ya?ml|mdx?|json|ts)$/.test(file)) continue;
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      if (line.includes(MARK)) {
        todos++;
        const text = line
          .slice(line.indexOf(MARK) + MARK.length)
          .replace(/^[:\s]+/, '')
          .replace(/['"\]]+\s*$/, '');
        console.log(`${relative(root, file).replaceAll('\\', '/')}:${i + 1}  ${text}`);
      }
      if (/copyStatus:\s*draft/.test(line)) drafts++;
    });
  }
}
console.log(`\n${todos} TODO(alperen) marker(s), ${drafts} draft block(s).`);
if (process.env.STRICT_CONTENT === '1' && (todos || drafts)) process.exit(1);
