/** Principle VI: pages work without JavaScript; JS features have fallbacks. */
import { expect, test } from '@playwright/test';
import { ROUTES } from './routes';

test.use({ javaScriptEnabled: false });

test('home renders and shows the human-readable email fallback', async ({ page }) => {
  await page.goto(ROUTES.home);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('hero').getByTestId('email-link')).toContainText('[at]');
});

test('every section is reachable through the navigation', async ({ page }) => {
  await page.goto(ROUTES.home);
  for (const name of ['Blog', 'Portfolio', 'Courses', 'Library']) {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  }
});

test('video lesson falls back to a plain YouTube link', async ({ page }) => {
  await page.goto(ROUTES.videoLesson);
  await expect(page.getByTestId('youtube').getByRole('link')).toHaveAttribute('href', /youtube\.com\/watch\?v=/);
  await expect(page.locator('iframe')).toHaveCount(0);
});
