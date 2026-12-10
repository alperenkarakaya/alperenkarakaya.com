import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Wait until the island has hydrated (it registers the shortcut on mount). */
async function openWithKeys(page: Page) {
  const dialog = page.locator('dialog.palette');
  await expect(dialog).toBeAttached();
  await expect(async () => {
    await page.keyboard.press('Control+k');
    await expect(dialog).toHaveAttribute('open', '', { timeout: 500 });
  }).toPass();
  return dialog;
}

test.describe('command palette', () => {
  test('opens with Ctrl+K, traps focus, closes with Escape and restores focus', async ({ page }) => {
    await page.goto('/');
    const brand = page.locator('.brand');
    await brand.focus();
    const dialog = await openWithKeys(page);
    const input = dialog.getByRole('combobox');
    await expect(input).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(input).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toHaveAttribute('open', '');
    await expect(brand).toBeFocused();
  });

  test('the header button opens it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/about');
    await page.locator('[data-palette-open]').click();
    await expect(page.locator('dialog.palette')).toHaveAttribute('open', '');
  });

  test('search, arrow keys and Enter run a command', async ({ page }) => {
    await page.goto('/');
    const dialog = await openWithKeys(page);
    await dialog.getByRole('combobox').fill('kobi');
    const first = dialog.getByRole('option').first();
    await expect(first).toHaveText(/KOBI Assistant/);
    await expect(first).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/projects\/kobi-assistant$/);
  });

  test('sets the theme', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const dialog = await openWithKeys(page);
    await dialog.getByRole('combobox').fill('theme dark');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('[data-theme-toggle]')).toHaveAttribute('data-mode', 'dark');
  });

  test('gm is only listed for the exact query, and shows the toast', async ({ page }) => {
    await page.goto('/');
    const dialog = await openWithKeys(page);
    const input = dialog.getByRole('combobox');
    await input.fill('g');
    await expect(dialog.getByRole('option', { name: 'gm', exact: true })).toHaveCount(0);
    await input.fill('gm');
    await expect(dialog.getByRole('option', { name: 'gm', exact: true })).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-toast]')).toHaveText('gm. I started here.');
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`open palette has no axe violations (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto('/');
      await openWithKeys(page);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
