import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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

test.describe('/careers public page', () => {
  test('loads, has h1 "Work with us", is noindex, has CrisisBar, labels exist for every field, no horizontal scroll', async ({
    page,
  }) => {
    const response = await page.goto('/careers');
    expect(response?.status()).toBe(200);

    // 1. Heading check
    const h1 = page.locator('h1');
    await expect(h1).toHaveText('Work with us');

    // 2. Paragraph check
    await expect(
      page.getByText(
        'If you are a psychologist, counsellor or psychiatrist and would like to work with THE PAUSE, tell us about yourself.'
      )
    ).toBeVisible();

    // 3. Robots noindex check
    const robotsMeta = page.locator('meta[name="robots"]');
    await expect(robotsMeta).toHaveCount(1);
    const content = await robotsMeta.getAttribute('content');
    expect(content?.toLowerCase()).toContain('noindex');

    // 4. CrisisBar check
    const crisisBar = page.locator('aside[aria-label="Emergency and crisis assistance"]');
    await expect(crisisBar).toBeVisible();
    await expect(crisisBar.locator('a[href="tel:14416"]')).toBeVisible();
    await expect(crisisBar.locator('a[href="tel:112"]')).toBeVisible();

    // 5. Form labels exist for every field
    await expect(page.getByLabel(/Full name/i)).toBeVisible();
    await expect(page.getByLabel(/Email/i)).toBeVisible();
    await expect(page.getByLabel(/Phone/i)).toBeVisible();
    await expect(page.getByLabel(/Role/i)).toBeVisible();
    await expect(page.getByLabel(/Registration number/i)).toBeVisible();
    await expect(page.getByLabel(/Years of experience/i)).toBeVisible();
    await expect(page.getByRole('group', { name: /Languages you can work in/i })).toBeVisible();
    await expect(page.getByLabel(/Message/i)).toBeVisible();

    // 6. Submit button "Send"
    const submitBtn = page.getByRole('button', { name: 'Send' });
    await expect(submitBtn).toBeVisible();

    // 7. Under the form copy
    await expect(page.getByText('[How we will contact you to be added]')).toBeVisible();

    // 8. No horizontal scroll
    const isHorizontallyScrollable = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(isHorizontallyScrollable).toBe(false);
  });

  test('passes axe accessibility audit at current viewport', async ({ page }) => {
    await page.goto('/careers');

    const scanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    if (scanResults.violations.length > 0) {
      console.error(
        `\nAccessibility violations found on /careers (${scanResults.violations.length} total):`
      );
      for (const violation of scanResults.violations) {
        console.error(
          `\n• [${violation.impact?.toUpperCase()}] ID: ${violation.id} - ${violation.help}`
        );
        console.error(`  Description: ${violation.description}`);
        console.error(`  Help URL: ${violation.helpUrl}`);
        for (const node of violation.nodes) {
          console.error(`    - Selector: ${node.target.join(' ')}`);
        }
      }
    }

    expect(scanResults.violations).toEqual([]);
  });
});

test.describe('Admin applications unauthenticated redirects', () => {
  test('unauthenticated /admin/applications redirects to /login', async ({ page }) => {
    const response = await page.goto('/admin/applications');
    expect(response).not.toBeNull();
    const currentUrl = new URL(page.url());
    expect(currentUrl.pathname).toBe('/login');
  });

  test('unauthenticated /admin/applications/x redirects to /login', async ({ page }) => {
    const response = await page.goto('/admin/applications/x');
    expect(response).not.toBeNull();
    const currentUrl = new URL(page.url());
    expect(currentUrl.pathname).toBe('/login');
  });
});
