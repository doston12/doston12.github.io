/**
 * G8: post-deploy smoke against the live site. Runs only when BASE_URL is set
 * (playwright.config.ts selects @live tests in that mode).
 */
import { expect, test } from '@playwright/test';
import { ALL_ROUTES, ROUTES } from './routes';

test.describe('live site @live', () => {
  for (const route of ALL_ROUTES) {
    test(`${route} is served`, async ({ request }) => {
      const response = await request.get(route);
      expect(response.status()).toBe(200);
    });
  }

  test('pages carry the Content-Security-Policy meta tag', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /script-src 'self'/);
  });

  test('missing pages return 404 with the not-found page', async ({ page }) => {
    const response = await page.goto('/definitely-not-a-page/');
    expect(response?.status()).toBe(404);
    await expect(page.getByTestId('not-found')).toBeVisible();
  });

  test('URLs without a trailing slash redirect', async ({ request }) => {
    const path = ROUTES.project.replace(/\/$/, '');
    const response = await request.get(path, { maxRedirects: 0 });
    expect([301, 302, 308]).toContain(response.status());
    expect(response.headers().location).toMatch(new RegExp(`${path}/$`));
  });

  test('HTTP redirects to HTTPS', async ({ request, baseURL }) => {
    test.skip(!baseURL?.startsWith('https://'), 'only meaningful on the deployed HTTPS site');
    const response = await request.get(baseURL!.replace('https://', 'http://'), { maxRedirects: 0 });
    expect([301, 308]).toContain(response.status());
  });
});
