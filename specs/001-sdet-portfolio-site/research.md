# Research: SDET / AI QA Engineer Personal Website

**Feature**: 001-sdet-portfolio-site | **Date**: 2026-12-12

Owner decisions taken as input: recommended stack accepted (Astro, plain CSS, Playwright, GitHub Actions); hosting
changed from AWS to GitHub Pages on 2026-12-12; no domain owned yet;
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

## R7. Hosting (amended 2026-12-12)

- **Decision**: GitHub Pages, published by GitHub Actions (`actions/deploy-pages`) from the public
  repository. Served from the domain root: repository named `<username>.github.io`, or a custom
  domain added later in Settings → Pages.
- **Rationale**: The owner does not want to run hosting. The site is fully static, so Pages covers
  every requirement at zero cost with automatic HTTPS. GitHub Pages serves `404.html` with a 404
  status and redirects `/path` to `/path/`.
- **Trade-offs accepted**: no custom response headers (CSP moves to a `<meta>` tag;
  `frame-ancestors`, HSTS settings and cache headers are GitHub's defaults); no server-side
  features.
- **Alternatives considered**: AWS S3 + CloudFront via CDK (original plan; dropped as
  unnecessary hosting work); Netlify/Vercel (also free, but another account and service).
- **Root path**: all internal links are root-relative (`/blog/`). The workflow fails if Pages
  reports a sub-path (a repo not named `<username>.github.io` without a custom domain).

## R8. Infrastructure as code (dropped 2026-12-12)

No infrastructure to define: GitHub Pages hosts the build output.

## R9. Testing and quality gates (Principle V)

| Gate | Tool | Runs on |
|---|---|---|
| Type and content schema check | `astro check` + `astro build` | every PR and main |
| Content rules (no unsourced numbers, no skill %) | Vitest | every PR and main |
| Internal broken links | linkinator against `dist/` served locally | every PR and main |
| Page smoke tests (every route, nav, 404, no-JS, print view) | Playwright | every PR and main |
| Accessibility (WCAG 2.2 AA rules) | `@axe-core/playwright` on every route | every PR and main |
| Performance/SEO/best-practices ≥ 95 | Lighthouse CI on home + one page per section | every PR and main |
| External links (GitHub, YouTube, LinkedIn, cert verification) | linkinator, scheduled weekly; opens a GitHub issue | weekly cron |
| Post-deploy smoke | Playwright against the live GitHub Pages URL | after deploy |

- **Rationale**: Each spec success criterion maps to an automated check.
- **Alternatives considered**: Cypress (fine, but Playwright handles multiple browsers,
  JS-disabled contexts and print media emulation natively).

## R10. CI/CD (amended 2026-12-12)

- **Decision**: GitHub Actions. `ci.yml` runs all gates on pull requests. `pages.yml` on push to
  `main`: rerun gates → build with the Pages URL → upload artifact → deploy to Pages → live
  smoke test. `link-check.yml` weekly. Branch protection on `main` requires CI.
- **Rationale**: Deploys are blocked by any failing gate (FR-028); no credentials to manage.

## R11. Analytics (FR-030)

- **Decision**: None in the first release. A cookieless service
  (for example Plausible or a self-hosted alternative) can be added later as a separate spec.
- **Rationale**: Keeps scope and cost down; no consent banner needed.

## R12. Social previews (FR-025)

- **Decision**: Per-page `<title>`, meta description, canonical URL and Open Graph/Twitter
  tags from a shared `SEO.astro` component. Image: the item's cover if set, otherwise one
  default site preview image.
- **Alternatives considered**: Auto-generated OG images per post (nice, adds dependencies;
  deferred).

## Open items (not blocking)

- Optional custom domain (owner action, any time).
- Owner's real CV content, photo, certifications and first posts.
