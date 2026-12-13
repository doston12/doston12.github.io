---
name: This website
tagline: A personal site built and tested like a product, with quality gates that block every bad deploy.
technologies: [Astro, TypeScript, Playwright, axe-core, Lighthouse CI, GitHub Actions, GitHub Pages]
status: active
role: Author
links:
  repo: https://github.com/doston12/doston12.github.io
order: 4
featured: true
covers: "Quality gates on every change: type checks, unit and end-to-end tests, accessibility and Lighthouse."
preview:
  kind: checks
  bar: "npm run verify"
  badge: "● CI"
  rows:
    - { name: "G1 astro check + build", status: PASS }
    - { name: "G2 unit tests (content rules)", status: PASS }
    - { name: "G3 internal links", status: PASS }
    - { name: "G4/G5 Playwright e2e + axe", status: PASS }
    - { name: "G6 Lighthouse ≥ 95", status: PASS }
---

## Overview

The site you are reading. Content is Markdown and YAML in a Git repository; every change passes
automated checks before it is published.

## Problem

An SDET's own website should show the same discipline they bring to clients: no broken links, no
accessibility failures, no slow pages, and no unverifiable claims.

## How to use

1. Clone the repository and run `npm ci`.
2. `npm run dev` to work locally, `npm run verify` to run every quality gate.
3. Add content as one file in `src/content/` and open a pull request.
