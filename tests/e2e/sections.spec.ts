/**
 * US2–US5 behaviour plus shared page contracts (contracts/routes.md).
 * Blog, courses and library tests skip themselves until those sections have content.
 */
import { expect, test } from '@playwright/test';
import { ALL_ROUTES, HAS, PROJECT_COUNT, ROUTES } from './routes';

test.describe('every page', () => {
  for (const route of ALL_ROUTES) {
    test(`${route} returns 200 with one h1, title, description and OG tags`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/.+/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{20,}/);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /.+/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${route}$`));
    });
  }

  test('unknown page shows the not-found page with links back into the CV', async ({ page }) => {
    await page.goto('/this-page-does-not-exist/');
    const notFound = page.getByTestId('not-found');
    await expect(notFound).toBeVisible();
    await expect(notFound.getByRole('link', { name: 'home (cv)' })).toHaveAttribute('href', '/');
  });
});

test.describe('portfolio (US3)', () => {
  test('home lists projects; project page explains what, why, how and links out', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#portfolio').getByTestId('project-card');
    await expect(cards).toHaveCount(PROJECT_COUNT);
    await cards.first().getByRole('heading', { level: 3 }).getByRole('link').click();
    await expect(page).toHaveURL(/\/portfolio\/[^/]+\/$/);
    for (const name of ['Overview', 'Problem', 'How to use']) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
    }
    await expect(page.getByTestId('project-links').getByRole('link')).not.toHaveCount(0);
  });

  test('project page links back to the projects section', async ({ page }) => {
    await page.goto(ROUTES.project);
    await expect(page.getByTestId('back-link')).toHaveAttribute('href', '/#portfolio');
  });
});

test.describe('blog (US2)', () => {
  test.skip(!HAS.blog, 'no blog posts yet');

  test('home lists posts newest first; a post opens on its own page and links back', async ({ page }) => {
    await page.goto('/');
    const blog = page.locator('#blog');
    const dates = await blog.getByTestId('post-card').locator('time').evaluateAll((els) => els.map((e) => e.getAttribute('datetime') ?? ''));
    expect([...dates].sort().reverse()).toEqual(dates);
    await blog.getByTestId('post-card').first().getByRole('link').first().click();
    await expect(page.getByTestId('article')).toBeVisible();
    await expect(page.getByTestId('post-meta')).toContainText(/min read/);
    await expect(page.getByTestId('back-link')).toHaveAttribute('href', '/#blog');
  });

  test('RSS feed is valid XML', async ({ request }) => {
    const response = await request.get('/rss.xml');
    expect(response.status()).toBe(200);
    expect(await response.text()).toMatch(/^<\?xml/);
  });
});

test.describe('courses (US4)', () => {
  test.skip(!HAS.courses, 'no courses yet');

  test('home lists a course; the outline lists lessons; lessons link to the outline', async ({ page }) => {
    await page.goto('/');
    await page.locator('#courses').getByTestId('course-card').first().getByRole('link').first().click();
    await expect(page.getByTestId('course-outcomes').locator('li')).not.toHaveCount(0);
    await expect(page.getByTestId('back-link')).toHaveAttribute('href', '/#courses');
    const lessons = page.getByTestId('course-lessons').getByRole('link');
    if ((await lessons.count()) > 0) {
      await lessons.first().click();
      await expect(page.getByTestId('lesson-nav').getByRole('link', { name: 'Course outline' })).toBeVisible();
    }
  });
});

test.describe('library (US5)', () => {
  test.skip(!HAS.library, 'no book reviews yet');

  test('home lists books newest finished first; review page shows the takeaway', async ({ page }) => {
    await page.goto('/');
    const library = page.locator('#library');
    const dates = await library.getByTestId('book-card').locator('time').evaluateAll((els) => els.map((e) => e.getAttribute('datetime') ?? ''));
    expect([...dates].sort().reverse()).toEqual(dates);
    await library.getByTestId('book-card').first().getByRole('link').first().click();
    await expect(page.getByTestId('book-takeaway')).not.toBeEmpty();
    await expect(page.getByTestId('back-link')).toHaveAttribute('href', '/#library');
  });
});
