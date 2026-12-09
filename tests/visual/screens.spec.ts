import { test } from '@playwright/test';
import { PAGES, WIDTHS, SCHEMES } from '../pages';

// Full-page screenshots for manual review: 375 / 768 / 1440 x light / dark.
for (const page of PAGES) {
  for (const width of WIDTHS) {
    for (const scheme of SCHEMES) {
      test(`${page.name} @${width} ${scheme}`, async ({ browser }) => {
        const ctx = await browser.newContext({
          viewport: { width, height: 900 },
          colorScheme: scheme,
          reducedMotion: 'reduce',
        });
        const p = await ctx.newPage();
        await p.goto(page.path);
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({
          path: `tests/visual/__screenshots__/${page.name}-${width}-${scheme}.png`,
          fullPage: true,
        });
        await ctx.close();
      });
    }
  }
}
