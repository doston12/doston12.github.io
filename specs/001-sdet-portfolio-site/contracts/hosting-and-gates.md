# Contract: Hosting Behaviour and Quality Gates

Hosting: GitHub Pages (amended 2026-12-12, constitution v2.0.0).

## HTTP behaviour (GitHub Pages)

| Request | Expected |
|---|---|
| `http://<site>/...` | redirect to `https://` (Pages "Enforce HTTPS" on) |
| `/blog/post` (no trailing slash) | redirect to `/blog/post/` |
| `/blog/post/` | 200, served from `/blog/post/index.html` |
| unknown path | 404 status with the `/404.html` body |

Caching and response headers are GitHub's defaults and are not part of this contract.

## Security (in-page)

Every page has:

| Tag | Value |
|---|---|
| `<meta http-equiv="Content-Security-Policy">` | `default-src 'self'; img-src 'self' data: https://i.ytimg.com; frame-src https://www.youtube-nocookie.com; script-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'self'; form-action 'none'; object-src 'none'` (source: `src/lib/security.ts`) |
| `<meta name="referrer">` | `strict-origin-when-cross-origin` |

No inline scripts (the build is configured never to inline them) and no third-party scripts.

## Quality gates (must all pass before deploy)

| ID | Gate | Threshold | Spec link |
|---|---|---|---|
| G1 | `astro check` + `astro build` (schemas) | 0 errors | FR-027, US6 |
| G2 | Content rules + CSP unit tests | 0 violations | Principle I/III, SC-008, FR-007, FR-024 |
| G3 | Internal link check on built site | 0 broken | SC-005 |
| G4 | Playwright smoke (all routes, nav, 404, no-JS, print) | 100% pass, Chromium + WebKit + mobile | US1–US5 |
| G5 | axe-core on every route (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), light and dark | 0 violations | SC-003 |
| G6 | Lighthouse CI on `/` + one page per section | each category ≥ 0.95 | SC-002, SC-003 |
| G8 | Post-deploy live smoke on the Pages URL | 100% pass | FR-029 |
| G9 | Weekly external link check | issue opened on failure | SC-005 |

(G7, the AWS infrastructure tests, was removed with the AWS hosting.)
