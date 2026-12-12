# Mockup brief — Round 1

Build a self-contained HTML mockup of the **home page = one-page CV** for a contract SDET / AI QA Engineer.
Every direction uses the SAME sample content below, so the user compares design, not words.

## Hard rules (all directions)

- One file, zero network requests: no web fonts, no CDNs, no external images. Use system font stacks only
  (e.g. `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; serif:
  `ui-serif, Georgia, "Times New Roman", serif`; mono: `ui-monospace, "SF Mono", Menlo, Consolas, monospace`).
  Portrait = an inline SVG/CSS placeholder (initials), never a stock image.
- All tokens as CSS custom properties in `:root`, with a dark theme via `prefers-color-scheme`
  AND a small manual light/dark toggle button (sets `data-theme` on `<html>`). Both modes must look intentional.
- Responsive: looks right at 375px and 1440px, no horizontal scroll.
- Header nav on every direction: Home (CV) · Blog · Portfolio · Courses · Library. Links can be `#`.
- Minimal and readable: body text 16–19px, line length ≤ 75ch, strong contrast (WCAG AA).
- Print: `@media print` hides nav/toggle/footer and prints a clean CV.
- Tiny fixed badge bottom-left: "Direction X — <Name> · sample content" linking to `index.html`.
- Max ~30 lines of JS total (toggle + anything direction-specific). Motion is subtle or none.

## Forbidden (the user's anti-goals)

- Invented metrics ("reduced bugs by 40%", "100% coverage"), counters, stat tiles.
- Skill bars, percentages, star ratings, logo walls of tools.
- Certificate galleries. Only the 2 certs below.
- Purple/blue AI gradients, glassmorphism, particle backgrounds, typing animations, neon, emoji bullets.
- Identical rounded cards stacked everywhere.

## Page structure (order)

1. Header: name/wordmark + nav + theme toggle.
2. Hero: name, role, 2–3 sentence summary, availability status, contact actions (Email, LinkedIn, Download CV/print).
3. "How I can help" — 3 short service lines (what a client hires me for).
4. Experience timeline (reverse chronological), each: role, org, period, engagement type, 3–4 outcome bullets, tech line.
5. Skills grouped by area (plain text lists).
6. Certifications (2) with "Verify" links.
7. Education.
8. Teasers: latest blog post, a featured project, a course, a book currently reading — one line each, low-key.
9. Footer: email, LinkedIn, GitHub, © year.

## Sample content (use verbatim)

- Name: **Sam Carter** (placeholder)
- Role: **SDET · AI QA Engineer**
- Summary: "I help product teams ship software they can trust. I design test strategies, build
  automation frameworks that developers actually run, and test AI features where the output is never the
  same twice. Available for contract work, remote."
- Availability: **Available for contracts from February 2027** · Remote · UTC+5
- How I can help:
  - **Test automation from zero** — API and UI frameworks in Python or TypeScript, wired into CI.
  - **Testing AI features** — evaluation sets, LLM-as-judge checks, regression suites for prompts and agents.
  - **QA strategy for a release** — risk-based test plans, exploratory sessions, clear go/no-go reporting.
- Experience:
  1. **Senior SDET** — Security software company (zero-trust platform) · 2022 – present · Full-time
     - Built and maintain the Python API test framework used by the whole team (pytest, parallel runs).
     - Designed risk-based test plans for licensing, RBAC and update flows.
     - Introduced AI-assisted test design and review workflows for the QA team.
     - Tech: Python, pytest, Playwright, GitLab CI, Proxmox, Jira/Xray
  2. **QA Automation Engineer** — Fintech startup · 2019 – 2022 · Contract
     - Replaced a manual regression checklist with an automated suite that ran on every merge request.
     - Set up contract tests between mobile app and backend.
     - Tech: TypeScript, Cypress, Postman/Newman, GitHub Actions
  3. **QA Engineer** — E-commerce agency · 2017 – 2019 · Full-time
     - Tested web shops for a dozen clients; wrote the agency's first test plan template.
     - Tech: Selenium, Java, TestRail
- Skills:
  - Test automation: Python, pytest, TypeScript, Playwright, Cypress, Selenium
  - API & contracts: REST, OpenAPI, Postman, Pact
  - AI quality: LLM evaluation, prompt regression testing, RAG testing
  - CI/CD & infra: GitLab CI, GitHub Actions, Docker, AWS, Proxmox
  - Practice: risk-based testing, exploratory testing, test design techniques
- Certifications:
  - ISTQB Certified Tester, Advanced Level Technical Test Analyst — ISTQB — 2024 — Verify
  - AWS Certified Cloud Practitioner — Amazon Web Services — 2025 — Verify
- Education: BSc Computer Science — Sample University — 2013 – 2017
- Teasers:
  - Blog: "Testing an LLM feature when there is no single right answer" — 8 min read
  - Project: "pytest-api-kit — a starter framework for API tests with parallel runs"
  - Course: "Practical API test automation with Python" — 12 lessons
  - Reading: "Lessons Learned in Software Testing" — Kaner, Bach, Pettichord
- Contacts: sam@example.com · linkedin.com/in/samcarter · github.com/samcarter
