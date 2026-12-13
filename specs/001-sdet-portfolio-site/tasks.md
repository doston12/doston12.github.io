---
description: "Task list for the SDET / AI QA Engineer personal website"
---

# Tasks: SDET / AI QA Engineer Personal Website

**Input**: Design documents from `specs/001-sdet-portfolio-site/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included. Constitution Principle V requires automated quality gates
(contracts/hosting-and-gates.md G1–G9).

**Design note**: The visual design is being created separately by the owner. All page tasks
produce semantic, unstyled-by-default markup with stable class names and `data-testid`
hooks; visual styling lives only in `src/styles/` and is delivered by the design tasks in the
final phase (marked **[DESIGN]**). Tests assert structure and behaviour, never visual details.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story from spec.md (US1–US6)

---

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Initialise Astro 7 project (static output, strict TypeScript) with `package.json`, `astro.config.mjs`, `tsconfig.json`; pin Node 24 in `.nvmrc` and `engines`
- [x] T002 Add integrations @astrojs/mdx, @astrojs/rss, @astrojs/sitemap, @astrojs/check in `astro.config.mjs` with `site` read from `SITE_URL` env (fallback `http://localhost:4321`) and `trailingSlash: 'always'`, `build.format: 'directory'`
- [x] T003 [P] Add Vitest config in `vitest.config.ts` and `npm run test:unit`
- [x] T004 [P] Add Playwright config in `playwright.config.ts` (Chromium + WebKit, `webServer` runs `astro preview`, `BASE_URL` override for live smoke) and `npm run test:e2e`
- [x] T005 [P] Add linkinator script `npm run test:links` scanning built `dist/` via preview server
- [x] T006 [P] Add Lighthouse CI config `lighthouserc.json` (home + one page per section, all categories ≥ 0.95) and `npm run test:lhci`
- [x] T007 Add `npm run check` (astro check + build) and `npm run verify` (check → unit → links → e2e → lhci) in `package.json`
- [x] T008 [P] Add `README.md` with project purpose, commands and content-authoring guide

---

## Phase 2: Foundational (Blocking Prerequisites)

- [x] T009 Define all content collection schemas in `src/content.config.ts` per data-model.md: Profile.*, Experience.*, SkillGroup.* (strict, no level fields), Certification.*, Education.*, Topic.*, BlogPost.*, Project.*, Course.*, Lesson.*, Book.* (strict, no rating/status)
- [x] T010 Implement content rules in `src/lib/content-rules.ts`: unsourced numeric claim detection (data-model.md Experience.outcomes, Experience.evidence), confidential organisation check (Experience.confidential, Experience.url), end ≥ start (Experience.start, Experience.end)
- [x] T011 [P] Implement helpers in `src/lib/content.ts`: published filters (BlogPost.draft, Course.draft, Lesson.draft), sort orders, reading time, lessons-for-course with prev/next (Lesson.order), section visibility for nav (FR-001)
- [x] T012 [P] Implement `src/components/SEO.astro` (default image file itself is T065) (title, description, canonical, Open Graph/Twitter, default `public/og-default.png`) per FR-025
- [x] T013 Implement `src/layouts/BaseLayout.astro` with skip link, `Header.astro` (nav hides empty sections), `Footer.astro`, `<main>` landmark, and stylesheet imports from `src/styles/`
- [x] T014 [P] Create placeholder design tokens and minimal readable base in `src/styles/global.css` and `src/styles/print.css` (replaced by [DESIGN] tasks)
- [x] T015 [P] Implement `src/components/ContactLinks.astro` + `src/scripts/email.ts`: obfuscated email (Profile.email), copy button, `<noscript>` fallback, LinkedIn link (Profile.linkedin) per FR-011/FR-012
- [x] T016 [P] Create `src/pages/404.astro` linking to main sections (FR-003)
- [x] T017 [P] Add `public/robots.txt` referencing sitemap and `public/favicon.svg`
- [x] T018 [P] Unit tests for content rules and helpers in `tests/unit/content-rules.test.ts` and `tests/unit/content.test.ts`
- [x] T019 [P] Repo-wide content scan test in `tests/unit/content-scan.test.ts` (fails on unsourced numbers / skill percentages in any content file)
- [x] T020 [P] Shared e2e fixtures in `tests/e2e/fixtures.ts`: axe check helper (wcag2a/2aa/21aa/22aa), route list from contracts/routes.md

**Checkpoint**: Foundation ready; user stories can proceed.

---

## Phase 3: User Story 1 - CV home page (P1) 🎯 MVP

**Goal**: Home page is a complete, printable CV with contact.
**Independent Test**: With only CV content, a visitor can tell role, expertise, recent work and
how to contact the owner; print view is a clean CV.

### Tests (write first)

- [x] T021 [P] [US1] E2E `tests/e2e/home.spec.ts`: h1 name, headline, availability, contact visible above the fold (desktop + mobile viewport), sections `#experience` `#skills` `#certifications` `#education`, experience order newest first, LinkedIn opens new tab
- [x] T022 [P] [US1] E2E `tests/e2e/print.spec.ts`: print media hides header/footer/nav; PDF ≤ 3 pages with sample content
- [x] T023 [P] [US1] E2E `tests/e2e/no-js.spec.ts`: home renders with JS disabled, email fallback text present
- [x] T024 [P] [US1] E2E a11y `tests/e2e/a11y.spec.ts`: axe on `/` and `/404` (extended per story)

### Implementation

- [x] T025 [P] [US1] Sample content: `src/content/profile/profile.yaml`, `src/content/experience/*.yaml` (incl. one confidential), `src/content/skills/*.yaml`, `src/content/certifications/*.yaml`, `src/content/education/*.yaml` (clearly marked placeholders for owner to replace)
- [x] T026 [P] [US1] `src/components/ExperienceTimeline.astro` rendering Experience.* (confidential → no link)
- [x] T027 [P] [US1] `src/components/SkillGroups.astro`, `CertificationList.astro` (Certification.verifyUrl), `EducationList.astro`
- [x] T028 [US1] `src/pages/index.astro` composing intro (Profile.availability), timeline, skills, certifications, education
- [x] T029 [US1] Print rules in `src/styles/print.css` (structure only: hide chrome, avoid breaks inside entries, print link URLs)

**Checkpoint**: MVP CV works and passes G1–G6 locally.

---

## Phase 4: User Story 6 - Publishing pipeline and hosting (P2)

**Goal**: Push to `main` publishes to GitHub Pages only when all gates pass.
**Independent Test**: A PR with a broken link or missing field fails CI; merging a valid change
updates the live site.

> Amended 2026-12-12: AWS hosting (former T030–T034, T036) replaced by GitHub Pages.

- [x] T030 [US6] Remove AWS CDK infrastructure (`infra/`) and the AWS deploy workflow
- [x] T031 [US6] Content-Security-Policy as `<meta>` tag from `src/lib/security.ts` in `src/layouts/BaseLayout.astro`, unit test `tests/unit/security.test.ts`
- [x] T035 [US6] `.github/workflows/ci.yml`: Node 24, install, G1–G6 on PR and as reusable workflow, upload Playwright/LHCI reports
- [x] T036 [US6] `.github/workflows/pages.yml`: on push to `main` → gates → build with Pages URL (fail if served from a sub-path) → deploy to Pages → live smoke (G8)
- [x] T037 [P] [US6] `.github/workflows/link-check.yml`: weekly external link check, opens/updates an issue on failure (G9)
- [x] T038 [P] [US6] `tests/e2e/live-smoke.spec.ts` (tagged `@live`): every route 200, CSP meta present, 404 page, trailing-slash redirect, HTTPS redirect

---

## Phase 5: User Story 2 - Blog (P2)

**Goal**: Topic-filtered blog with RSS.
**Independent Test**: Two posts in different topics; filter, read, share, RSS valid; drafts hidden.

- [x] T039 [P] [US2] E2E `tests/e2e/blog.spec.ts`: list order, topic filter, post page fields, code block copy button, draft not reachable, RSS valid and draft-free, OG tags present
- [x] T040 [P] [US2] Sample content: `src/content/topics/{fullstack-qa,sdet,ai-qa}.yaml`, `src/content/blog/*.md` (≥ 2 published, 1 draft, one with code)
- [x] T041 [P] [US2] `src/components/PostCard.astro` (BlogPost.title, BlogPost.description, BlogPost.pubDate, BlogPost.topics, reading time)
- [x] T042 [US2] `src/layouts/ArticleLayout.astro` (h1, meta line, table of contents for long content) and `src/scripts/copy-code.ts`
- [x] T043 [US2] Pages `src/pages/blog/index.astro`, `src/pages/blog/[slug].astro`, `src/pages/blog/topics/[topic].astro`
- [x] T044 [US2] Feed `src/pages/rss.xml.ts` (published posts only)
- [x] T045 [US2] Add blog routes to a11y and Lighthouse URL lists

---

## Phase 6: User Story 3 - Portfolio (P3)

**Goal**: Project list and detail pages with usage instructions.
**Independent Test**: Two projects; each explains what/why/how with working links.

- [x] T046 [P] [US3] E2E `tests/e2e/portfolio.spec.ts`: list fields, detail headings Overview/Problem/How to use, ≥ 1 link
- [x] T047 [P] [US3] Sample content `src/content/projects/personal-website.md` (this site) + one placeholder project; schema check for required body headings (Project.links, Project.status)
- [x] T048 [P] [US3] `src/components/ProjectCard.astro`
- [x] T049 [US3] Pages `src/pages/portfolio/index.astro`, `src/pages/portfolio/[slug].astro`
- [x] T050 [US3] Add portfolio routes to a11y and Lighthouse URL lists

---

## Phase 7: User Story 4 - Courses (P4)

**Goal**: Text-first courses with ordered lessons and click-to-load YouTube video.
**Independent Test**: One course, three lessons, one video; navigate start to end; video plays
on page; no-JS shows link.

- [x] T051 [P] [US4] E2E `tests/e2e/courses.spec.ts`: list fields, outline order, prev/next, video facade loads iframe only after click, no-JS link fallback, no request to youtube before click
- [x] T052 [P] [US4] Sample content `src/content/courses/*.md`, `src/content/lessons/<course>/*.md` (Lesson.course, Lesson.order, Lesson.youtubeId)
- [x] T053 [P] [US4] `src/components/YouTube.astro` + `src/scripts/youtube.ts` (youtube-nocookie, thumbnail from i.ytimg.com)
- [x] T054 [P] [US4] `src/components/CourseCard.astro`, `src/components/LessonNav.astro`
- [x] T055 [US4] Pages `src/pages/courses/index.astro`, `src/pages/courses/[course]/index.astro`, `src/pages/courses/[course]/[lesson].astro`
- [x] T056 [US4] Add course routes to a11y and Lighthouse URL lists

---

## Phase 8: User Story 5 - Library (P5)

**Goal**: Finished-book reviews.
**Independent Test**: Three books, newest finished first, each review readable; cover fallback.

- [x] T057 [P] [US5] E2E `tests/e2e/library.spec.ts`: order by Book.finished, fields, placeholder cover, review page
- [x] T058 [P] [US5] Sample content `src/content/books/*.md` (one without cover)
- [x] T059 [P] [US5] `src/components/BookCard.astro` with placeholder cover
- [x] T060 [US5] Pages `src/pages/library/index.astro`, `src/pages/library/[slug].astro`
- [x] T061 [US5] Add library routes to a11y and Lighthouse URL lists

---

## Phase 8b: One-page layout (amended 2026-12-12)

- [x] T069 Move Blog, Portfolio, Courses and Library lists onto `src/pages/index.astro` as sections; remove `src/pages/{blog,portfolio,courses,library}/index.astro` and `src/components/Teasers.astro`
- [x] T070 Menu links to `/#<section>` in `src/lib/collections.ts` (getNavigation) and `src/components/Header.astro`
- [x] T071 Back links to the home section on item pages via `back` prop in `src/layouts/ArticleLayout.astro`; topic page back link
- [x] T072 Print hides content sections in `src/styles/print.css`
- [x] T073 Update e2e tests for one page (`tests/e2e/routes.ts`, `home.spec.ts`, `no-js.spec.ts`, `print.spec.ts`, `sections.spec.ts`) and Lighthouse URLs

---

## Phase 9: Design, domain and polish

- [ ] T062 [DESIGN] Apply owner's visual design: tokens, typography, layout in `src/styles/global.css`
- [ ] T063 [DESIGN] Apply design to components (class-level styles only; markup changes only if the design requires)
- [ ] T064 [DESIGN] Final print styling in `src/styles/print.css`; re-run print test
- [ ] T065 [DESIGN] Social preview image `public/og-default.png` and favicon in final design
- [ ] T066 Owner replaces placeholder content with real CV, posts, projects, courses, books
- [ ] T067 Owner creates the `<username>.github.io` repository, enables Pages (source: GitHub Actions) and pushes; optional custom domain later
- [ ] T068 Run quickstart.md end to end; all gates green; tag `v1.0.0`

---

## Dependencies & Execution Order

- Setup (T001–T008) → Foundational (T009–T020) → user stories.
- US1 is the MVP and should come first. US6 (pipeline) can start once US1 builds.
- US2, US3, US4, US5 are independent of each other after Foundational and can run in parallel.
- [DESIGN] tasks depend on the owner's design and on page markup existing; they can be
  applied at any time and only touch `src/styles/` plus component class names.

## Parallel examples

- Foundational: T012, T014, T015, T016, T017, T018, T019, T020 together.
- US1: T021–T024 tests together, then T025–T027 together, then T028–T029.
- After Foundational: US2, US3, US4, US5 phases in parallel by different agents.

## Implementation Strategy

1. MVP: Setup → Foundational → US1 → local gates green.
2. Publish: US6 → first deploy to `<username>.github.io`.
3. Increment: US2 → US3 → US4 → US5, each releasable on its own.
4. Design (and optional custom domain) when the owner is ready.
