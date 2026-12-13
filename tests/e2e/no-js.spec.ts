/** Principle VI: pages work without JavaScript; JS features have fallbacks. */
import { expect, test } from '@playwright/test';
import { ROUTES, TOC } from './routes';

test.use({ javaScriptEnabled: false });

test('home renders and shows the human-readable email fallback', async ({ page }) => {
  await page.goto(ROUTES.home);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('hero').getByTestId('email-link')).toContainText('[at]');
  await expect(page.locator('.talk')).toContainText('[at]');
});

test('sidebar links jump to each section and project pages open without JS', async ({ page }) => {
  await page.goto(ROUTES.home);
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const { name, id } of TOC) {
    await nav.getByRole('link', { name, exact: true }).click();
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  await page.locator('#portfolio').getByTestId('project-card').first().getByRole('heading', { level: 3 }).getByRole('link').click();
  await expect(page.getByTestId('article')).toBeVisible();
  await page.getByTestId('back-link').click();
  await expect(page).toHaveURL(/\/#portfolio$/);
});

test('JS-only controls stay hidden and all projects are reachable by scrolling', async ({ page }) => {
  await page.goto(ROUTES.home);
  await expect(page.locator('#theme')).toBeHidden();
  await expect(page.locator('[data-print]').first()).toBeHidden();
  await expect(page.locator('.car-nav').first()).toBeHidden();
  await expect(page.locator('#projTrack')).toHaveCSS('overflow-x', 'auto');
});
