/** FR-009 / SC-006: printing the home page gives a clean CV, with the sidebar as the CV header. */
import { expect, test } from '@playwright/test';

test('print view hides site chrome and keeps the CV', async ({ page }) => {
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });
  for (const locator of [page.getByRole('navigation', { name: 'Main' }), page.getByTestId('site-footer'), page.locator('.strip'), page.locator('.lately'), page.locator('.car-nav').first()]) {
    await expect(locator).toBeHidden();
  }
  await expect(page.locator('.side .name')).toBeVisible();
  await expect(page.locator('.print-only')).toBeVisible();
  await expect(page.getByTestId('hero')).toBeVisible();
  await expect(page.locator('#experience')).toBeVisible();
});

test('printed CV is at most 3 A4 pages', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'PDF generation is Chromium-only');
  await page.goto('/');
  const pdf = await page.pdf({ format: 'A4', printBackground: false });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pages).toBeGreaterThan(0);
  expect(pages).toBeLessThanOrEqual(3);
});
