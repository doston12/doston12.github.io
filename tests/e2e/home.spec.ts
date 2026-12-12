/** US1: the home page is the CV. */
import { expect, test } from '@playwright/test';

test.describe('home = CV', () => {
  test.beforeEach(async ({ page }) => page.goto('/'));

  test('who, what, availability and contact are visible without scrolling', async ({ page }) => {
    const hero = page.getByTestId('hero');
    await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();
    for (const locator of [hero.getByRole('heading', { level: 1 }), page.getByTestId('availability'), hero.getByTestId('email-link'), hero.getByTestId('linkedin-link')]) {
      await expect(locator).toBeInViewport();
    }
  });

  test('has CV sections in order', async ({ page }) => {
    const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual(['services', 'experience', 'skills', 'certifications', 'education']);
  });

  test('experience is newest first and each entry has role, period and outcomes', async ({ page }) => {
    const items = page.getByTestId('experience-item');
    await expect(items).not.toHaveCount(0);
    const datetimes = await items.evaluateAll((els) => els.map((el) => el.querySelector('time')?.getAttribute('datetime') ?? ''));
    expect([...datetimes].sort().reverse()).toEqual(datetimes);
    for (const item of await items.all()) {
      await expect(item.getByRole('heading', { level: 3 })).not.toBeEmpty();
      await expect(item.locator('.experience__outcomes li').first()).toBeVisible();
    }
  });

  test('no skill bars, percentages or ratings anywhere on the CV', async ({ page }) => {
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/\d+\s?%/);
    await expect(page.locator('progress, meter, [role="progressbar"]')).toHaveCount(0);
  });

  test('certifications show issuer, year and verify link', async ({ page }) => {
    for (const cert of await page.getByTestId('certification').all()) {
      await expect(cert.locator('.certs__meta')).toContainText(/\d{4}/);
      await expect(cert.getByRole('link', { name: /verify/i })).toHaveAttribute('href', /^https:\/\//);
    }
  });

  test('email link becomes a mailto and the address is not in the HTML source', async ({ page, request }) => {
    const html = await (await request.get('/')).text();
    const email = page.getByTestId('hero').getByTestId('email-link');
    await expect(email).toHaveAttribute('href', /^mailto:.+@.+/);
    const address = (await email.getAttribute('href'))!.replace('mailto:', '');
    expect(html).not.toContain(address);
  });

  test('LinkedIn opens in a new tab', async ({ page }) => {
    const link = page.getByTestId('hero').getByTestId('linkedin-link');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('href', /linkedin\.com/);
  });

  test('navigation shows all sections with content', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Main' });
    for (const name of ['Home', 'Blog', 'Portfolio', 'Courses', 'Library']) {
      await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await expect(nav.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
  });
});
