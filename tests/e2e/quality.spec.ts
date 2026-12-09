import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PAGES, SCHEMES } from '../pages';

for (const page of PAGES) {
  for (const scheme of SCHEMES) {
    test(`${page.name} (${scheme}): no axe violations (WCAG 2.2 AA)`, async ({ browser }) => {
      const ctx = await browser.newContext({ colorScheme: scheme });
      const p = await ctx.newPage();
      await p.goto(page.path);
      const results = await new AxeBuilder({ page: p })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual(
        [],
      );
      await ctx.close();
    });
  }

  test(`${page.name}: no console errors, no horizontal scroll at 320px`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 800 } });
    const p = await ctx.newPage();
    const errors: string[] = [];
    p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(page.path);
    await p.evaluate(() => document.fonts.ready);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test(`${page.name}: cumulative layout shift is ~0`, async ({ page: p }) => {
    await p.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await p.goto(page.path);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(500);
    const cls = await p.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.01);
  });
}

test('theme toggle cycles system -> light -> dark and persists', async ({ page: p }) => {
  await p.goto('/');
  const btn = p.locator('[data-theme-toggle]');
  await expect(btn).toHaveAttribute('data-mode', 'system');
  await btn.click();
  await expect(p.locator('html')).toHaveAttribute('data-theme', 'light');
  await btn.click();
  await expect(p.locator('html')).toHaveAttribute('data-theme', 'dark');
  await p.reload();
  await expect(p.locator('html')).toHaveAttribute('data-theme', 'dark');
  await btn.click();
  await expect(p.locator('html')).not.toHaveAttribute('data-theme', /.+/);
});

test('skip link is first in tab order and moves focus to main', async ({ page: p }) => {
  await p.goto('/');
  await p.keyboard.press('Tab');
  await expect(p.locator('.skip-link')).toBeFocused();
  await p.keyboard.press('Enter');
  await expect(p.locator('#main')).toBeFocused();
});

test('non-production builds are not indexable', async ({ page }) => {
  for (const { path } of PAGES) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  }
});
