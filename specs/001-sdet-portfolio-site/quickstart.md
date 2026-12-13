# Quickstart: Run and Validate the Site

## Prerequisites

- Node 24 LTS (Astro 7 needs ≥ 22.23.4; see `.nvmrc`)
- GitHub CLI (`gh`) for repo setup

## Local development

```bash
npm ci
npm run dev            # http://localhost:4321
```

## Validate (same gates as CI, see contracts/hosting-and-gates.md)

```bash
npm run check          # G1 astro check + build
npm run test:unit      # G2 content rules
npm run test:links     # G3 internal links on dist/
npx playwright install --with-deps chromium webkit
npm run test:e2e       # G4 + G5 smoke and accessibility
npm run test:lhci      # G6 Lighthouse budgets
npm run verify         # all of the above in order
```

Expected: every command exits 0.

## Scenario checks (map to spec user stories)

| Story | Check | Expected |
|---|---|---|
| US1 | Open `/` | name, role, availability, email and LinkedIn visible without scrolling |
| US1 | Print preview of `/` (Cmd+P) | clean CV, no nav/footer, ≤ 3 pages with sample content |
| US2 | Open `/blog/`, pick a topic | only that topic's posts listed; `/rss.xml` valid |
| US3 | Open a project page | Overview, Problem, How to use and links present |
| US4 | Open a lesson with video, press play | video plays on the page; with JS disabled a link is shown |
| US5 | Open `/library/` | finished books, newest first |
| US6 | Add `src/content/books/new.md` without `author`, run `npm run check` | build fails naming the file and `author` |
| US6 | Add a skill with `level: 90` | build fails (strict schema) |
| US6 | Add an experience outcome "cut bugs by 40%" without `evidence` | build fails with the content-rule message |

## First deploy (one-time, owner action)

1. Create a public GitHub repository named `<username>.github.io` and push the code to `main`.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. The `Deploy to GitHub Pages` workflow runs all gates, publishes to
   `https://<username>.github.io/`, then runs the live smoke test.
4. Optional later: Settings → Pages → Custom domain, then tick "Enforce HTTPS".
