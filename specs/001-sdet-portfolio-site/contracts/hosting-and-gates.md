# Contract: Hosting Responses and Quality Gates

## HTTP behaviour (CloudFront)

| Request | Expected |
|---|---|
| `http://<domain>/...` | 301 to `https://` |
| `https://www.<domain>/x` | 301 to `https://<domain>/x` |
| `/blog/post` (no trailing slash) | 301 to `/blog/post/` |
| `/blog/post/` | 200, served from `/blog/post/index.html` |
| unknown path | 404 with `/404.html` body |
| `/_astro/*` (hashed assets) | `Cache-Control: public, max-age=31536000, immutable` |
| HTML pages | `Cache-Control: public, max-age=0, must-revalidate` |

## Security headers (every response)

| Header | Value |
|---|---|
| Strict-Transport-Security | `max-age=63072000; includeSubDomains; preload` |
| Content-Security-Policy | `default-src 'self'; img-src 'self' data: https://i.ytimg.com; frame-src https://www.youtube-nocookie.com; script-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'; object-src 'none'` |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), interest-cohort=()` |
| X-Frame-Options | `DENY` |

If an inline script is needed (email assembly), it is moved to a bundled file so
`script-src 'self'` holds without `'unsafe-inline'`.

## Quality gates (must all pass before deploy)

| ID | Gate | Threshold | Spec link |
|---|---|---|---|
| G1 | `astro check` + `astro build` (schemas) | 0 errors | FR-027, US6 |
| G2 | Content rules unit tests | 0 violations | Principle I/III, SC-008, FR-007, FR-024 |
| G3 | Internal link check on built site | 0 broken | SC-005 |
| G4 | Playwright smoke (all routes, nav, 404, no-JS, print) | 100% pass, Chromium + WebKit | US1–US5 |
| G5 | axe-core on every route (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) | 0 violations | SC-003 |
| G6 | Lighthouse CI on `/` + one page per section | each category ≥ 0.95 | SC-002, SC-003 |
| G7 | CDK assertion tests | 100% pass | Principle hosting constraints |
| G8 | Post-deploy live smoke | 100% pass | SC-007 |
| G9 | Weekly external link check | issue opened on failure | SC-005 |

## Cost guard

AWS Budget at 5 USD/month with email alert at 80% (SC-007).
