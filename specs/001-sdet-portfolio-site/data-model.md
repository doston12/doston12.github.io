# Data Model: SDET / AI QA Engineer Personal Website

All entities are content files in `src/content/`, validated by Zod schemas in
`src/content.config.ts` at build time. A schema failure fails the build with file path and
field name. Dates are ISO `YYYY-MM-DD` (or `YYYY-MM` where noted). The `id` of each entry is
derived from its file name (slug).

## Profile (`src/content/profile/profile.yaml`, exactly one entry)

| Field | Type | Required | Rules |
|---|---|---|---|
| name | string | yes | |
| role | string | yes | short role under the name in the sidebar, e.g. "SDET · AI QA Engineer"; ≤ 60 chars |
| headline | string | yes | hero headline (the home page h1); ≤ 80 chars |
| summary | string | yes | 1–2 sentences, ≤ 400 chars; used as the meta description |
| intro | string[] | yes | 1–3 hero paragraphs, ≤ 600 chars each |
| availability.status | enum `available` \| `limited` \| `unavailable` | yes | |
| availability.note | string | no | e.g. "Open to contracts from February 2027" |
| location | string | yes | city/country or "Remote" |
| workMode | string | no | e.g. "Remote/Hybrid" |
| engagementTypes | string | no | e.g. "Contract · Full-time" |
| timezone | string | no | e.g. "UTC+0" |
| rightToWork | string | no | e.g. "Stamp 4 · no sponsorship needed" |
| experienceYears | string | no | e.g. "5+ years" |
| email | email | yes | rendered obfuscated only |
| linkedin | URL | yes | must be a linkedin.com URL |
| github | URL | no | |
| medium | URL | no | |
| photo | image | no | `photoAlt` recommended |
| highlights | string[] | no | tags under the hero facts |
| tools | string[] | no | names in the scrolling tool belt |
| services | {tag, icon, title, description}[] | no | ≤ 4; "What I do" section; `icon` is `spark` \| `terminal` \| `target` \| `flag`; description ≤ 320 chars |
| servicesNote | string | no | one line beside the "What I do" title |

## Experience (`src/content/experience/*.yaml`)

| Field | Type | Required | Rules |
|---|---|---|---|
| role | string | yes | |
| organisation | string | yes | real name or generic description |
| confidential | boolean | no (default false) | when true, `organisation` must not be a URL and `url` must be absent |
| url | URL | no | |
| location | string | no | or "Remote" |
| start | `YYYY-MM` \| `YYYY` | yes | a bare year is shown as just the year |
| end | `YYYY-MM` \| `YYYY` \| `present` | yes | end ≥ start |
| engagement | enum `employee` \| `contract` \| `freelance` \| `internship` | yes | a badge is shown for everything except `employee` |
| summary | string | no | one line |
| outcomes | string[] | yes | 2–8 items; numeric claims (`\d+%`, `\d+x`) rejected unless `evidence` present |
| technologies | string[] | no | |
| evidence | URL[] | no | |

Ordering: by `start` descending.

## Skill group (`src/content/skills/*.yaml`)

| Field | Type | Required | Rules |
|---|---|---|---|
| area | string | yes | e.g. "API testing" |
| order | int | yes | display order (groups are lettered A, B, C… in this order) |
| wide | boolean | no (default false) | wide groups take half a row instead of a third |
| skills | string[] | yes | plain names only; schema is `.strict()` so level/percent fields are rejected |

## Certification (`src/content/certifications/*.yaml`)

| Field | Type | Required | Rules |
|---|---|---|---|
| name | string | yes | |
| issuer | string | yes | |
| level | string | no | e.g. "Advanced Level" |
| seal | string | yes | ≤ 4 chars shown in the badge, e.g. "TTA" |
| date | date | no | the year is shown when set |
| expires | date | no | |
| verifyUrl | URL | no | strongly recommended |
| order | int | no | display order |

## Education (`src/content/education/*.yaml`)

| Field | Type | Required |
|---|---|---|
| institution | string | yes |
| qualification | string | yes |
| start | `YYYY` | yes |
| end | `YYYY` | no |
| programme | string | no |
| parts | {label, institution, start, end}[] | no |

`parts` is for joint degrees: one line per university and year, e.g. an Erasmus Mundus master's.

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
| tagline | string | yes | ≤ 200 chars |
| technologies | string[] | yes | ≥ 1 |
| status | enum `active` \| `maintained` \| `archived` | yes | |
| role | string | yes | e.g. "Author", "Maintainer", "Contributor" |
| links.repo / links.docs / links.demo | URL | no | at least one link required |
| order | int | no | featured ordering |
| featured | boolean | no | shown on home page teaser |
| covers | string | no | ≤ 160 chars; the "Covers" line on the card |
| preview | `terminal` \| `checks` object | no | decorative card "screenshot": `terminal` has `bar`, `badge`, `tree[]`, `lines[]`, `summary`; `checks` has `bar`, `badge`, `rows[]` |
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

## Article (`src/content/articles/*.yaml`)

External writing (e.g. Medium), shown in the "Lately" carousel.

| Field | Type | Required | Rules |
|---|---|---|---|
| title | string | yes | ≤ 120 chars |
| url | URL | yes | opens in a new tab |
| platform | string | yes | e.g. "Medium" |
| note | string | yes | ≤ 80 chars, e.g. "Locust · Python · in Uzbek" |
| language | BCP 47 | no (default `en`) | language of the article itself |
| order | int | yes | display order |

## State transitions

Only `draft: true → false` (publish) for blog posts, courses and lessons. Everything else is
static content with no runtime state.
