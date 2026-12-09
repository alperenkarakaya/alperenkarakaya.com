// Parses colour tokens from src/styles/tokens.css and checks WCAG 2.x contrast for both themes.
// Shared by `npm run contrast` (CI gate) and the /styleguide page (live report).
import { parse, wcagContrast, formatHex, converter } from 'culori';

const toRgb = converter('rgb');

/** @param {string} css */
export function parseTokens(css) {
  /** @type {Record<string, {light: string, dark: string}>} */
  const tokens = {};
  const re = /(--[\w-]+):\s*light-dark\(\s*(oklch\([^)]*\))\s*,\s*(oklch\([^)]*\))\s*\)/g;
  for (const m of css.matchAll(re)) tokens[m[1]] = { light: m[2], dark: m[3] };
  return tokens;
}

/** Composite a possibly translucent colour over an opaque background. */
function flatten(fg, bg) {
  const a = fg.alpha ?? 1;
  if (a >= 1) return fg;
  return {
    mode: 'rgb',
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
  };
}

/** [foreground, background, minimum ratio, what it is] */
export const PAIRS = [
  ['--ink', '--bg', 4.5, 'body text'],
  ['--ink', '--surface', 4.5, 'text on cards'],
  ['--ink', '--surface-sunken', 4.5, 'text on sunken panels'],
  ['--ink-muted', '--bg', 4.5, 'meta text'],
  ['--ink-muted', '--surface', 4.5, 'meta text on cards'],
  ['--accent-text', '--bg', 4.5, 'accent text'],
  ['--accent-text', '--surface', 4.5, 'accent text on cards'],
  ['--ink', '--accent-wash', 4.5, 'selected/hovered text'],
  ['--on-accent', '--accent', 4.5, 'text on accent fill'],
  ['--danger', '--bg', 4.5, 'error text'],
  ['--success', '--bg', 4.5, 'success text'],
  ['--accent', '--bg', 3, 'traces, active UI'],
  ['--accent-text', '--bg', 3, 'focus ring'],
  ['--line-strong', '--bg', 3, 'component borders'],
];

/** @param {string} css */
export function checkContrast(css) {
  const tokens = parseTokens(css);
  const results = [];
  for (const theme of /** @type {const} */ (['light', 'dark'])) {
    const bgBase = toRgb(parse(tokens['--bg'][theme]));
    for (const [fgName, bgName, min, use] of PAIRS) {
      const fgTok = tokens[fgName];
      const bgTok = tokens[bgName];
      if (!fgTok || !bgTok) {
        results.push({ theme, fg: fgName, bg: bgName, min, use, ratio: 0, pass: false, missing: true });
        continue;
      }
      const bg = flatten(toRgb(parse(bgTok[theme])), bgBase);
      const fg = flatten(toRgb(parse(fgTok[theme])), bg);
      const ratio = wcagContrast(fg, bg);
      results.push({
        theme,
        fg: fgName,
        bg: bgName,
        fgHex: formatHex(fg),
        bgHex: formatHex(bg),
        min,
        use,
        ratio: Math.round(ratio * 100) / 100,
        pass: ratio >= min,
      });
    }
  }
  return { tokens, results };
}
