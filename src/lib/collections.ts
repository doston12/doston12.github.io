/** Collection queries used by pages. Thin wrappers around astro:content + pure helpers. */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { byDateDesc, experienceOrder, lessonSlug, neighbours, published } from './content';

export async function getProfile(): Promise<CollectionEntry<'profile'>> {
  const all = await getCollection('profile');
  if (all.length !== 1) throw new Error(`Expected exactly one profile entry, found ${all.length}`);
  return all[0];
}

export async function getExperience() {
  return (await getCollection('experience')).sort((a, b) => experienceOrder(a.data, b.data));
}

export async function getSkillGroups() {
  return (await getCollection('skills')).sort((a, b) => a.data.order - b.data.order);
}

export async function getCertifications() {
  return (await getCollection('certifications')).sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999));
}

export async function getArticles() {
  return (await getCollection('articles')).sort((a, b) => a.data.order - b.data.order);
}

export async function getEducation() {
  return (await getCollection('education')).sort((a, b) => Number(b.data.start) - Number(a.data.start));
}

export async function getPosts() {
  return published(await getCollection('blog')).sort(byDateDesc((p) => p.data.pubDate));
}

export async function getTopics() {
  return (await getCollection('topics')).sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export async function getProjects() {
  return (await getCollection('projects')).sort(
    (a, b) => (a.data.order ?? 999) - (b.data.order ?? 999) || a.data.name.localeCompare(b.data.name),
  );
}

export async function getCourses() {
  return published(await getCollection('courses')).sort((a, b) => a.data.title.localeCompare(b.data.title));
}

export async function getLessons(courseId: string) {
  return published(await getCollection('lessons', (l) => l.data.course.id === courseId)).sort(
    (a, b) => a.data.order - b.data.order,
  );
}

export async function getLessonContext(courseId: string, lessonId: string) {
  const lessons = await getLessons(courseId);
  const i = lessons.findIndex((l) => l.id === lessonId);
  return { lessons, index: i, ...neighbours(lessons, i) };
}

export async function getBooks() {
  return (await getCollection('books')).sort(byDateDesc((b) => b.data.finished));
}

export async function getTopic(id: string) {
  return getEntry('topics', id);
}

export { lessonSlug };

/**
 * Sidebar navigation. "home (cv)" with its on-page sections, then the content sections that have
 * content (empty sections are hidden, FR-001). All links are absolute so they work from item pages.
 */
export async function getNavigation() {
  const [posts, projects, courses, books, articles] = await Promise.all([getPosts(), getProjects(), getCourses(), getBooks(), getArticles()]);
  const sections = [
    { href: '/#experience', label: 'experience', show: true },
    { href: '/#portfolio', label: 'projects', show: projects.length > 0 },
    { href: '/#services', label: 'what i do', show: true },
    { href: '/#skills', label: 'skills', show: true },
    { href: '/#certifications', label: 'certs & education', show: true },
    { href: '/#lately', label: 'lately', show: articles.length > 0 },
  ].filter((item) => item.show);
  const content = [
    { href: '/#blog', label: 'blog', show: posts.length > 0 },
    { href: '/#courses', label: 'courses', show: courses.length > 0 },
    { href: '/#library', label: 'library', show: books.length > 0 },
  ].filter((item) => item.show);
  return { home: { href: '/', label: 'home (cv)' }, sections, content };
}
