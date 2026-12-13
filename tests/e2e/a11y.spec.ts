/** G5: zero axe violations (WCAG 2.2 AA rule set) on every route + 404, light and dark. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ALL_ROUTES } from './routes';

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`accessibility (${colorScheme})`, () => {
    // Reduced motion turns off the reveal-on-scroll fade, so axe (which scrolls elements into view)
    // measures the final colours instead of text caught halfway through fading in.
    test.use({ colorScheme, reducedMotion: 'reduce' });
    test.describe.configure({ timeout: 60_000 }); // axe on the long one-page home is slow in WebKit
    for (const route of [...ALL_ROUTES, '/this-page-does-not-exist/']) {
      test(`${route} has no WCAG A/AA violations`, async ({ page }) => {
        await page.goto(route);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`)).toEqual([]);
      });
    }
  });
}
