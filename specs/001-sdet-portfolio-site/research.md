# Research: SDET / AI QA Engineer Personal Website

**Feature**: 001-sdet-portfolio-site | **Date**: 2026-12-12

Owner decisions taken as input: recommended stack accepted (Astro, plain CSS, AWS S3 +
CloudFront + Route 53 + ACM via CDK, Playwright, GitHub Actions with OIDC); no domain owned yet;
code lives in a public GitHub repository.

## R1. Site generator

- **Decision**: Astro 7.x, static output (`output: 'static'`), TypeScript, content collections
  with Zod schemas.
- **Rationale**: Pre-renders plain HTML (Principle VI: works without JS), ships zero JS by
  default, built-in Markdown/MDX and Shiki syntax highlighting (FR-015), content schemas
  validated at build time (Principle IV, FR-027), first-party RSS and sitemap integrations
  (FR-016, FR-026).
- **Alternatives considered**: Next.js (heavier runtime, needs SSR thinking for a static site);
  Hugo (fast, but Go templates and weaker typed content validation); plain HTML (no content
  pipeline, blog and courses become manual).
- **Note**: Astro 7.5 requires Node ≥ 22.23.4. Local Node is 22.23.1, so local Node must be
  upgraded (use Node 24 LTS, pinned in `.nvmrc` and CI).

## R2. Styling and typography

- **Decision**: Plain CSS with custom properties (design tokens), one `global.css` plus
  `print.css`; system UI font stack for text and system monospace stack for code; light/dark
  via `prefers-color-scheme`.
- **Rationale**: Minimal dependencies and no third-party font requests (faster, simpler CSP).
  The design is intentionally small, so utility frameworks add more than they save.
- **Alternatives considered**: Tailwind (fine, but adds a build dependency and noisy markup for
  a site with a dozen templates); self-hosted web font (can be added later if the system stack
  looks too plain; one family max per Principle II).

## R3. Content model and authoring

- **Decision**: Astro content collections via the `glob` loader:
  - Data collections (YAML): `profile`, `experience`, `skills`, `certifications`, `education`,
    `topics`.
  - Markdown/MDX collections: `blog`, `projects`, `courses`, `lessons`, `books`.
  - Lessons reference their course with `reference('courses')` plus an explicit `order`.
- **Rationale**: One file per item; Zod schemas enforce required fields and content rules
  (no skill percentages, unsourced numeric claims flagged). Build fails with file and field
  name on error (US6 scenario 2).
- **Alternatives considered**: Headless CMS (extra service and cost, against "content as code");
  single big YAML CV file (harder diffs and reviews).

## R4. Enforcing "no unsourced numbers" (Principle I, SC-008)

- **Decision**: A Zod `superRefine` on experience outcomes and project text flags patterns such
  as `\d+\s?%` or `\d+x` unless the entry has an `evidence` URL. Additionally a Vitest unit
  test scans all content files for the same patterns and lists offenders.
- **Rationale**: Turns a design principle into an automated gate, which is also a nice
  SDET showcase.
- **Alternatives considered**: Manual review only (easy to forget).

## R5. YouTube embeds in lessons

- **Decision**: Custom `YouTube.astro` "facade" component: renders a thumbnail and play button
  linking to the video (works without JS); on click, a few lines of JS swap in an iframe from
  `youtube-nocookie.com` with autoplay.
- **Rationale**: Zero YouTube cost until the user clicks (performance budget, FR-020), no
  cookies before interaction (Principle VII), plain-link fallback when blocked (US4 scenario 5).
- **Alternatives considered**: Raw iframe (heavy, ~500 KB+ and cookies on load);
  `lite-youtube-embed` package (good, but our component is ~30 lines and dependency-free).

## R6. Email protection (FR-012)

- **Decision**: Email stored in `profile.yaml`; rendered in HTML as a reversed/encoded string,
  assembled into a `mailto:` link and a copy button by a tiny inline script. `<noscript>`
  fallback shows `name [at] domain`.
- **Rationale**: Defeats naive harvesters, keeps one-click contact for humans.
- **Alternatives considered**: Contact form (rejected by owner); plain `mailto:` (spam).

## R7. Hosting on AWS

- **Decision**: Private S3 bucket + CloudFront distribution with Origin Access Control;
  CloudFront Function for clean URLs (`/blog/post/` → `/blog/post/index.html`) and
  `www` → apex redirect; Response Headers Policy for HSTS, CSP, X-Content-Type-Options,
  Referrer-Policy, Permissions-Policy, frame-ancestors none; custom 404 page;
  ACM certificate (us-east-1) and Route 53 hosted zone when a domain exists.
- **Rationale**: Static-first, pay-per-use. Expected cost: Route 53 hosted zone 0.50 USD/month,
  S3 and CloudFront within or near free tier at personal traffic → well under 5 USD/month
  (SC-007). CloudFront SLA covers the 99.9% availability target.
- **Alternatives considered**: AWS Amplify Hosting (simpler, but less control over headers
  and less infrastructure-as-code showcase); EC2/Lightsail (always-on cost, patching).
- **Domain**: The owner has no domain yet. The CDK stack takes the domain as optional context;
  without it the site deploys on the `*.cloudfront.net` address so work is not blocked.
  Registering via Route 53 Domains (for example a `.com` or `.dev`, roughly 12–20 USD/year)
  keeps DNS in AWS. Domain registration is a manual, owner-approved step.

## R8. Infrastructure as code

- **Decision**: AWS CDK v2 in TypeScript, in `infra/` with its own `package.json`. Stacks:
  `SiteStack` (bucket, distribution, function, headers, optional cert/DNS, budget alarm) and
  `GithubOidcStack` (GitHub OIDC provider + least-privilege deploy role restricted to this
  repo's `main` branch). CDK assertion tests with Jest/Vitest.
- **Rationale**: Same language as the site; CDK unit tests are another testing showcase.
- **Alternatives considered**: Terraform (good, but a second language/toolchain); SAM (aimed at
  serverless apps, not static hosting).

## R9. Testing and quality gates (Principle V)

| Gate | Tool | Runs on |
|---|---|---|
| Type and content schema check | `astro check` + `astro build` | every PR and main |
| Content rules (no unsourced numbers, no skill %) | Vitest | every PR and main |
| Internal broken links | linkinator against `dist/` served locally | every PR and main |
| Page smoke tests (every route, nav, 404, no-JS, print view) | Playwright | every PR and main |
| Accessibility (WCAG 2.2 AA rules) | `@axe-core/playwright` on every route | every PR and main |
| Performance/SEO/best-practices ≥ 95 | Lighthouse CI on home + one page per section | every PR and main |
| Infrastructure assertions | CDK assertions tests | every PR and main |
| External links (GitHub, YouTube, LinkedIn, cert verification) | linkinator, scheduled weekly; opens a GitHub issue | weekly cron |
| Post-deploy smoke | Playwright against the live URL | after deploy |

- **Rationale**: Each spec success criterion maps to an automated check.
- **Alternatives considered**: Cypress (fine, but Playwright handles multiple browsers,
  JS-disabled contexts and print media emulation natively).

## R10. CI/CD

- **Decision**: GitHub Actions. `ci.yml` runs all gates on pull requests and pushes.
  `deploy.yml` on push to `main`: rerun gates → assume AWS role via OIDC → `aws s3 sync dist/`
  with cache headers (hashed assets immutable, HTML no-cache) → CloudFront invalidation →
  live smoke test. `link-check.yml` weekly. Branch protection on `main` requires CI.
- **Rationale**: No long-lived AWS keys in a public repo; deploys are blocked by any failing
  gate (FR-028).
- **Alternatives considered**: CDK `BucketDeployment` for content (slower, mixes infra and
  content deploys); GitLab CI (code lives on GitHub).

## R11. Analytics (FR-030)

- **Decision**: None in the first release. CloudFront standard logs or a cookieless service
  (for example Plausible or a self-hosted alternative) can be added later as a separate spec.
- **Rationale**: Keeps scope and cost down; no consent banner needed.

## R12. Social previews (FR-025)

- **Decision**: Per-page `<title>`, meta description, canonical URL and Open Graph/Twitter
  tags from a shared `SEO.astro` component. Image: the item's cover if set, otherwise one
  default site preview image.
- **Alternatives considered**: Auto-generated OG images per post (nice, adds dependencies;
  deferred).

## Open items (not blocking)

- Domain name choice and registration (owner action).
- Owner's real CV content, photo, certifications and first posts.
