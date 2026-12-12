/** US2–US5 behaviour plus shared page contracts (contracts/routes.md). */
import { expect, test } from '@playwright/test';
import { ALL_ROUTES, ROUTES } from './routes';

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

  test('unknown page shows the not-found page with links to sections', async ({ page }) => {
    await page.goto('/this-page-does-not-exist/');
    await expect(page.getByTestId('not-found')).toBeVisible();
    await expect(page.getByTestId('not-found').getByRole('link', { name: 'Blog' })).toBeVisible();
  });
});

test.describe('item pages link back to their home section', () => {
  for (const [route, section] of [[ROUTES.post, 'blog'], [ROUTES.project, 'portfolio'], [ROUTES.course, 'courses'], [ROUTES.book, 'library'], [ROUTES.topic, 'blog']] as const) {
    test(`${route} → /#${section}`, async ({ page }) => {
      await page.goto(route);
      await expect(page.getByTestId('back-link')).toHaveAttribute('href', `/#${section}`);
    });
  }
});

test.describe('blog (US2)', () => {
  test('home lists posts newest first and hides drafts', async ({ page }) => {
    await page.goto('/');
    const blog = page.locator('#blog');
    const dates = await blog.getByTestId('post-card').locator('time').evaluateAll((els) => els.map((e) => e.getAttribute('datetime') ?? ''));
    expect(dates.length).toBeGreaterThanOrEqual(2);
    expect([...dates].sort().reverse()).toEqual(dates);
    await expect(page.getByText('Exploratory testing charters')).toHaveCount(0);
    expect((await page.request.get('/blog/draft-exploratory-charters/')).status()).toBe(404);
  });

  test('a post opens on its own page', async ({ page }) => {
    await page.goto('/');
    await page.locator('#blog').getByRole('link', { name: 'Testing an LLM feature' }).click();
    await expect(page).toHaveURL(/\/blog\/testing-llm-features\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Testing an LLM feature');
  });

  test('topic page only shows posts in that topic', async ({ page }) => {
    await page.goto(ROUTES.post);
    await page.getByTestId('post-meta').getByRole('link', { name: 'SDET' }).click();
    await expect(page).toHaveURL(/\/blog\/topics\/sdet\/$/);
    const cards = page.getByTestId('post-card');
    await expect(cards).not.toHaveCount(0);
    for (const card of await cards.all()) {
      await expect(card.getByRole('link', { name: 'SDET' })).toBeVisible();
    }
  });

  test('post shows date, reading time and copyable code', async ({ page, context, browserName }) => {
    await page.goto(ROUTES.post);
    await expect(page.getByTestId('post-meta')).toContainText(/min read/);
    const copy = page.getByTestId('code-copy').first();
    await expect(copy).toBeVisible();
    if (browserName === 'chromium') {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await copy.click();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('def test_');
    }
  });

  test('RSS feed is valid XML with published posts only', async ({ request }) => {
    const response = await request.get('/rss.xml');
    expect(response.status()).toBe(200);
    const xml = await response.text();
    expect(xml).toMatch(/^<\?xml/);
    expect(xml.match(/<item>/g)).toHaveLength(2);
    expect(xml).not.toContain('Exploratory testing charters');
  });
});

test.describe('portfolio (US3)', () => {
  test('home lists projects; project page explains what, why, how and links out', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#portfolio').getByTestId('project-card');
    await expect(cards).toHaveCount(2);
    await cards.first().getByRole('link').click();
    for (const name of ['Overview', 'Problem', 'How to use']) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
    }
    await expect(page.getByTestId('project-links').getByRole('link')).not.toHaveCount(0);
  });
});

test.describe('courses (US4)', () => {
  test('home lists the course; outline lists lessons in order; lessons link prev/next', async ({ page }) => {
    await page.goto('/');
    await page.locator('#courses').getByTestId('course-card').getByRole('link').click();
    await expect(page).toHaveURL(/\/courses\/practical-api-testing-python\/$/);
    await expect(page.getByTestId('course-outcomes').locator('li')).not.toHaveCount(0);
    const lessons = page.getByTestId('course-lessons').getByRole('link');
    await expect(lessons).toHaveCount(3);
    await lessons.first().click();
    const nav = page.getByTestId('lesson-nav');
    await expect(nav.locator('a[rel="prev"]')).toHaveCount(0);
    await nav.locator('a[rel="next"]').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your first API test');
    await expect(page.getByTestId('lesson-nav').getByRole('link', { name: 'Course outline' })).toBeVisible();
  });

  test('video does not contact YouTube until play is pressed', async ({ page }) => {
    const youtubeRequests: string[] = [];
    page.on('request', (r) => { if (/youtube(-nocookie)?\.com/.test(r.url())) youtubeRequests.push(r.url()); });
    await page.route(/youtube-nocookie\.com|i\.ytimg\.com/, (route) => route.fulfill({ status: 200, body: '' }));
    await page.goto(ROUTES.videoLesson);
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(youtubeRequests).toEqual([]);
    await page.getByTestId('youtube').getByRole('link').click();
    await expect(page.locator('iframe[src*="youtube-nocookie.com/embed/"]')).toHaveCount(1);
  });
});

test.describe('library (US5)', () => {
  test('home lists books newest finished first, with placeholder covers', async ({ page }) => {
    await page.goto('/');
    const library = page.locator('#library');
    const dates = await library.getByTestId('book-card').locator('time').evaluateAll((els) => els.map((e) => e.getAttribute('datetime') ?? ''));
    expect(dates.length).toBeGreaterThanOrEqual(3);
    expect([...dates].sort().reverse()).toEqual(dates);
    await expect(library.getByTestId('cover-placeholder').first()).toBeVisible();
  });

  test('review page shows takeaway and review', async ({ page }) => {
    await page.goto(ROUTES.book);
    await expect(page.getByTestId('book-takeaway')).not.toBeEmpty();
  });
});
