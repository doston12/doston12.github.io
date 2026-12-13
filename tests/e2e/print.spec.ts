/** FR-009 / SC-006: printing the home page gives a clean CV. */
import { expect, test } from '@playwright/test';

test('print view hides site chrome and keeps the CV', async ({ page }) => {
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });
  for (const testId of ['site-header', 'site-footer']) {
    await expect(page.getByTestId(testId)).toBeHidden();
  }
  for (const id of ['blog', 'portfolio', 'courses', 'library']) {
    await expect(page.locator(`#${id}`)).toBeHidden();
  }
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
