import { test, expect } from '@playwright/test';

// Close-up of the typeface specimens, plus proof the self-hosted faces actually loaded.
for (const scheme of ['light', 'dark'] as const) {
  test(`typeface specimens (${scheme})`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1200 }, colorScheme: scheme });
    const p = await ctx.newPage();
    await p.goto('/styleguide');
    await p.evaluate(() => document.fonts.ready);
    const loaded = await p.evaluate(() =>
      [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
    );
    expect(loaded.some((f) => f.startsWith('Funnel Display'))).toBe(true);
    expect(loaded.some((f) => f.startsWith('Atkinson Hyperlegible Next'))).toBe(true);
    await p.locator('.faces').screenshot({ path: `tests/visual/__screenshots__/faces-${scheme}.png` });
    await ctx.close();
  });
}
