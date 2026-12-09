import { test, expect } from '@playwright/test';

test.describe('cross-probe', () => {
  test('keyboard focus on a skill highlights where it was used', async ({ page }) => {
    await page.goto('/');
    const aws = page.locator('#skills li[data-probe]', { hasText: 'AWS' });
    const links = aws.locator('a');

    // Reach the row the keyboard way: focus the link before it, then Tab into the row.
    const prev = page.locator('#skills li[data-probe]', { hasText: 'React / Next.js' }).locator('a').last();
    await prev.focus();
    await page.keyboard.press('Tab');
    await expect(links.first()).toBeFocused();

    await expect(page.locator('html')).toHaveAttribute('data-probing', '');
    await expect(aws).toHaveAttribute('data-probe-source', '');
    await expect(page.locator('.seg[data-id="bsh"]')).toHaveAttribute('data-probed', '');
    await expect(page.locator('.seg[data-id="commencis-cloudcamp"]')).toHaveAttribute('data-probed', '');
    await expect(page.locator('.journey__list a[data-id="bsh"]')).toHaveAttribute('data-probed', '');
    await expect(page.locator('.seg[data-id="google"]')).not.toHaveAttribute('data-probed', '');
    await expect(page.locator('#p-kobi-assistant')).not.toHaveAttribute('data-probed', '');

    // Moving within the row keeps the probe; leaving it moves the probe to the next skill.
    await page.keyboard.press('Tab');
    await expect(links.nth(1)).toBeFocused();
    await expect(page.locator('.seg[data-id="bsh"]')).toHaveAttribute('data-probed', '');
    await page.keyboard.press('Tab');
    await expect(page.locator('#skills li[data-probe]', { hasText: 'Azure' })).toHaveAttribute(
      'data-probe-source',
      '',
    );
    await expect(page.locator('.seg[data-id="microsoft"]')).toHaveAttribute('data-probed', '');
    await expect(page.locator('.seg[data-id="bsh"]')).not.toHaveAttribute('data-probed', '');

    // Leaving the skills clears everything.
    await page.locator('#contact a').first().focus();
    await expect(page.locator('html')).not.toHaveAttribute('data-probing', '');
    await expect(page.locator('[data-probed]')).toHaveCount(0);
  });

  test('a skill used only in projects highlights the project rows', async ({ page }) => {
    await page.goto('/');
    await page.locator('#skills li[data-probe]', { hasText: 'Gradio' }).locator('a').first().focus();
    await expect(page.locator('#p-partial-discharge-detector')).toHaveAttribute('data-probed', '');
    await expect(page.locator('#p-kobi-assistant')).not.toHaveAttribute('data-probed', '');
  });
});
