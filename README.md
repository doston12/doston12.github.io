# Personal website: SDET / AI QA Engineer

A personal site whose home page is a CV, with a blog, portfolio, courses and a library of book
reviews. It is built and tested like a product: every change passes automated quality gates
before it reaches AWS.

- **Stack**: Astro 7 (static), TypeScript, plain CSS · AWS S3 + CloudFront (CDK) · GitHub Actions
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
| `npm --prefix infra test` | G7: CDK infrastructure assertions |

## Adding content

One file per item in `src/content/`. A missing or invalid field fails the build with the file
name and field. Field reference: [data-model.md](specs/001-sdet-portfolio-site/data-model.md).

| To add | Create |
|---|---|
| CV job | `src/content/experience/<year>-<slug>.yaml` |
| Skill group | `src/content/skills/<nn>-<slug>.yaml` (no levels or percentages) |
| Certification | `src/content/certifications/<slug>.yaml` (recognised certifications only, with `verifyUrl`) |
| Blog post | `src/content/blog/<slug>.md` (`draft: true` keeps it unpublished) |
| Project | `src/content/projects/<slug>.md` with `## Overview`, `## Problem`, `## How to use` |
| Course | `src/content/courses/<slug>.md` |
| Lesson | `src/content/lessons/<course-slug>/<nn>-<slug>.md` with `course`, `order`, optional `youtubeId` |
| Book review | `src/content/books/<slug>.md` (finished books only, no ratings) |

House rules (enforced by tests): no percentage or "Nx" impact claims without an `evidence` link,
no skill bars or levels, confidential employers are described rather than named.

## Design

Visual design is applied only in `src/styles/` (`global.css`, `print.css`). Components use
stable class names and `data-testid` hooks; tests check structure and behaviour, not looks.

## Deploying (one-time setup)

```bash
cd infra && npm ci
npx cdk bootstrap aws://<account>/us-east-1
npx cdk deploy SiteStack -c budgetEmail=<you@domain>
npx cdk deploy GithubOidcStack -c githubRepo=<owner>/<repo>
# after registering a domain in Route 53:
npx cdk deploy SiteStack -c domainName=<domain> -c budgetEmail=<you@domain>
```

Then set GitHub repository variables `AWS_ROLE_ARN`, `SITE_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`
and `SITE_URL` from the stack outputs. Every push to `main` runs all gates, deploys, and runs a
live smoke test.
