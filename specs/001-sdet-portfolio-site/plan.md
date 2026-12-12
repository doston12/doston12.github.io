# Implementation Plan: SDET / AI QA Engineer Personal Website

**Branch**: `001-sdet-portfolio-site` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

## Summary

A static, content-driven personal website whose home page is the owner's CV, plus Blog,
Portfolio, Courses and Library sections. Built with Astro 7 (static output, typed content
collections, zero JS by default), plain CSS, hosted on GitHub Pages and published from the public
GitHub repository by GitHub Actions. (Amended 2026-12-12: AWS hosting dropped.) Every change passes automated quality gates (schema validation, content rules, link
check, Playwright smoke + axe accessibility, Lighthouse budgets) before deploy.
See [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript (Astro 7.5, Node 24 LTS)

**Primary Dependencies**: astro, @astrojs/mdx, @astrojs/rss, @astrojs/sitemap,
@astrojs/check

**Storage**: Content files in the repository (Markdown/MDX + YAML); built output in a private
GitHub Pages. No database.

**Testing**: Vitest (content rules, helpers), Playwright + @axe-core/playwright (smoke, a11y,
no-JS, print), linkinator (links), Lighthouse CI (@lhci/cli)

**Target Platform**: Modern evergreen browsers (Chromium, WebKit, Firefox), desktop and mobile;
served by GitHub Pages

**Project Type**: Static website

**Performance Goals**: LCP < 1.5 s home / < 2.5 s all pages on 4G (SC-002); Lighthouse ≥ 95 in
all categories (SC-003); JS per page ≤ 5 KB except lesson video facade

**Constraints**: Works without JS; WCAG 2.2 AA; strict CSP (meta tag); zero hosting cost; served
from the domain root; no secrets in repo; no third-party cookies

**Scale/Scope**: ~5 sections, ~12 page templates, tens to low hundreds of content items;
personal-site traffic (< 10k visits/month)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | How the plan complies | Status |
|---|---|---|
| I. Honest, verifiable content | Experience schema rejects numeric claims without `evidence`; Vitest scan (G2) | ✅ |
| II. Minimalism & readability | Plain CSS, system fonts, 5 nav items, no animations; hero shows who/what/contact above the fold | ✅ |
| III. Credentials that matter | Certification schema needs issuer/date, `verifyUrl` recommended; content review checklist | ✅ |
| IV. Content as code | Typed content collections; adding content = one file; build fails with file + field | ✅ |
| V. The site is the proof | Gates G1–G9 in CI; deploy blocked on failure; site listed as a portfolio project | ✅ |
| VI. Performance & accessibility | Static HTML, zero JS default, axe on every route, Lighthouse ≥ 95, no-JS tests | ✅ |
| VII. Confidentiality & privacy | `confidential` flag on experience; obfuscated email; no analytics/cookies in v1; YouTube nocookie facade | ✅ |
| Hosting constraints (v2.0.0) | GitHub Pages via Actions; static only; HTTPS; meta CSP; root-path check in workflow | ✅ |
| Workflow | Spec Kit flow; PR → CI; `main` auto-deploys after gates | ✅ |

**Post-design re-check (after Phase 1)**: ✅ No violations. Data model, contracts and quickstart
introduce no server components, no stored secrets and no new principles exceptions.

## Project Structure

### Documentation (this feature)

```text
specs/001-sdet-portfolio-site/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── routes.md
│   └── hosting-and-gates.md
├── checklists/requirements.md
└── tasks.md              # created by /speckit-tasks
```

### Source Code (repository root)

```text
.
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── .nvmrc
├── lighthouserc.json
├── playwright.config.ts
├── vitest.config.ts
├── public/
│   ├── robots.txt
│   ├── favicon.svg
│   └── og-default.png
├── src/
│   ├── content.config.ts          # all collection schemas (data-model.md)
│   ├── content/
│   │   ├── profile/profile.yaml
│   │   ├── experience/*.yaml
│   │   ├── skills/*.yaml
│   │   ├── certifications/*.yaml
│   │   ├── education/*.yaml
│   │   ├── topics/*.yaml
│   │   ├── blog/*.md
│   │   ├── projects/*.md
│   │   ├── courses/*.md
│   │   ├── lessons/<course>/*.md
│   │   └── books/*.md
│   ├── layouts/
│   │   ├── BaseLayout.astro       # head/SEO, header, footer
│   │   └── ArticleLayout.astro    # posts, lessons, reviews, projects
│   ├── components/
│   │   ├── SEO.astro
│   │   ├── Header.astro / Footer.astro
│   │   ├── ContactLinks.astro     # obfuscated email + LinkedIn
│   │   ├── ExperienceTimeline.astro
│   │   ├── SkillGroups.astro / CertificationList.astro / EducationList.astro
│   │   ├── PostCard.astro / ProjectCard.astro / CourseCard.astro / BookCard.astro
│   │   ├── YouTube.astro          # click-to-load facade
│   │   └── LessonNav.astro
│   ├── lib/                       # pure helpers: sorting, reading time, content rules, nav
│   ├── scripts/                   # tiny client scripts: email, copy-code, youtube
│   ├── styles/
│   │   ├── global.css
│   │   └── print.css
│   └── pages/
│       ├── index.astro            # one page: CV + Blog/Portfolio/Courses/Library sections
│       ├── 404.astro
│       ├── rss.xml.ts
│       ├── blog/[slug].astro
│       ├── blog/topics/[topic].astro
│       ├── portfolio/[slug].astro
│       ├── courses/[course]/index.astro
│       ├── courses/[course]/[lesson].astro
│       └── library/[slug].astro
├── tests/
│   ├── unit/                      # Vitest: content rules, lib helpers
│   └── e2e/                       # Playwright: smoke, a11y, no-js, print, live smoke
└── .github/workflows/
    ├── ci.yml
    ├── pages.yml
    └── link-check.yml
```

**Structure Decision**: Single Astro project at the repository root (the site is the product).
No infrastructure code: GitHub Pages hosts the built `dist/`. Tests live in `tests/` split by gate type, matching
[contracts/hosting-and-gates.md](./contracts/hosting-and-gates.md).

## Layout (amended 2026-12-12)

Single page: the home page holds the CV and the content sections; the menu links to `/#<section>`.
Item pages keep their own URLs and link back to their section. See contracts/routes.md.

## Delivery order (by user story priority)

1. **Foundation**: repo, tooling, base layout, design tokens, CI skeleton.
2. **US1 (P1) CV home page** + print view + contact → first deploy to `<username>.github.io`.
3. **US6 (P2) publishing gates**: content rules, full CI, GitHub Pages deploy.
4. **US2 (P2) Blog** with topics and RSS.
5. **US3 (P3) Portfolio** (including this site as a project).
6. **US4 (P4) Courses and lessons** with YouTube facade.
7. **US5 (P5) Library**.
8. **Domain (optional)**: add a custom domain in the Pages settings.

## Complexity Tracking

No constitution violations to justify.
