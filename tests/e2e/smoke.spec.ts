import { test, expect } from '@playwright/test';
import { ROUTES } from './routes';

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

for (const route of ROUTES) {
  test.describe(`Smoke test for ${route}`, () => {
    test(`page loads cleanly and meets requirements at current viewport`, async ({
      page,
    }, testInfo) => {
      const consoleErrorsAndWarnings: string[] = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error' || msg.type() === 'warning') {
          consoleErrorsAndWarnings.push(`[${msg.type()}] ${msg.text()}`);
        }
      });

      page.on('pageerror', (err) => {
        consoleErrorsAndWarnings.push(`[pageerror] ${err.message}`);
      });

      // 1. Page loads with HTTP 200
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);

      // 2. No console errors or warnings
      expect(consoleErrorsAndWarnings).toEqual([]);

      // 3. No horizontal scroll
      const isHorizontallyScrollable = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(isHorizontallyScrollable).toBe(false);

      // 4. CrisisBar is visible and contains expected tel links
      const crisisBar = page.locator('aside[aria-label="Emergency and crisis assistance"]');
      await expect(crisisBar).toBeVisible();

      const teleManasLink = crisisBar.locator('a[href="tel:14416"]');
      await expect(teleManasLink).toBeVisible();

      const emergencyLink = crisisBar.locator('a[href="tel:112"]');
      await expect(emergencyLink).toBeVisible();

      // Ensure CrisisBar text is not clipped or overflowing
      const isCrisisBarOverflowing = await crisisBar.evaluate((el) => {
        return el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
      });
      expect(isCrisisBarOverflowing).toBe(false);

      // 5. Every link and button has a bounding box at least 44px tall on mobile
      if (testInfo.project.name === 'mobile') {
        const interactiveElements = page.locator('a:visible, button:visible');
        const count = await interactiveElements.count();
        expect(count).toBeGreaterThan(0);

        for (let i = 0; i < count; i++) {
          const el = interactiveElements.nth(i);
          const box = await el.boundingBox();
          const info = await el.evaluate((node) => node.outerHTML);
          expect(box, `Element is visible but has no bounding box: ${info}`).not.toBeNull();
          if (box) {
            expect(
              box.height,
              `Touch target height for ${info} is ${box.height}px, must be >= 44px on mobile`
            ).toBeGreaterThanOrEqual(44);
          }
        }
      }
    });
  });
}

test('/design returns 404 in production build', async ({ page }) => {
  const response = await page.goto('/design');
  expect(response?.status()).toBe(404);
});
