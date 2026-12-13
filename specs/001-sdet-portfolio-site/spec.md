# Feature Specification: SDET / AI QA Engineer Personal Website

**Feature Branch**: `001-sdet-portfolio-site`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "A personal website that presents me to potential clients as a
contract SDET / full-stack QA / AI QA engineer. The website itself is my CV (one-page CV, scroll
down to see where I worked and what I did). Sections: about me + CV, blog (topics: full-stack QA,
SDET, AI QA), portfolio and other projects (links, what it is, how to use it), courses I teach
(mostly text, optional YouTube video embedded), and my library (reviews of books I have read and
finished). Contact: email and LinkedIn only. Minimal, simple, professional; no made-up metrics, no
irrelevant certificates. Hosted on AWS as a proper website." Amended 2026-12-12: host on GitHub Pages instead (owner does not want to run hosting).

> **Amendment 2026-12-12 (layout)**: the site is a single page. The home page holds the CV
> followed by Blog, Portfolio, Courses and Library sections that list their items; the menu jumps
> to those sections. Each item (post, project, course and its lessons, book review) opens its own
> page with a link back to its section. There are no separate section list pages.

## User Scenarios & Testing *(mandatory)*

The primary visitor is a **prospective client or hiring manager** evaluating the owner for a
contract QA/SDET engagement. Secondary visitors are **readers and learners** who arrive from
search or social media for a blog post, course or book review. The **owner** is the only
author.

### User Story 1 - Evaluate the owner as a contractor from the CV home page (Priority: P1)

A prospective client opens the site. The home page is the CV: at the top they immediately see
the owner's name, role (SDET / AI QA Engineer), a two-to-three-sentence summary of what the
owner does for clients, availability for contract work, and how to get in touch. Scrolling
down, they see a work-experience timeline (role, company or "confidential client", period,
what the owner did and delivered), core skills grouped by area, relevant certifications, and
education. They can contact the owner by email or LinkedIn without leaving the page.

**Why this priority**: This is the reason the site exists. On its own it is already a usable
online CV that can be sent to clients.

**Independent Test**: Publish only the home page with real CV content; a reviewer unfamiliar
with the owner can state the owner's role, main expertise, recent experience and how to
contact them after one visit.

**Acceptance Scenarios**:

1. **Given** a visitor lands on the home page, **When** the page finishes loading, **Then**
   the name, role, short summary, availability status and contact links are visible without
   scrolling on a typical laptop and phone screen.
2. **Given** a visitor scrolls down the home page, **When** they reach the experience section,
   **Then** they see positions in reverse chronological order, each with role, organisation,
   period and a short list of concrete responsibilities and outcomes.
3. **Given** an experience entry contains a claim of impact, **When** it is published, **Then**
   it is either qualitative and concrete or links to supporting evidence (no unsourced
   percentages).
4. **Given** a visitor clicks the email contact, **When** their device has a mail client,
   **Then** a new message addressed to the owner opens; the address is also copyable.
5. **Given** a visitor clicks LinkedIn, **Then** the owner's LinkedIn profile opens in a new tab.
6. **Given** a visitor wants a paper or PDF copy, **When** they use the browser's print
   function on the home page, **Then** the output is a clean, readable CV without navigation,
   decoration or cut-off sections.
7. **Given** the certifications section, **Then** only recognised certifications (for example
   ISTQB, AWS) appear, each with issuer, date and a verification link where available.

---

### User Story 2 - Read blog posts on QA, SDET and AI QA (Priority: P2)

A visitor scrolls to (or jumps via the menu to) the Blog section of the home page, sees posts
(newest first) with title, date, short description and topic, can open a topic page (Full-stack
QA, SDET, AI QA) to see only that topic, and reads a post on its own page with
clean formatting for text, code samples, images and diagrams.

**Why this priority**: Articles show expertise in action and bring search traffic. This is the
main way the owner proves skills instead of listing them.

**Independent Test**: Publish the blog with at least two posts in different topics; a visitor
can find a post by topic, read it comfortably, including code blocks, and share its link.

**Acceptance Scenarios**:

1. **Given** the Blog section of the home page, **Then** posts appear newest first, each with title, publish date,
   estimated reading time, topic(s) and summary.
2. **Given** a visitor opens a topic page (from a topic label), **Then** only posts in that topic are listed.
3. **Given** a post contains code, **Then** code is shown in a monospaced, syntax-highlighted
   block that can be copied.
4. **Given** a post is shared on LinkedIn or another social site, **Then** the link preview
   shows the post title, summary and a preview image.
5. **Given** a reader wants updates, **Then** a feed (RSS/Atom) of blog posts is available.
6. **Given** the owner marks a post as a draft, **Then** it does not appear on the live site.

---

### User Story 3 - Explore portfolio projects (Priority: P3)

In the Portfolio section of the home page a visitor sees the owner's projects (test frameworks, tools, AI-assisted
QA pipelines, open-source work). Each project has its own page explaining what it is, what
problem it solves, the owner's role, technologies used, how to use it (install and usage
steps), and links to the repository, documentation or live demo.

**Why this priority**: Concrete, inspectable work is the strongest evidence for a contractor.

**Independent Test**: Publish the portfolio with at least two projects; a visitor can
understand what each project does and follow its instructions or links without asking the
owner.

**Acceptance Scenarios**:

1. **Given** the Portfolio section, **Then** each project shows name, one-line description, main
   technologies and status (active, maintained, archived).
2. **Given** a project page, **Then** it contains sections: overview, problem solved, owner's
   role, how to use it, and links (repository, docs, demo) where they exist.
3. **Given** a project link points to an external resource, **When** that resource is
   unavailable, **Then** the CI link check reports it before or after deploy.
4. **Given** the website's own test suite and CI pipeline, **Then** the website itself is
   listed as a portfolio project.

---

### User Story 4 - Take a course taught by the owner (Priority: P4)

In the Courses section of the home page a learner sees the courses (title, level, short description, number of
lessons), opens a course, and reads its lessons in order. Lessons are mainly text with code
samples; some include a video that plays on the page from YouTube.

**Why this priority**: Teaching shows depth and builds reputation, but it is not required to
win the first client.

**Independent Test**: Publish one course with at least three lessons, one with an embedded
video; a learner can go from the course page through every lesson in order and play the video
on the page.

**Acceptance Scenarios**:

1. **Given** the Courses section, **Then** each course shows title, level, summary, lesson count
   and estimated total time.
2. **Given** a course page, **Then** it shows the course outline (ordered lessons) and what the
   learner will be able to do after completing it.
3. **Given** a lesson page, **Then** it has previous and next lesson navigation and a link
   back to the course outline.
4. **Given** a lesson includes a video, **When** the learner presses play, **Then** the YouTube
   video plays inside the page; the video does not load until the learner interacts with it
   or scrolls to it.
5. **Given** YouTube is blocked or unavailable, **Then** the lesson text is still fully readable
   and a plain link to the video is shown.

---

### User Story 5 - Browse the owner's library of book reviews (Priority: P5)

In the Library section of the home page a visitor sees the books the owner has read and finished, each with title,
author, finish date, cover image and a short review. Clicking a book opens the full review.

**Why this priority**: A personal touch that shows how the owner learns; lowest business
impact.

**Independent Test**: Publish the library with at least three books; a visitor can browse them
and read each review.

**Acceptance Scenarios**:

1. **Given** the Library section, **Then** books appear most recently finished first, each with
   cover, title, author, finish date and a one-to-two-sentence takeaway.
2. **Given** a book entry, **When** the visitor opens it, **Then** the full review is shown.
3. **Given** a book has no cover image, **Then** a neutral placeholder with title and author is
   shown instead.

---

### User Story 6 - Owner publishes and updates content (Priority: P2)

The owner adds or edits a CV entry, blog post, project, course lesson or book review by
creating or editing one content file, then publishes. The change appears on the live site
without the owner touching layout or design code.

**Why this priority**: If publishing is slow or fiddly, the site goes stale. This drives every
content section.

**Independent Test**: The owner adds a new book review file and publishes; within the
publishing time target the review is live, and nothing else in the repository changed.

**Acceptance Scenarios**:

1. **Given** the owner adds a new content file with all required fields, **When** they
   publish, **Then** the new item is live and listed in its section.
2. **Given** a content file is missing a required field (for example a blog post without a
   date), **When** the owner tries to publish, **Then** publishing is blocked with a message
   naming the file and the missing field.
3. **Given** any change contains a broken internal link, an accessibility violation or fails
   the quality checks, **Then** publishing is blocked and the live site stays unchanged.

---

### Edge Cases

- A section has no content yet (for example no courses): the section and its menu item are
  hidden.
- A visitor requests a page that does not exist: a simple "page not found" page with links to
  the main sections.
- A blog post or lesson is very long: in-page headings and a table of contents keep it
  navigable.
- A visitor on a slow mobile connection: core text content is readable before images and
  videos load.
- A visitor with JavaScript disabled: all pages and navigation still work; only embedded videos
  fall back to plain links.
- A visitor using light or dark system preference: the site follows it and remains legible.
- A past employer or client must stay confidential: the experience entry shows a generic
  description (for example "Cybersecurity software vendor") instead of the name.
- An external link (YouTube, GitHub, LinkedIn, certificate verification) goes dead later:
  scheduled link checking reports it to the owner.

## Requirements *(mandatory)*

### Functional Requirements

**Site structure and navigation**

- **FR-001**: The site MUST be a single home page with sections in this order: CV (introduction,
  services, experience, skills, certifications, education), Blog, Portfolio, Courses, Library.
  The menu MUST link to these sections on the page. Each item MUST open on its own page with a
  link back to its section. Sections with no published content MUST be hidden with their menu item.
- **FR-002**: Every page MUST show the same header navigation and a footer with email and
  LinkedIn links.
- **FR-003**: The site MUST provide a "page not found" page linking to the main sections.
- **FR-004**: The site MUST follow the visitor's light/dark preference.

**Home / CV**

- **FR-005**: The home page MUST present, in order: introduction (name, role, summary,
  availability, contact), experience timeline, skills grouped by area, certifications,
  education, followed by the content sections (FR-001).
- **FR-006**: Each experience entry MUST include role, organisation (or a confidential generic
  description), location or "remote", start and end period, and a list of responsibilities
  and outcomes.
- **FR-007**: The site MUST reject (at publish time) or not support skill-level percentages,
  progress bars or ratings for skills.
- **FR-008**: Certifications MUST include name, issuer, date obtained, and a verification link
  if the issuer provides one.
- **FR-009**: The home page MUST print as a clean CV (navigation, footer, content sections and
  decorative elements hidden; no content cut across pages where avoidable).
- **FR-010**: The availability status (for example "Available for contracts from <month>" or
  "Not currently available") MUST be editable as content.

**Contact**

- **FR-011**: Contact MUST be by email and LinkedIn only; there is no contact form.
- **FR-012**: The email address MUST be protected from simple automated harvesting while
  remaining one click (or one copy) away for humans.

**Blog**

- **FR-013**: Posts MUST have title, publish date, summary, topic(s) and body; optional
  updated date, cover image and draft flag.
- **FR-014**: The blog MUST support browsing by topic (one page per topic); initial topics are Full-stack QA,
  SDET and AI QA, and the topic list MUST be extendable as content.
- **FR-015**: Posts MUST support headings, lists, links, images, tables, quotes and
  syntax-highlighted code blocks with a copy action.
- **FR-016**: The site MUST publish an RSS/Atom feed of blog posts.
- **FR-017**: Draft posts MUST NOT be published.

**Portfolio**

- **FR-018**: Each project MUST have name, one-line description, technologies, status, and a
  detail page with overview, problem solved, owner's role, usage instructions and links.

**Courses**

- **FR-019**: A course MUST have title, level, summary, learning outcomes and an ordered list
  of lessons; each lesson has title, body and optional video.
- **FR-020**: Lesson videos MUST be YouTube videos embedded on the page, loaded only when
  needed, with a plain link fallback.
- **FR-021**: Lessons MUST have previous/next navigation and a link back to the course outline.
- **FR-022**: All courses are free and public; there are no accounts, enrolment, progress
  tracking or payments.

**Library**

- **FR-023**: Each book MUST have title, author, finish date, short takeaway and full review;
  optional cover image and link to the book.
- **FR-024**: Only finished books are listed; there are no "currently reading" or wishlist
  states and no star ratings.

**Discoverability and sharing**

- **FR-025**: Every page MUST have a unique title, description and social-share preview
  (title, description, image).
- **FR-026**: The site MUST publish a sitemap and be indexable by search engines.

**Publishing and quality**

- **FR-027**: All content MUST be authored as files in the project repository; adding content
  MUST NOT require changing layout code.
- **FR-028**: Publishing MUST be blocked when content validation, link checks, accessibility
  checks, page smoke tests or performance budgets fail.
- **FR-029**: The site MUST be served over HTTPS by GitHub Pages from the domain root
  (`<username>.github.io`, or a custom domain later), with a Content-Security-Policy per the
  constitution.
- **FR-030**: Visitor analytics, if enabled, MUST be cookieless and require no consent banner.

### Key Entities

- **Profile**: name, role/headline, summary, availability status, location/time zone, email,
  LinkedIn URL, photo (optional).
- **Experience**: role, organisation or confidential description, location/remote, start,
  end (or "present"), responsibilities and outcomes, technologies, optional evidence links.
- **Skill group**: area name (for example API testing, UI automation, CI/CD, AI-assisted QA)
  and list of skills; no proficiency scores.
- **Certification**: name, issuer, date, verification URL.
- **Education**: institution, qualification, period.
- **Blog post**: title, date, updated date, summary, topics, cover, draft flag, body.
- **Topic**: name, description.
- **Project**: name, tagline, technologies, status, role, links (repo, docs, demo), body.
- **Course**: title, level, summary, learning outcomes, ordered lessons.
- **Lesson**: belongs to one course, order, title, body, optional YouTube video.
- **Book**: title, author, finish date, takeaway, review body, cover, external link.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a 10-second look at the home page, at least 4 of 5 test viewers can correctly
  name the owner's role, main area of expertise and how to contact them.
- **SC-002**: The home page shows its main content in under 1.5 seconds on a typical 4G mobile
  connection, and every page in under 2.5 seconds.
- **SC-003**: The site has zero automated accessibility violations at WCAG 2.2 AA level and
  scores at least 95 on performance, accessibility, best-practice and SEO audits for every
  section.
- **SC-004**: The owner can publish a new blog post, project, lesson or book review in under 10
  minutes from a finished draft, touching only one content file plus any images.
- **SC-005**: Zero broken internal links on the live site at any time; external dead links are
  reported to the owner within one week.
- **SC-006**: The printed home page fits a complete CV in at most 3 pages with no cut-off
  entries.
- **SC-007**: The site costs nothing to host and needs no server maintenance by the owner
  (excluding an optional custom domain).
- **SC-008**: The site contains zero unsourced numeric claims and zero non-recognised
  certificates, checked at every content review.

## Assumptions

- The owner writes all content (CV text, posts, projects, lessons, reviews); this feature
  delivers the site and a small set of sample content to prove each section.
- Contact is email and LinkedIn only; no contact form, newsletter, comments or visitor
  accounts.
- The site itself serves as the CV; a separate PDF download is not provided, and the print
  view of the home page covers that need.
- Courses are free, public, text-first, with optional embedded YouTube videos. No enrolment,
  quizzes, certificates or payment.
- The library lists finished books only, with a short takeaway and full review; no ratings.
- Blog topics start as Full-stack QA, SDET and AI QA.
- Site language is English only.
- Hosting is GitHub Pages; a custom domain is optional and can be added later.
- Past employers and clients may be described generically when confidentiality requires it.
