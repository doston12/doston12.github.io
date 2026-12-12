/**
 * G8: post-deploy smoke against the live site. Runs only when BASE_URL is set
 * (playwright.config.ts selects @live tests in that mode).
 */
import { expect, test } from '@playwright/test';
import { ALL_ROUTES } from './routes';

test.describe('live site @live', () => {
  for (const route of ALL_ROUTES) {
    test(`${route} is served`, async ({ request }) => {
      const response = await request.get(route);
      expect(response.status()).toBe(200);
    });
  }

  test('security headers are present', async ({ request }) => {
    const headers = (await request.get('/')).headers();
    expect(headers['strict-transport-security']).toContain('max-age=63072000');
    expect(headers['content-security-policy']).toContain("script-src 'self'");
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
  });

  test('missing pages return 404 with the not-found page', async ({ page }) => {
    const response = await page.goto('/definitely-not-a-page/');
    expect(response?.status()).toBe(404);
    await expect(page.getByTestId('not-found')).toBeVisible();
  });

  test('URLs without a trailing slash redirect', async ({ request }) => {
    const response = await request.get('/blog', { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers().location).toMatch(/\/blog\/$/);
  });

  test('hashed assets are cached for a year, pages are revalidated', async ({ page, request }) => {
    await page.goto('/');
    const asset = await page.locator('link[rel="stylesheet"][href^="/_astro/"], script[src^="/_astro/"]').first().getAttribute('href') ??
      await page.locator('script[src^="/_astro/"]').first().getAttribute('src');
    if (asset) expect((await request.get(asset)).headers()['cache-control']).toContain('immutable');
    expect((await request.get('/')).headers()['cache-control']).toContain('max-age=0');
  });

  test('HTTP redirects to HTTPS', async ({ request, baseURL }) => {
    test.skip(!baseURL?.startsWith('https://'), 'only meaningful on the deployed HTTPS site');
    const response = await request.get(baseURL!.replace('https://', 'http://'), { maxRedirects: 0 });
    expect([301, 308]).toContain(response.status());
  });
});
