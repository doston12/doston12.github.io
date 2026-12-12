# Contract: Public URLs and Pages

The site's public interface is its URL space, feeds and response headers. These are tested by
Playwright smoke tests and must stay stable once published (changing a published URL requires
a redirect).

## Routes

One-page layout (amended 2026-12-12): no section list pages.

| URL | Page | Source | Must contain |
|---|---|---|---|
| `/` | Home: CV + content sections | profile, experience, skills, certifications, education, blog, projects, courses, books | h1 = name; headline; availability; email + LinkedIn links; sections in order `#services` `#experience` `#skills` `#certifications` `#education` `#blog` `#portfolio` `#courses` `#library` (empty ones omitted) |
| `/blog/<slug>/` | Blog post | blog | back link to `/#blog`; h1 = title; date; reading time; topics; article body |
| `/blog/topics/<topic>/` | Posts in one topic | blog + topics | back link to `/#blog`; only posts tagged with topic |
| `/portfolio/<slug>/` | Project page | projects | back link to `/#portfolio`; Overview, Problem, How to use headings; ≥ 1 external link |
| `/courses/<course>/` | Course outline | course + lessons | back link to `/#courses`; outcomes; ordered lesson links |
| `/courses/<course>/<lesson>/` | Lesson | lesson | prev/next links (when present); link to outline; video facade if `youtubeId` |
| `/library/<slug>/` | Book review | book | back link to `/#library`; takeaway; full review |
| `/rss.xml` | Blog feed | blog | valid RSS 2.0; no drafts |
| `/sitemap-index.xml` | Sitemap | all pages | no drafts, no 404 |
| `/robots.txt` | Robots | generated | references sitemap |
| any unknown path | 404 page | static | HTTP 404 status; links to the home sections |

## Navigation

Header (every page): CV (`/`) · Blog (`/#blog`) · Portfolio (`/#portfolio`) · Courses
(`/#courses`) · Library (`/#library`). Footer: email, LinkedIn, GitHub (optional), copyright.

## Behaviour without JavaScript

All routes render fully. Only the email copy button and the YouTube player require JS; both
have fallbacks (`name [at] domain` text; plain link to the video).

## Print

`/` with `@media print`: header, footer, nav and the Blog/Portfolio/Courses/Library sections hidden; experience entries do not break
across pages where avoidable; links printed as text URLs.
