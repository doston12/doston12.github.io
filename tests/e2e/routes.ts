/**
 * Routes from contracts/routes.md, derived from the real content in src/content.
 * Blog, courses and library are optional: their pages and tests only exist once content is added.
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const CONTENT = join(import.meta.dirname, '../../src/content');
const entries = (dir: string, ext = /\.mdx?$/) =>
  readdirSync(join(CONTENT, dir), { recursive: true, encoding: 'utf8' }).filter((f) => ext.test(f));
const slug = (file: string) => file.replace(/\.mdx?$/, '');

/** Content counts, so tests for empty sections can skip themselves. */
export const HAS = {
  blog: entries('blog').length > 0,
  courses: entries('courses').length > 0,
  library: entries('books').length > 0,
  articles: entries('articles', /\.ya?ml$/).length > 0,
};
export const PROJECT_COUNT = entries('projects').length;

const firstProject = slug(entries('projects').sort()[0]);

export const ROUTES = {
  home: '/',
  project: `/portfolio/${firstProject}/`,
} as const;

export const ALL_ROUTES: string[] = [
  ...Object.values(ROUTES),
  ...(HAS.blog ? entries('blog').slice(0, 1).map((f) => `/blog/${slug(f)}/`) : []),
  ...(HAS.courses ? entries('courses').slice(0, 1).map((f) => `/courses/${slug(f)}/`) : []),
  ...(HAS.library ? entries('books').slice(0, 1).map((f) => `/library/${slug(f)}/`) : []),
];

/** Home-page sections with an id, in order. */
export const CV_SECTIONS = ['intro', 'experience', 'portfolio', 'services', 'skills', 'certifications'];
export const CONTENT_SECTIONS = [
  ...(HAS.articles ? ['lately'] : []),
  ...(HAS.blog ? ['blog'] : []),
  ...(HAS.courses ? ['courses'] : []),
  ...(HAS.library ? ['library'] : []),
];

/** Sidebar links that jump to a section on the home page. */
export const TOC = [
  { name: 'experience', id: 'experience' },
  { name: 'projects', id: 'portfolio' },
  { name: 'what i do', id: 'services' },
  { name: 'skills', id: 'skills' },
  { name: 'certs & education', id: 'certifications' },
  ...(HAS.articles ? [{ name: 'lately', id: 'lately' }] : []),
];
