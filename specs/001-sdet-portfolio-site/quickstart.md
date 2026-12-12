# Quickstart: Run and Validate the Site

## Prerequisites

- Node 24 LTS (Astro 7 needs ≥ 22.23.4; see `.nvmrc`)
- AWS CLI v2 and an AWS account (deploy only)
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
npm --prefix infra test   # G7 CDK assertions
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

## First deploy (one-time, owner-approved)

```bash
cd infra
npm ci
npx cdk bootstrap                         # once per account/region
npx cdk deploy GithubOidcStack            # creates deploy role for the GitHub repo
npx cdk deploy SiteStack                  # without domain: serves on *.cloudfront.net
# later, after registering a domain in Route 53:
npx cdk deploy SiteStack -c domainName=<your-domain>
```

Then set repository variables `AWS_ROLE_ARN`, `AWS_REGION`, `SITE_BUCKET`,
`CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL` (from stack outputs). Pushes to `main` deploy
automatically after all gates pass.
