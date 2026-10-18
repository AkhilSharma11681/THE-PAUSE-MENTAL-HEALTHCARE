import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Prevent any external network calls during tests
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
      route.abort();
    } else {
      route.continue();
    }
  });
});

test('keyboard navigation on "/" shows visible focus indicator on focused elements', async ({
  page,
}) => {
  await page.goto('/');

  let focusedElementsCount = 0;

  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');

    const focusIndicator = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el === document.documentElement) {
        return { isPageBody: true };
      }

      const style = window.getComputedStyle(el);
      const outlineWidth = parseFloat(style.outlineWidth) || 0;
      const outlineStyle = style.outlineStyle;
      const boxShadow = style.boxShadow;

      const hasVisibleOutline = outlineStyle !== 'none' && outlineWidth > 0;
      const hasVisibleRing = Boolean(boxShadow && boxShadow !== 'none');

      return {
        isPageBody: false,
        tagName: el.tagName,
        outerHTML: el.outerHTML,
        outlineWidth,
        outlineStyle,
        boxShadow,
        hasVisibleIndicator: hasVisibleOutline || hasVisibleRing,
      };
    });

    if (focusIndicator.isPageBody) {
      // Focus cycled back or moved out of page content
      continue;
    }

    focusedElementsCount++;

    expect(
      focusIndicator.hasVisibleIndicator,
      `Focused element ${focusIndicator.outerHTML} lacks a visible focus indicator (outlineWidth: ${focusIndicator.outlineWidth}, outlineStyle: ${focusIndicator.outlineStyle}, boxShadow: ${focusIndicator.boxShadow})`
    ).toBe(true);
  }

  expect(
    focusedElementsCount,
    'Expected at least one interactive element to receive focus on "/"'
  ).toBeGreaterThan(0);
});
