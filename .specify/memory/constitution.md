<!--
Sync Impact Report
- Version change: (template) → 1.0.0
- Modified principles: all template placeholders replaced (initial ratification)
- Added principles: I. Honest, Verifiable Content; II. Minimalism & Readability;
  III. Credentials That Matter; IV. Content as Code; V. The Site Is the Proof (Quality Gates);
  VI. Performance & Accessibility; VII. Confidentiality & Privacy
- Added sections: Hosting & Technical Constraints; Development Workflow & Quality Gates
- Removed sections: none
- Follow-up TODOs: none
-->

# Personal Website (SDET / AI QA Engineer) Constitution

## Core Principles

### I. Honest, Verifiable Content (NON-NEGOTIABLE)

- The site MUST NOT publish metrics or claims that cannot be backed up (for example
  "reduced bugs by 40%" or "100% requirement coverage" with no source).
- Every claim of impact MUST be either qualitative and concrete ("built the API test
  framework used by the team's CI") or linked to evidence (repo, article, talk, demo).
- Skills are shown through work (projects, articles, courses), not through long
  keyword lists or skill-percentage bars.

Rationale: clients hire a contractor they trust. Numbers with no source damage credibility.

### II. Minimalism & Readability

- A first-time visitor MUST be able to tell who the owner is, what they do, and how to
  hire them within 10 seconds of landing on the home page.
- Design is simple and professional: one typeface family (max two), restrained colour
  palette, generous whitespace, no decorative animations, no gimmicks.
- Every page has a single clear purpose; navigation stays shallow (top-level menu only,
  max ~7 items).
- Light and dark modes are allowed; neither may reduce legibility.

Rationale: minimalism wins. A clean site reads as a careful engineer.

### III. Credentials That Matter

- Only industry-recognised certifications are shown (for example ISTQB, AWS and
  comparable vendor or professional certifications).
- Short online-course completion certificates are NOT shown as credentials.
- Each credential MUST include issuer and date, and a verification link where the
  issuer provides one.

Rationale: a short list of meaningful certifications beats a wall of badges.

### IV. Content as Code

- All content (CV entries, blog posts, projects, courses, book reviews) lives in the
  repository as Markdown/MDX or structured data files (YAML/JSON) with typed schemas.
- Adding a new blog post, project, course or book MUST NOT require touching layout or
  component code; it is a new content file plus a deploy.
- Content schemas are validated at build time; a missing required field fails the build.

Rationale: the owner must be able to publish often with minimal friction.

### V. The Site Is the Proof (Quality Gates)

- The site is a live sample of the owner's SDET work, so it is tested like a product.
- CI MUST run, on every change: build with schema validation, broken-link check,
  automated accessibility checks, end-to-end smoke tests of every top-level page, and
  performance budgets (Lighthouse or equivalent).
- A failing gate blocks deployment. No "skip tests" deploys to production.
- The test suite and CI configuration are public in the repo and may be shown as a
  portfolio item.

Rationale: an SDET's own website with broken links or no tests undermines the pitch.

### VI. Performance & Accessibility

- Target WCAG 2.2 AA. Semantic HTML, keyboard navigable, sufficient contrast, alt text
  on all meaningful images.
- Lighthouse scores for Performance, Accessibility, Best Practices and SEO MUST each be
  ≥ 95 on the home page and on one representative page per section.
- Pages MUST be usable with JavaScript disabled, except for explicitly interactive
  features.
- Images are optimised and responsive; no layout shift from late-loading assets.

Rationale: speed and accessibility are visible signs of quality to clients and to
search engines.

### VII. Confidentiality & Privacy

- No employer- or client-proprietary information (internal product names, source code,
  internal URLs, hostnames, customer data, unreleased features) may appear on the site.
  Past work is described at a level the employer or client would approve publicly.
- Personal contact details are limited to what the owner explicitly chooses to publish.
  A contact form or obfuscated email is preferred over a plain-text address.
- Analytics, if used, MUST be privacy-respecting (cookieless) and MUST NOT require a
  cookie banner.

Rationale: protecting past clients' confidentiality is itself a selling point for a
contractor.

## Hosting & Technical Constraints

- Hosting is on AWS. Infrastructure MUST be defined as code (for example AWS CDK,
  Terraform or SAM). No click-ops resources in production.
- Static-first architecture: pages are pre-rendered and served from a CDN over HTTPS.
  Server-side components (for example a contact-form handler) are added only when a
  feature truly needs them, and each one MUST be justified in the feature's plan.
- Running cost MUST stay low (target: a few USD per month at personal-site traffic).
  Prefer pay-per-use or serverless services over always-on servers.
- Security baseline: HTTPS only, HSTS, strict Content-Security-Policy and other
  standard security headers, least-privilege IAM for deployment, no secrets in the
  repository (CI uses OIDC or a secret store).
- A custom domain with DNS and TLS managed in AWS.

## Development Workflow & Quality Gates

- Work follows the Spec Kit flow: specify → clarify → plan → tasks → implement, one
  feature branch per spec.
- Every merge to the main branch triggers CI with the gates in Principle V; a passing
  main branch auto-deploys to production.
- Pull requests that add or change content are checked against Principles I, III and VII.
- Dependencies are kept minimal and updated regularly; each new runtime dependency
  needs a stated reason.

## Governance

- This constitution overrides ad-hoc preferences. Specs, plans and tasks MUST comply;
  `/speckit-analyze` and plan reviews check against it.
- Amendments: edit this file with a short rationale, bump the version, and note the
  change in the Sync Impact Report.
- Versioning: MAJOR for removing or redefining a principle, MINOR for adding a
  principle or section or materially expanding one, PATCH for wording fixes.
- Any exception to a principle MUST be recorded in the relevant plan's Complexity
  Tracking section with justification.

**Version**: 1.0.0 | **Ratified**: 2026-12-12 | **Last Amended**: 2026-12-12
