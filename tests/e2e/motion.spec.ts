import { test, expect } from '@playwright/test';

test.describe('cross-probe', () => {
  test('keyboard focus on a skill highlights where it was used', async ({ page }) => {
    await page.goto('/');
    const aws = page.locator('#skills li[data-probe]', { hasText: /^AWS\s*Used in/ });
    const links = aws.locator('a');

    // Reach the row the keyboard way: focus the link before it, then Tab into the row.
    const prev = page.locator('#skills li[data-probe]', { hasText: 'Tailwind CSS' }).locator('a').last();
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
    const count = await links.count();
    for (let i = 2; i <= count; i++) await page.keyboard.press('Tab');
    await expect(page.locator('#skills li[data-probe]', { hasText: 'AWS Lambda' })).toHaveAttribute(
      'data-probe-source',
      '',
    );
    await expect(aws).not.toHaveAttribute('data-probe-source', '');
    await expect(page.locator('.seg[data-id="bsh"]')).toHaveAttribute('data-probed', '');
    await expect(page.locator('.seg[data-id="commencis-cloudcamp"]')).not.toHaveAttribute('data-probed', '');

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

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });

  test('everything is static and all information is still there', async ({ page }) => {
    await page.goto('/');

    // Hero: the static SVG trace stays; the canvas never takes over.
    await page.waitForTimeout(800);
    await expect(page.locator('.hero__svg')).toBeVisible();
    await expect(page.locator('.hero__canvas')).toBeHidden();

    // Journey: no sweep, traces fully drawn.
    const scope = page.locator('[data-scope]');
    await scope.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(scope).not.toHaveClass(/is-armed/);
    const offsets = await page
      .locator('.seg')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).strokeDashoffset));
    expect(offsets.every((o) => o === '0px' || o === '0')).toBe(true);

    // The measurement cursor still reports (it's information, not motion).
    const plot = await page.locator('[data-plot]').boundingBox();
    expect(plot).not.toBeNull();
    if (plot) await page.mouse.move(plot.x + plot.width * 0.6, plot.y + 10);
    await expect(page.locator('.readout__date')).toHaveText(/\w{3} \d{4}/);

    // Project rows: the trace shows on focus but does not flow.
    await page.locator('#p-kobi-assistant a').first().focus();
    const anim = await page
      .locator('#p-kobi-assistant')
      .evaluate((el) => getComputedStyle(el, '::after').animationName);
    expect(anim).toBe('none');

    // Theme toggle switches instantly.
    const before = await page.locator('html').getAttribute('data-theme');
    await page.locator('[data-theme-toggle]').first().click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', before ?? '__none__');

    // Copy email: label changes, no pulse.
    const btn = page.locator('#contact .copy-email__btn');
    await btn.click();
    await expect(btn).toHaveText('Copied');
    expect(await btn.evaluate((el) => getComputedStyle(el, '::after').animationName)).toBe('none');
  });
});

test('journey hover highlights one segment and clears on empty space', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.locator('[data-scope]').scrollIntoViewIfNeeded();
  const bsh = await page.locator('.hit[data-id="bsh"]').boundingBox();
  const plot = await page.locator('[data-plot]').boundingBox();
  expect(bsh && plot).toBeTruthy();
  if (!bsh || !plot) return;
  await page.mouse.move(bsh.x + bsh.width / 2, bsh.y + bsh.height / 2);
  await expect(page.locator('.seg[data-id="bsh"]')).toHaveAttribute('data-hover', '');
  expect(
    await page.locator('.seg[data-id="google"]').evaluate((el) => Number(getComputedStyle(el).opacity)),
  ).toBeLessThan(1);
  await page.mouse.move(plot.x + 140, bsh.y + bsh.height / 2, { steps: 5 });
  await expect(page.locator('[data-scope] [data-hover]')).toHaveCount(0);
  await expect(page.locator('.readout__date')).toHaveText(/\w{3} \d{4}|Earlier/);
});

test.describe('case-study diagram', () => {
  test('draws in when scrolled into view', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 500 });
    await page.goto('/projects/kobi-assistant');
    const canvas = page.locator('.diagram__wide .diagram__canvas');
    await expect(canvas).toHaveClass(/is-armed/);
    await expect(canvas).not.toHaveClass(/is-drawn/);
    await canvas.scrollIntoViewIfNeeded();
    await expect(canvas).toHaveClass(/is-drawn/);
  });

  test('narrow screens get the vertical layout, with readable type', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 600 });
    await page.goto('/projects/kobi-assistant');
    await expect(page.locator('.diagram__wide')).toBeHidden();
    const canvas = page.locator('.diagram__narrow .diagram__canvas');
    await expect(canvas).toHaveClass(/is-armed/);
    await canvas.scrollIntoViewIfNeeded();
    await expect(canvas).toHaveClass(/is-drawn/);
    // Rendered size of a box label: at least 12px on a 375px screen.
    const size = await page
      .locator('.diagram__narrow .dg-node__label')
      .first()
      .evaluate((el) => (el as SVGGraphicsElement).getBoundingClientRect().height);
    expect(size).toBeGreaterThanOrEqual(12);
  });

  test('is static under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 500 });
    await page.goto('/projects/kobi-assistant');
    await expect(page.locator('.diagram__wide .diagram__canvas')).not.toHaveClass(/is-armed/);
    await expect(page.locator('.diagram__wide .dg-node__label').first()).toBeVisible();
  });
});
