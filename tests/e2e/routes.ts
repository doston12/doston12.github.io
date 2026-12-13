/** Routes from contracts/routes.md, matching the sample content. Update when sample content changes. */
export const ROUTES = {
  home: '/',
  topic: '/blog/topics/ai-qa/',
  post: '/blog/testing-llm-features/',
  project: '/portfolio/personal-website/',
  course: '/courses/practical-api-testing-python/',
  lesson: '/courses/practical-api-testing-python/01-why-api-tests/',
  videoLesson: '/courses/practical-api-testing-python/02-first-test/',
  book: '/library/lessons-learned-software-testing/',
} as const;

export const ALL_ROUTES = Object.values(ROUTES);

/** Home-page sections, in order. */
export const CV_SECTIONS = ['services', 'experience', 'skills', 'certifications', 'education'];
export const CONTENT_SECTIONS = ['blog', 'portfolio', 'courses', 'library'];
