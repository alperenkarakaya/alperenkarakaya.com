// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

/**
 * Self-hosted variable fonts (OFL), served from the installed @fontsource-variable
 * packages. Each family is split into Latin + Latin-Ext so Turkish (ğ ş İ) works
 * without making English pages download the extended glyphs.
 */
const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

/**
 * @param {string} pkg  package folder under @fontsource-variable
 * @param {string} file file stem, e.g. "jetbrains-mono" -> jetbrains-mono-latin-wght-normal.woff2
 * @param {string} axis axis part of the file name
 * @param {string} weight variable weight range
 * @param {'normal' | 'italic'} style
 */
const variants = (pkg, file, axis, weight, style = 'normal') => [
  {
    src: [`./node_modules/@fontsource-variable/${pkg}/files/${file}-latin-${axis}-${style}.woff2`],
    weight,
    style,
    unicodeRange: /** @type {[string]} */ ([LATIN]),
  },
  {
    src: [`./node_modules/@fontsource-variable/${pkg}/files/${file}-latin-ext-${axis}-${style}.woff2`],
    weight,
    style,
    unicodeRange: /** @type {[string]} */ ([LATIN_EXT]),
  },
];

// https://astro.build/config
export default defineConfig({
  site: 'https://alperenkarakaya.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  devToolbar: { enabled: false },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Bricolage Grotesque',
      cssVariable: '--font-bricolage',
      fallbacks: ['Arial', 'sans-serif'],
      display: 'swap',
      options: {
        // opsz axis file: gives Bricolage its large-size character (ink traps, tighter fit).
        variants: /** @type {any} */ (
          variants('bricolage-grotesque', 'bricolage-grotesque', 'opsz', '200 800')
        ),
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Funnel Display',
      cssVariable: '--font-funnel',
      fallbacks: ['Arial', 'sans-serif'],
      display: 'swap',
      options: {
        variants: /** @type {any} */ (variants('funnel-display', 'funnel-display', 'wght', '300 800')),
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Atkinson Hyperlegible Next',
      cssVariable: '--font-atkinson',
      fallbacks: ['Arial', 'sans-serif'],
      display: 'swap',
      options: {
        variants: /** @type {any} */ ([
          ...variants('atkinson-hyperlegible-next', 'atkinson-hyperlegible-next', 'wght', '200 800'),
          ...variants(
            'atkinson-hyperlegible-next',
            'atkinson-hyperlegible-next',
            'wght',
            '200 800',
            'italic',
          ),
        ]),
      },
    },
    {
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains',
      fallbacks: ['Courier New', 'monospace'],
      display: 'swap',
      options: {
        variants: /** @type {any} */ (variants('jetbrains-mono', 'jetbrains-mono', 'wght', '100 800')),
      },
    },
  ],
});
