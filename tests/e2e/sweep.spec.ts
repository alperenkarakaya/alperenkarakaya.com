import { test, expect } from '@playwright/test';
import { PAGES } from '../pages';

/** 320 -> 1920: no horizontal overflow on any route at any common width. */
const WIDTHS = [320, 375, 414, 600, 768, 1024, 1280, 1440, 1920];

for (const page of PAGES) {
  test(`${page.name}: no horizontal overflow from 320 to 1920px`, async ({ page: p }) => {
    await p.goto(page.path);
    for (const w of WIDTHS) {
      await p.setViewportSize({ width: w, height: 900 });
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${page.path} at ${w}px`).toBeLessThanOrEqual(0);
    }
  });
}
