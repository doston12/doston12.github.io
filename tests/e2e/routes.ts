/** Routes from contracts/routes.md, matching the sample content. Update when sample content changes. */
export const ROUTES = {
  home: '/',
  blog: '/blog/',
  topic: '/blog/topics/ai-qa/',
  post: '/blog/testing-llm-features/',
  portfolio: '/portfolio/',
  project: '/portfolio/personal-website/',
  courses: '/courses/',
  course: '/courses/practical-api-testing-python/',
  lesson: '/courses/practical-api-testing-python/01-why-api-tests/',
  videoLesson: '/courses/practical-api-testing-python/02-first-test/',
  library: '/library/',
  book: '/library/lessons-learned-software-testing/',
} as const;

export const ALL_ROUTES = Object.values(ROUTES);
