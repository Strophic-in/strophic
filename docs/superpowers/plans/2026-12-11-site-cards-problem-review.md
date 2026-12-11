# Site Cards + Problem Review Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every public page a shadcn-style card system and better depth/rhythm, and add the named "Problem Review" offer (homepage section + `/problem-review` page).

**Architecture:** All work in `apps/website` (static Astro, Tailwind v4 tokens). A new `src/components/ui/` folder holds zero-JS card primitives; existing ad-hoc boxes are rewritten on top of them. Problem Review adds two components, one page, one nav entry. No API/admin/DB/dependency changes.

**Tech Stack:** Astro, Tailwind v4 (`ink-*`, `brand-*` tokens; light theme reverses the ink ramp under `html.light`), `@strophic/seo` (`serviceSchema`, `faqSchema`, `breadcrumbSchema`).

**Spec:** `docs/superpowers/specs/2026-12-11-site-cards-problem-review-design.md`

## Global Constraints

- Token colours only (`ink-*`, `brand-*`, `amber`, `emerald` as already used); no hex. Must read correctly in light, dark, system.
- Zero new JS except the marquee pause toggle (tiny inline script). No React islands, no new dependencies.
- Respect `prefers-reduced-motion`; content visible without JS (`data-reveal` pattern unchanged).
- Honesty: no fabricated clients, stats, testimonials, logos, **prices or turnaround**. Examples labelled "Illustrative example".
- Keep CMS wiring in `pages/index.astro` (`getHomepageSections`, `show`, `sec`, `configString`) and the `src/data/*` fallbacks.
- Keep the `contact-prefill` sessionStorage handoff. Every `ProblemBox` gets a distinct explicit `id`.
- LF line endings in every file; check `git diff --stat` shows no whole-file churn.
- Whole-card links: one `<a>` per card (no nested anchors); visible `:focus-visible` ring; AA contrast in both themes.
- Gate for every task: from repo root `npm run typecheck && npm run lint && npm run build` passes. No unit-test framework exists for the website, so "tests" are the build plus the greps/assertions stated per task.

## Review Focus

- Light theme: ghost text (`text-ink-500` on `bg-ink-900/40`) and badge contrast on cards - must meet AA.
- Empty CMS lists (no projects/products/testimonials): sections still render `ComingSoon`, no empty card shells.
- Long/unbroken titles and summaries must not overflow cards at 375px.
- No-JS and reduced-motion: marquee shows static chips, pause button hidden or harmless; `data-reveal` content visible.
- Project cards keep two links (cover -> case study, title -> external `url`) without nesting anchors.

---

### Task 1: Card primitives (Sonnet - design judgment)

**Files:**
- Create: `apps/website/src/components/ui/Card.astro`, `CardHeader.astro`, `CardTitle.astro`, `CardDescription.astro`, `CardContent.astro`, `CardFooter.astro`
- Modify: `apps/website/src/styles/global.css` (add `.card-*` utility layer if needed for depth)

**Interfaces:**
- Produces: `Card` props `{ variant?: "default" | "feature" | "comparison" | "link"; href?: string; class?: string; as?: "div" | "article" | "figure" }` + default slot. With `variant="link"` or `href` it renders a single `<a>` with hover lift (translate-y + border/shadow shift, disabled under reduced motion). `feature` = larger padding + subtle brand gradient wash; `comparison` = flat, divided sections, used in Problem Review. Sub-parts take `{ class?: string }` + slot; `CardTitle` takes `{ as?: "h2"|"h3"|"h4" }` (default `h3`).
- Depth recipe (all variants): `rounded-2xl border border-ink-800 bg-ink-900/40`, inner top hairline highlight, soft shadow `shadow-[0_1px_0_0_...]` expressed via tokens/`color-mix`.

- [ ] **Step 1:** Create the six components with the props above; `Card` forwards extra attributes (`...rest`) so `data-reveal` can be passed.
- [ ] **Step 2:** Add a temporary page `src/pages/_cards.astro` rendering every variant; run `npm run build -w apps/website`; expected: builds. Check in the browser (light + dark, 375px) then **delete the page** before commit.
- [ ] **Step 3:** Verify `grep -rn "#[0-9a-fA-F]\{3,6\}" apps/website/src/components/ui` returns nothing.
- [ ] **Step 4:** Commit `feat(website): shadcn-style card primitives`.

### Task 2: Migrate existing card components (Haiku - mechanical)

**Files:** Modify `ServiceCard.astro`, `ProductCard.astro`, `ProjectCard.astro`, `TestimonialCard.astro` in `apps/website/src/components/`.

**Interfaces:** Consumes Task 1 `Card*`. Props of the four components must not change (callers unchanged).

- [ ] **Step 1:** Rewrite each on `Card`: ServiceCard = `variant="link"` with `href`; ProductCard = `default` (footer holds pricing + Details link); TestimonialCard = `as="figure"`; ProjectCard = `default` `as="article"` keeping the cover link and title link as separate anchors (no outer link).
- [ ] **Step 2:** Keep `data-reveal`, `image`/`logoImage` handling, status `Badge`, accent gradient (inline style from data is allowed - it is data, not a hard-coded hex).
- [ ] **Step 3:** `npm run typecheck && npm run lint && npm run build` from root; expected pass. Commit `refactor(website): cards use ui/Card`.

### Task 3: Shared chrome, rhythm and marquee pause (Sonnet)

**Files:** Modify `PageHeader.astro`, `SectionHeading.astro`, `Section.astro`, `CTASection.astro`, `Newsletter.astro` (wrapper only), `Footer.astro`, `TechMarquee.astro`, `Hero.astro` (copy), `config/site.ts`, `styles/global.css`.

**Interfaces:**
- Produces: `primaryNav` gains `{ label: "Problem Review", href: "/problem-review" }` (place after Services); `footerNav` "Work" gains the same link. `Section` accepts `tone?: "default" | "muted"` (muted = `bg-ink-900/30` band) and standardises vertical rhythm (`py-16 sm:py-24`). `TechMarquee` gains a visible pause/play `<button type="button" aria-pressed>` (toggles a `data-paused` attribute -> `animation-play-state: paused`), hidden under `motion-reduce`.

- [ ] **Step 1:** PageHeader/SectionHeading: stronger type scale and a hairline under eyebrow; CTASection and newsletter wrapper use `Card variant="feature"`.
- [ ] **Step 2:** Marquee pause control as above (WCAG 2.2.2); add an `aria-label` of "Pause scrolling technologies"/"Play ..." that updates on toggle.
- [ ] **Step 3:** Hero/CTA copy adopts the story line "Give us a problem. We study the market, compare the options, and recommend the best solution." without removing the `ProblemBox`; hero secondary link -> `/problem-review`.
- [ ] **Step 4:** Gate commands pass. Commit `feat(website): chrome polish, nav link, marquee pause`.

### Task 4: Problem Review components and page (Sonnet)

**Files:**
- Create: `apps/website/src/components/ProblemReviewCompare.astro`, `apps/website/src/components/ProblemReviewSection.astro`, `apps/website/src/pages/problem-review.astro`
- Modify: `apps/website/src/config/site.ts` only if Task 3 did not add nav.

**Interfaces:**
- `ProblemReviewCompare` (no props): an illustrative three-step card - "The problem" brief -> options table (Build / Buy / Integrate with 2 pros/cons each, no numbers) -> "Our recommendation" with reasoning. Fixed example: *"Support emails take too long to triage."* Carries a visible "Illustrative example - not a real client" `Badge`.
- `ProblemReviewSection` props `{ id?: string }`; renders heading ("Before we build, we do the homework"), 3 value points, `ProblemReviewCompare`, and a link to `/problem-review`. Used by Task 5.
- `/problem-review` page, in order: `PageHeader` ("Problem Review", story line); "What you get" (3 feature cards: market scan, options compared, recommendation); "How it works" (4 steps: tell us the problem -> we research -> written review -> you decide, build with us or not); "Who it's for"; `ProblemReviewCompare`; FAQ via `FaqList` (≥4 Qs: what is it, do I have to hire you after, what do you need from me, what does it cost - answer: "Scope and timing are confirmed when you contact us" - no numbers); `CTASection` with a distinct `ProblemBox` id (`problem-review-cta`) if CTASection takes an id prop, else add it.
- JSON-LD: `serviceSchema({ name: "Problem Review", description, url: `${site.url}/problem-review`, providerName: site.name, providerUrl: site.url })`, `faqSchema(faqs)`, `breadcrumbSchema`.

- [ ] **Step 1:** Build components + page; `npm run build` passes and `dist/problem-review/index.html` exists, contains `"@type":"FAQPage"` and `"@type":"Service"` (verify with grep).
- [ ] **Step 2:** `dist/sitemap-*.xml` lists `/problem-review`.
- [ ] **Step 3:** Commit `feat(website): Problem Review offer page and components`.

### Task 5: Homepage restructure (Sonnet)

**Files:** Modify `apps/website/src/pages/index.astro`; Delete `apps/website/src/components/Stats.astro`.

**Interfaces:** Consumes `ProblemReviewSection`, `Card*`, updated cards. CMS keys unchanged (`hero, services, process, why-us, industries, featured-work, featured-products, testimonials, newsletter, cta`); the Problem Review section is not CMS-keyed (always shown).

- [ ] **Step 1:** Insert `ProblemReviewSection` directly after the hero/marquee.
- [ ] **Step 2:** Services as a bento grid (first service spans 2 cols on `lg`, using `Card variant="feature"` for that tile); process steps as cards in a connected row; "Why us" as a 2-column editorial list with large type (not an icon-card grid); industries as chips inside one `Card`.
- [ ] **Step 3:** Keep every `show(...)`/`sec(...)`/`configString(...)` call; empty-list `ComingSoon` branches unchanged.
- [ ] **Step 4:** `grep -rn "Stats.astro\|from \"../components/Stats" apps/website/src` returns nothing; gate commands pass. Commit `feat(website): homepage bento + Problem Review section`.

### Task 6a: Inner pages A - services, work, products (Haiku)

**Files:** Modify `pages/services/index.astro`, `pages/services/[slug].astro`, `pages/work/index.astro`, `pages/work/[slug].astro`, `pages/products/index.astro`, `pages/products/[slug].astro`.

- [ ] **Step 1:** Replace bordered `div`s (benefits, workflow steps, stack chips, FAQ wrapper, sidebars) with `Card`/`CardHeader`/`CardContent`; keep all data bindings, JSON-LD and breadcrumbs untouched.
- [ ] **Step 2:** Services index gets a banner `Card variant="feature"` linking to `/problem-review`.
- [ ] **Step 3:** Gate commands pass. Commit `refactor(website): service/work/product pages use cards`.

### Task 6b: Inner pages B - about, careers, blog, contact, 404 (Haiku)

**Files:** Modify `pages/about.astro`, `pages/careers.astro`, `pages/blog/index.astro`, `pages/blog/[slug].astro` (only non-prose chrome), `pages/contact.astro`, `pages/404.astro`.

- [ ] **Step 1:** Same replacement as 6a. Blog list posts become `Card variant="link"`. Contact aside becomes a `Card` with a "What happens next" list and a link to `/problem-review`. 404 offers links to Home, Problem Review, Contact as cards.
- [ ] **Step 2:** Contact form markup, ids and the `contact-prefill` script are not modified.
- [ ] **Step 3:** Gate commands pass. Commit `refactor(website): about/careers/blog/contact/404 use cards`.

### Task 7: Docs, verification and PR (controller)

- [ ] **Step 1:** Update `CLAUDE.md` §12 (add a "Site cards + Problem Review" bullet: card primitives path, `/problem-review`, owner TODOs: price/turnaround, announcement text, OpenAI chip).
- [ ] **Step 2:** `npm run typecheck && npm run lint && npm run build` from root; all green. `git diff --stat main...HEAD` shows no CRLF churn (`git ls-files --eol` on changed files shows `w/lf`).
- [ ] **Step 3:** `npx astro preview` in `apps/website`; screenshot `/`, `/problem-review`, `/services`, `/work`, `/products`, `/about`, `/blog`, `/contact`, `/404` at 375/768/1280 in light and dark; fix findings. Note reduced-motion limits.
- [ ] **Step 4:** Whole-branch review by the most capable model; fix findings.
- [ ] **Step 5:** Push branch, `gh pr create` (do not merge), report unverified items (Lighthouse not run, animation only checked reduced-motion).
