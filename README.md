# Personal website: SDET / AI QA Engineer

A one-page personal site: the home page is a CV followed by Blog, Portfolio, Courses and Library
sections; each post, project, course and book review opens on its own page. It is built and tested like a product: every change passes automated quality gates
before it is published.

- **Stack**: Astro 7 (static), TypeScript, plain CSS · GitHub Pages · GitHub Actions
- **Specs**: [`specs/001-sdet-portfolio-site/`](specs/001-sdet-portfolio-site/) (Spec Kit) and the
  project [constitution](.specify/memory/constitution.md)

## Commands

Requires Node 24 (`nvm use`).

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server on http://localhost:4321 |
| `npm run check` | G1: type check, content schema validation, build |
| `npm run test:unit` | G2: content rules (no unsourced numbers, no skill levels, schema rejections) |
| `npm run test:links` | G3: internal broken-link check on the built site |
| `npm run test:e2e` | G4 + G5: Playwright smoke, no-JS, print and axe accessibility tests |
| `npm run test:lhci` | G6: Lighthouse ≥ 95 in every category |
| `npm run verify` | All of the above, in order |

## Adding content

One file per item in `src/content/`. A missing or invalid field fails the build with the file
name and field. Field reference: [data-model.md](specs/001-sdet-portfolio-site/data-model.md).

| To add | Create |
|---|---|
| CV job | `src/content/experience/<year>-<slug>.yaml` |
| Skill group | `src/content/skills/<nn>-<slug>.yaml` (no levels or percentages) |
| Certification | `src/content/certifications/<slug>.yaml` (recognised certifications only, with `seal` and `verifyUrl`) |
| Blog post | `src/content/blog/<slug>.md` (`draft: true` keeps it unpublished) |
| Project | `src/content/projects/<slug>.md` with `## Overview`, `## Problem`, `## How to use` (optional `preview` draws the card's mock screenshot) |
| Article (external, e.g. Medium) | `src/content/articles/<nn>-<slug>.yaml` with `title`, `url`, `platform`, `note`, `order` |
| Course | `src/content/courses/<slug>.md` |
| Lesson | `src/content/lessons/<course-slug>/<nn>-<slug>.md` with `course`, `order`, optional `youtubeId` |
| Book review | `src/content/books/<slug>.md` (finished books only, no ratings) |

House rules (enforced by tests): no percentage or "Nx" impact claims without an `evidence` link,
no skill bars or levels, confidential employers are described rather than named.

## Design

Visual design is applied only in `src/styles/` (`global.css`, `print.css`). Components use
stable class names and `data-testid` hooks; tests check structure and behaviour, not looks.

## Publishing

Hosted on GitHub Pages. One-time setup: the repository is named `<username>.github.io`
(so the site is served from the domain root), and Settings → Pages → Source is set to
**GitHub Actions**. Every push to `main` runs all gates, publishes, then runs a live smoke test.
A custom domain can be added later in Settings → Pages.
