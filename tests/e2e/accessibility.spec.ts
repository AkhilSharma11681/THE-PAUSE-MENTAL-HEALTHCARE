import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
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
  test(`a11y audit for ${route} with WCAG 2.1 AA tags`, async ({ page }) => {
    await page.goto(route);

    const scanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    if (scanResults.violations.length > 0) {
      console.error(
        `\nAccessibility violations found on ${route} (${scanResults.violations.length} total):`
      );
      for (const violation of scanResults.violations) {
        console.error(
          `\n• [${violation.impact?.toUpperCase()}] ID: ${violation.id} - ${violation.help}`
        );
        console.error(`  Description: ${violation.description}`);
        console.error(`  Help URL: ${violation.helpUrl}`);
        console.error('  Offending Nodes / Selectors:');
        for (const node of violation.nodes) {
          console.error(`    - Selector: ${node.target.join(' ')}`);
          if (node.failureSummary) {
            console.error(`      Failure: ${node.failureSummary.replace(/\n/g, ' ')}`);
          }
        }
      }
    }

    expect(
      scanResults.violations,
      `Accessibility violations detected on ${route}: ${JSON.stringify(
        scanResults.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => n.target),
        })),
        null,
        2
      )}`
    ).toEqual([]);
  });
}
