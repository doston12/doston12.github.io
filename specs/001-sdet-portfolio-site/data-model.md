# Data Model: SDET / AI QA Engineer Personal Website

All entities are content files in `src/content/`, validated by Zod schemas in
`src/content.config.ts` at build time. A schema failure fails the build with file path and
field name. Dates are ISO `YYYY-MM-DD` (or `YYYY-MM` where noted). The `id` of each entry is
derived from its file name (slug).

## Profile (`src/content/profile/profile.yaml`, exactly one entry)

| Field | Type | Required | Rules |
|---|---|---|---|
| name | string | yes | |
| headline | string | yes | e.g. "SDET · AI QA Engineer"; ≤ 80 chars |
| summary | string | yes | 2–3 sentences, ≤ 400 chars |
| availability.status | enum `available` \| `limited` \| `unavailable` | yes | |
| availability.note | string | no | e.g. "Open to contracts from February 2027" |
| location | string | yes | city/country or "Remote" |
| timezone | string | no | e.g. "UTC+5" |
| email | email | yes | rendered obfuscated only |
| linkedin | URL | yes | must be a linkedin.com URL |
| github | URL | no | |
| photo | image | no | `photoAlt` recommended |
| services | {title, description}[] | no | ≤ 4; "How I can help" section (added from design brief) |

## Experience (`src/content/experience/*.yaml`)

| Field | Type | Required | Rules |
|---|---|---|---|
| role | string | yes | |
| organisation | string | yes | real name or generic description |
| confidential | boolean | no (default false) | when true, `organisation` must not be a URL and `url` must be absent |
| url | URL | no | |
| location | string | yes | or "Remote" |
| start | `YYYY-MM` | yes | |
| end | `YYYY-MM` \| `present` | yes | end ≥ start |
| engagement | enum `employee` \| `contract` \| `freelance` | yes | |
| summary | string | no | one line |
| outcomes | string[] | yes | 2–8 items; numeric claims (`\d+%`, `\d+x`) rejected unless `evidence` present |
| technologies | string[] | no | |
| evidence | URL[] | no | |

Ordering: by `start` descending.

## Skill group (`src/content/skills/*.yaml`)

| Field | Type | Required | Rules |
|---|---|---|---|
| area | string | yes | e.g. "API testing" |
| order | int | yes | display order |
| skills | string[] | yes | plain names only; schema is `.strict()` so level/percent fields are rejected |

## Certification (`src/content/certifications/*.yaml`)

| Field | Type | Required | Rules |
|---|---|---|---|
| name | string | yes | |
| issuer | string | yes | |
| date | date | yes | |
| expires | date | no | |
| verifyUrl | URL | no | strongly recommended |

## Education (`src/content/education/*.yaml`)

| Field | Type | Required |
|---|---|---|
| institution | string | yes |
| qualification | string | yes |
| start | `YYYY` | yes |
| end | `YYYY` | no |

## Topic (`src/content/topics/*.yaml`)

| Field | Type | Required | Rules |
|---|---|---|---|
| name | string | yes | initial: Full-stack QA, SDET, AI QA |
| description | string | yes | ≤ 200 chars |

## Blog post (`src/content/blog/*.md|mdx`)

| Field | Type | Required | Rules |
|---|---|---|---|
| title | string | yes | ≤ 90 chars |
| description | string | yes | 50–160 chars (meta description) |
| pubDate | date | yes | |
| updatedDate | date | no | ≥ pubDate |
| topics | reference(topics)[] | yes | ≥ 1 |
| cover | image | no | needs `coverAlt` when set |
| coverAlt | string | conditional | |
| draft | boolean | no (default false) | drafts excluded from build output, RSS and sitemap |
| body | Markdown | yes | |

Derived: `readingTime` (words / 220, rounded up).

## Project (`src/content/projects/*.md|mdx`)

| Field | Type | Required | Rules |
|---|---|---|---|
| name | string | yes | |
| tagline | string | yes | ≤ 120 chars |
| technologies | string[] | yes | ≥ 1 |
| status | enum `active` \| `maintained` \| `archived` | yes | |
| role | string | yes | e.g. "Author", "Maintainer", "Contributor" |
| links.repo / links.docs / links.demo | URL | no | at least one link required |
| order | int | no | featured ordering |
| featured | boolean | no | shown on home page teaser |
| body | Markdown | yes | must contain headings: Overview, Problem, How to use |

## Course (`src/content/courses/*.md`)

| Field | Type | Required | Rules |
|---|---|---|---|
| title | string | yes | |
| level | enum `beginner` \| `intermediate` \| `advanced` | yes | |
| summary | string | yes | |
| outcomes | string[] | yes | ≥ 2 "you will be able to…" items |
| draft | boolean | no | |
| body | Markdown | no | course introduction |

Derived: lessons (all lessons referencing this course, sorted by `order`), lesson count,
total estimated minutes.

## Lesson (`src/content/lessons/<course-slug>/*.md|mdx`)

| Field | Type | Required | Rules |
|---|---|---|---|
| course | reference(courses) | yes | must resolve |
| order | int | yes | unique within course |
| title | string | yes | |
| minutes | int | no | defaults to reading time |
| youtubeId | string | no | 11-char YouTube id |
| draft | boolean | no | |
| body | Markdown | yes | |

Relationship: Course 1 — * Lesson. Derived: previous/next lesson by `order`.

## Book (`src/content/books/*.md`)

| Field | Type | Required | Rules |
|---|---|---|---|
| title | string | yes | |
| author | string | yes | |
| finished | date | yes | only finished books exist |
| takeaway | string | yes | 1–2 sentences, ≤ 280 chars |
| cover | image | no | placeholder when absent |
| link | URL | no | |
| body | Markdown | yes | full review |

Schema is `.strict()`: `rating` or `status` fields are rejected (FR-024).

## State transitions

Only `draft: true → false` (publish) for blog posts, courses and lessons. Everything else is
static content with no runtime state.
