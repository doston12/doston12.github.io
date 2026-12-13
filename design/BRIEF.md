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

---

# Round 2 — hybrids (user feedback on Round 1)

User liked: **D's fixed left panel** (only the panel; the rest of D is "not interesting"), **E's coding style**
(monospace, `▸ section (n)` headers, status lines, line-number gutter), **A's calm typesetting**, and **F's navigation and
smooth transitions** (but F overall "feels like a marketing role"). Not picked: B, C.

Every Round 2 direction MUST have:
- D-style fixed left identity panel on desktop (initials portrait, name, role, availability, short summary, contact,
  then nav: Home (CV) · Blog · Portfolio · Courses · Library). On mobile it becomes a compact top header with a
  menu button; the full identity block becomes the hero.
- Inside the panel, an "On this page" sub-list of CV sections with scroll-spy (IntersectionObserver), plus
  `scroll-behavior: smooth` (disabled under `prefers-reduced-motion`).
- Subtle motion à la F: 150–200ms hover/focus transitions on links and buttons, sections fade/slide up 8px once on
  first view (skip under reduced motion, and content must be visible with JS off). Nothing bouncy.
- No marketing tone: no outcome slogan headline, no "Book a call" hard sell. Contact is plain: Email, LinkedIn, Download CV.
- JS budget raised to ~50 lines. Verify by CLICKING the theme toggle (not only the system setting) and by rendering
  `page.pdf()` / print emulation once to confirm the print CV is clean (panel content becomes the CV header).

---

# Round 3 — richer, based on two reference sites (user feedback on Round 2)

User verdict on Round 2 (G–J): **"too simple, looks like a plain html."** The user wants more visual richness and
craft. New positive references (screenshots in /private/tmp/claude-502/s/152095461233/scratchpad/ref/):

- **eduardmilitarug.github.io** (`eduard-fold.png`, `eduard-full.png`). TAKE: bold condensed uppercase display type
  for name and section titles; near-black background with ONE hot accent (orange #ff4d00-ish); thin terminal status
  strip at the very top (`▶ SC-TERMINAL · V1.0 · 19:26 CET ......... ● OPEN TO WORK`); numbered nav (`01 PROJECTS`);
  two-tone section titles ("FEATURED" white / "PROJECTS." grey); framed photo with corner brackets; the hero
  **test-spec panel**: a card listing the real tests that guard the site (`tests/portfolio.spec.ts`, rows with green
  PASS badges, "7/7 PASSED · 0 flaky · 0 skipped", a REPLAY button that re-animates the rows passing one by one);
  project cards with a screenshot on top; bordered square buttons with small mono uppercase labels.
  LEAVE OUT: hobbies grid, visitor log, accent colour picker, language switch, stat tiles, overall busyness.
- **cmelski.github.io/online-portfolio** (`cmelski-fold.png`, `cmelski-full.png`). TAKE: fixed left sidebar
  (round photo, name, role, nav list, social icons) — matches the user's love of D's panel; deep navy palette with
  teal accents; a hero card with an atmospheric background; case-study cards structured
  **Problem → Solution → Outcome** with small coloured uppercase labels. LEAVE OUT: stock photo, giant text walls,
  tag clouds.

Round 3 rules (override Round 1 where they conflict):
- Richer is the goal: depth (subtle gradients, a faint grid/noise texture via CSS or inline SVG), layered cards with
  1px borders, confident display type, purposeful motion (reveal on scroll, the spec panel's pass animation, hover
  states). Still readable and calm in the text; "rich" ≠ busy.
- Fonts: still zero network. For the condensed display face use the stack
  `"Barlow Condensed", "DIN Condensed", "Avenir Next Condensed", "Arial Narrow", Impact, sans-serif` (the real build
  will self-host Barlow Condensed). Body: system sans. Mono: system mono.
- The test-spec panel content (use verbatim, these are tests the real site will have): renders every page without
  JavaScript errors · no horizontal scroll at 360px · every internal link answers 200 · images have alt text ·
  passes axe accessibility checks · respects prefers-reduced-motion · print view is a clean CV.
  Footer line: "The real Playwright tests that guard this site, replayed."
- Add a **Featured projects** section after "How I can help": 2 cards with a faux screenshot made in CSS/SVG
  (e.g. a mini test report UI, a mini terminal) and a Problem → Solution → Outcome body, using these:
  1. **pytest-api-kit** — Problem: every new API project started its test setup from scratch. Solution: a starter
     framework with typed clients, parallel runs and CI templates. Outcome: new API test suites start from a working
     baseline in an afternoon instead of a week. Links: GitHub · Docs.
  2. **llm-eval-harness** — Problem: prompt changes kept breaking answers nobody re-checked. Solution: a regression
     harness with fixed evaluation sets and LLM-as-judge scoring wired into CI. Outcome: prompt changes are reviewed
     with a diff of scored answers, like code. Links: GitHub · Write-up.
- No invented metrics. A real-photo placeholder: use a framed initials block or an abstract SVG silhouette.
- Keep: light/dark toggle (dark is primary now, light must still look designed), print CV, mobile, badge bottom-right.
