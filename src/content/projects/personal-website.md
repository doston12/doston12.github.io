---
name: This website
tagline: A personal site built and tested like a product, with quality gates that block every bad deploy.
technologies: [Astro, TypeScript, Playwright, axe-core, Lighthouse CI, GitHub Actions, GitHub Pages]
status: active
role: Author
links:
  repo: https://github.com/samcarter/personal-website
order: 1
featured: true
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
