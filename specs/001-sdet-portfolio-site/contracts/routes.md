# Contract: Public URLs and Pages

The site's public interface is its URL space, feeds and response headers. These are tested by
Playwright smoke tests and must stay stable once published (changing a published URL requires
a redirect).

## Routes

| URL | Page | Source | Must contain |
|---|---|---|---|
| `/` | Home = CV | profile, experience, skills, certifications, education | h1 = name; headline; availability; email + LinkedIn links; sections `#experience`, `#skills`, `#certifications`, `#education` |
| `/blog/` | Blog list | blog | posts newest first, topic filter links |
| `/blog/topics/<topic>/` | Posts in one topic | blog + topics | only posts tagged with topic |
| `/blog/<slug>/` | Blog post | blog | h1 = title; date; reading time; topics; article body |
| `/portfolio/` | Project list | projects | name, tagline, technologies, status per project |
| `/portfolio/<slug>/` | Project page | projects | Overview, Problem, How to use headings; ≥ 1 external link |
| `/courses/` | Course list | courses | title, level, summary, lesson count, total time |
| `/courses/<course>/` | Course outline | course + lessons | outcomes; ordered lesson links |
| `/courses/<course>/<lesson>/` | Lesson | lesson | prev/next links (when present); link to outline; video facade if `youtubeId` |
| `/library/` | Book list | books | cover or placeholder, title, author, finished date, takeaway |
| `/library/<slug>/` | Book review | book | full review |
| `/rss.xml` | Blog feed | blog | valid RSS 2.0; no drafts |
| `/sitemap-index.xml` | Sitemap | all pages | no drafts, no 404 |
| `/robots.txt` | Robots | static | references sitemap |
| any unknown path | 404 page | static | HTTP 404 status; links to main sections |

Sections with no published entries are not generated and are hidden from navigation (FR-001).

## Navigation

Header (every page): Home · Blog · Portfolio · Courses · Library. Footer: email, LinkedIn,
GitHub (optional), copyright, link to the site's source repository.

## Behaviour without JavaScript

All routes render fully. Only the email copy button and the YouTube player require JS; both
have fallbacks (`name [at] domain` text; plain link to the video).

## Print

`/` with `@media print`: header, footer, nav and teasers hidden; experience entries do not break
across pages where avoidable; links printed as text URLs.
