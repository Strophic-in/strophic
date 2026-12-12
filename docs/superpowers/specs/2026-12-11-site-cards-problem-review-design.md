# Site-wide card system + "Problem Review" offer (phase 2 of the redesign)

Date: 2026-12-11 · Status: awaiting owner approval

## Intent and why
Phase 1 redesigned the homepage hero. The owner's feedback: the rest of the site is still plain bordered boxes in
the same purple theme ("I don't see much change"). They asked for shadcn-style card components, a content story of
*"you give us a problem, we study the market, compare, and give you our best solution"*, and an improved look for
all pages in both themes. The business goal is unchanged (CLAUDE.md §1): turn visitors into leads. The new
**Problem Review** offer gives them a concrete, low-commitment thing to ask for.

## Goals
1. **Card system** - shadcn-style anatomy (`Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`,
   `CardFooter`) as zero-JS `.astro` components in `apps/website/src/components/ui/`, with variants: `default`,
   `feature` (bento tile), `comparison`, `link` (whole-card link, hover lift). Token colours only (no hex), light +
   dark safe, reduced-motion safe, keyboard/focus accessible.
2. **Replace ad-hoc boxes** with these cards: ServiceCard, ProductCard, ProjectCard, TestimonialCard, homepage
   sections (process, why-us, industries, newsletter, CTA), about, careers, blog list, contact aside, 404.
3. **Theme polish**: spacing rhythm, depth (hairline borders, soft shadows, gradients), type hierarchy, a bento grid
   on the homepage; consistent page headers. Both themes checked.
4. **Problem Review** (named offer = a short written market scan + options comparison + recommendation, delivered
   before any build):
   - homepage section: *problem brief -> options compared (build / buy / integrate, with trade-offs) -> our
     recommendation*, as an **illustrative** comparison card, clearly labelled as an example;
   - dedicated `/problem-review` page: what you get, how it works, who it's for, FAQ, CTA into the existing
     `ProblemBox` / contact flow;
   - mentions in nav, hero/CTA copy and the services list;
   - SEO: `serviceSchema` + `faqSchema` via `@strophic/seo`, sitemap picks it up automatically.
5. Fold in phase-1 leftovers: remove unused `Stats.astro`; add a pause/play control to the tech marquee (WCAG
   2.2.2); homepage "Why us" stops being an icon-card grid.

## Non-goals / anti-goals
- No API, admin, DB, or dependency changes. No React islands; the website stays static Astro with minimal JS.
- No fabricated clients, stats, testimonials, logos or **prices/turnaround**. Problem Review price and delivery time
  are omitted (the page says "scope and timing confirmed when you contact us") or flagged `TODO(owner)`.
- Not a reskin that regresses Lighthouse (Perf/A11y/SEO > 95) or breaks CMS wiring (`getHomepageSections`, `show`,
  `sec`, `configString`) or the static fallback.
- Must not break the `contact-prefill` sessionStorage handoff; each `ProblemBox` keeps a distinct explicit id.

## Approaches considered
- **A. Astro card components in the website (chosen).** Zero JS, matches the static build, no cross-package risk.
- B. Reuse `packages/ui` (React) via islands: ships JS and hydration on marketing pages; rejected (CLAUDE.md §3).
- C. Pure CSS utility classes (`.card`) with no components: fastest, but no enforced anatomy/variants; rejected.

## Decisions I'm making (correct me)
- Nav gets a "Problem Review" link; header CTA stays "Start a project" (single primary action).
- Problem Review hero uses the same eyebrow/PageHeader treatment; comparison example is one fixed illustrative case
  (e.g. "Support emails take too long to triage") with three options, explicitly labelled "Example, not a real client".
- Announcement bar text stays a placeholder; **owner must confirm** it ("Now booking new projects") and the OpenAI
  entry in the tech marquee.
- Work is built by subagents (Haiku for mechanical migrations, Sonnet for design-judgment), whole-branch review by
  the most capable model; delivered as a PR (not merged) after typecheck/lint/build and browser checks at
  375/768/1280 in light and dark.

## Question for the owner
Approve this design as written, or tell me what to change (the one open call: is it OK that Problem Review shows no
price or turnaround until you give me real numbers?).
