/** US1: the home page is the CV, followed by the content sections (one-page layout). */
import { expect, test, type Page } from '@playwright/test';
import { CONTENT_SECTIONS, CV_SECTIONS, PROJECT_COUNT, TOC } from './routes';

/** On small screens the sidebar is behind the MENU button. */
async function openMenu(page: Page) {
  const menu = page.locator('#menu');
  if (await menu.isVisible() && (await menu.getAttribute('aria-expanded')) !== 'true') await menu.click();
}

test.describe('home = CV', () => {
  test.beforeEach(async ({ page }) => page.goto('/'));

  test('who, what, availability and contact are visible without scrolling', async ({ page }) => {
    const hero = page.getByTestId('hero');
    for (const locator of [hero.getByRole('heading', { level: 1 }), page.getByTestId('availability'), hero.getByTestId('email-link'), hero.getByTestId('linkedin-link')]) {
      await expect(locator).toBeInViewport();
    }
  });

  test('has CV sections then content sections, in order', async ({ page }) => {
    const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual([...CV_SECTIONS, ...CONTENT_SECTIONS]);
  });

  test('sidebar links jump to their section on the same page', async ({ page }) => {
    // Instant scrolling: with smooth scrolling WebKit is still moving (and the scroll-spy is still
    // re-highlighting links) when the next click starts, so Playwright waits for a stable target.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const { name, id } of TOC) {
      await openMenu(page);
      const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });
      await expect(link).toHaveAttribute('href', `/#${id}`);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`/#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });

  test('experience is newest first and each entry has role, period and outcomes', async ({ page }) => {
    const items = page.getByTestId('experience-item');
    await expect(items).not.toHaveCount(0);
    const datetimes = await items.evaluateAll((els) => els.map((el) => el.querySelector('time')?.getAttribute('datetime') ?? ''));
    expect([...datetimes].sort().reverse()).toEqual(datetimes);
    for (const item of await items.all()) {
      await expect(item.getByRole('heading', { level: 3 })).not.toBeEmpty();
      await expect(item.locator('.experience__outcomes li').first()).toBeAttached();
    }
  });

  test('no skill bars, percentages or ratings anywhere on the CV', async ({ page }) => {
    const text = (await Promise.all(CV_SECTIONS.map((id) => page.locator(`#${id}`).innerText()))).join('\n');
    expect(text).not.toMatch(/\d+\s?%/);
    await expect(page.locator('progress, meter, [role="progressbar"]')).toHaveCount(0);
  });

  test('certifications show issuer and a verify link', async ({ page }) => {
    const certs = page.getByTestId('certification');
    await expect(certs).not.toHaveCount(0);
    for (const cert of await certs.all()) {
      await expect(cert.locator('.certs__meta')).not.toBeEmpty();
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

  test('clicking the email copies it and shows a notification', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const email = page.getByTestId('hero').getByTestId('email-link');
    const address = (await email.getAttribute('href'))!.replace('mailto:', '');
    await email.click();
    await expect(page.locator('#toast')).toContainText(`Email copied to clipboard: ${address}`);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
    await expect(page).toHaveURL(/\/$/);
  });

  test('LinkedIn opens in a new tab', async ({ page }) => {
    const link = page.getByTestId('hero').getByTestId('linkedin-link');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('href', /linkedin\.com/);
  });

  test('navigation shows home and every section with content', async ({ page }) => {
    await openMenu(page);
    const nav = page.getByRole('navigation', { name: 'Main' });
    // the current-page marker ("›") is part of the home link's accessible name
    await expect(nav.getByRole('link', { name: /home \(cv\)$/ })).toBeVisible();
    for (const { name } of TOC) {
      await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
    }
  });

  test('theme toggle switches between light and dark', async ({ page }) => {
    const toggle = page.locator('#theme');
    await expect(toggle).toBeVisible();
    const before = await toggle.textContent();
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', before === 'Dark' ? 'dark' : 'light');
    await expect(toggle).not.toHaveText(before!);
  });

  test('projects carousel steps with the arrow buttons', async ({ page }) => {
    test.skip(PROJECT_COUNT < 2, 'needs at least two projects');
    const nav = page.locator('.car-nav[data-track="projTrack"]');
    await nav.scrollIntoViewIfNeeded();
    await expect(nav).toBeVisible();
    const count = nav.locator('.car-count');
    await expect(count).toHaveText(new RegExp(`^1(–\\d+)? of ${PROJECT_COUNT}$`));
    await expect(nav.getByRole('button', { name: 'Previous project' })).toBeDisabled();
    await nav.getByRole('button', { name: 'Next project' }).click();
    await expect(count).toHaveText(new RegExp(`^2(–\\d+)? of ${PROJECT_COUNT}$`));
    await expect(nav.getByRole('button', { name: 'Previous project' })).toBeEnabled();
  });

  test('article cards open the external article in a new tab', async ({ page }) => {
    test.skip(!CONTENT_SECTIONS.includes('lately'), 'no articles yet');
    for (const card of await page.getByTestId('article-card').all()) {
      await expect(card).toHaveAttribute('href', /^https:\/\//);
      await expect(card).toHaveAttribute('target', '_blank');
    }
  });
});
