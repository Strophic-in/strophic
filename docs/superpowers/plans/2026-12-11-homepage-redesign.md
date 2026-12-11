# Homepage Redesign (Contact-Led) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the Strophic homepage a Grabbit/Monid-style, product-led look whose single primary action is contacting Strophic.

**Architecture:** All changes are in `apps/website` (static Astro). New small `.astro` components, CSS-only animation added to `global.css`, and two tiny inline scripts (paste-box handoff, contact prefill). No API, admin, DB, or dependency changes.

**Tech Stack:** Astro, Tailwind v4 tokens (`ink-*`, `brand-*`), plain CSS keyframes, vanilla TS in `<script>`.

**Spec:** `docs/superpowers/specs/2026-12-11-homepage-redesign-design.md`

## Global Constraints

- Use design tokens only (`ink-*`, `brand-*`); no hex colours. Must work in light, dark and system themes.
- Zero JS by default: demo + marquee are CSS-only; no React islands, no new dependencies.
- Respect `prefers-reduced-motion` (animations off, final state visible) and no-JS (content still visible).
- No fabricated stats, clients, logos or testimonials. Marquee lists technologies only.
- Do not break CMS wiring: keep `getHomepageSections`, `show(key)`, and `sec(key)` behaviour in `pages/index.astro`.
- No personal data in URLs: prefill uses `sessionStorage` key `contact-prefill`.
- Done gate: `npm run typecheck && npm run lint && npm run build` pass from repo root.

## Review Focus

- Empty/whitespace paste box submit -> goes to `/contact` with no prefill (does not store blanks).
- Pasted text under 10 chars -> contact form still shows its existing "add more detail" validation.
- Very long paste -> truncated to 2000 chars before storing.
- `sessionStorage` unavailable (private mode) -> navigation still works.
- JS disabled -> paste box is a plain link/form to `/contact`; demo shows its final state.
- Reduced motion -> no marquee scroll, no typing/ticking animation.

---

### Task 1: Paste-your-problem box and contact prefill

**Files:**
- Create: `apps/website/src/components/ProblemBox.astro`
- Modify: `apps/website/src/pages/contact.astro` (script block, ~line 138)

**Interfaces:**
- Produces: `<ProblemBox id?: string, size?: "md" | "lg" />` renders a `<form action="/contact" method="get" data-problem-box>` with one `<textarea name="problem">` (labelled, sr-only label) and a submit button "Start a project". Stores trimmed text (max 2000 chars) in `sessionStorage["contact-prefill"]` then navigates to `/contact`.
- Consumes: `Button`/`Icon` styles from existing components for visual parity.

- [ ] **Step 1: Create `ProblemBox.astro`** with the form above; placeholder: "Describe the problem you want solved…". Without JS the form submits GET to `/contact` (the textarea value is dropped; acceptable).
- [ ] **Step 2: Add the script** in the component: on submit, `preventDefault`; if trimmed value is non-empty, `sessionStorage.setItem("contact-prefill", value.slice(0, 2000))` inside try/catch; then `location.href = "/contact"`. Bind via `document.querySelectorAll("[data-problem-box]")` so multiple instances work.
- [ ] **Step 3: In `contact.astro` script**, on load read `contact-prefill`; if present and `#message` is empty, set its value, then `removeItem`. Wrap in try/catch.
- [ ] **Step 4: Verify** `npm run dev -w apps/website`, type text in a temporary ProblemBox usage (Task 3 places it), submit, and confirm the contact message field is prefilled and the storage key is cleared. Expected: prefilled once, empty on reload.
- [ ] **Step 5: Commit** `feat(website): paste-your-problem box with contact prefill`

### Task 2: Announcement bar and single header CTA

**Files:**
- Create: `apps/website/src/components/AnnouncementBar.astro`
- Modify: `apps/website/src/layouts/BaseLayout.astro` (render above `<Header />`, line 53), `apps/website/src/components/Header.astro` (remove the plain "Contact" link, line 49), `apps/website/src/config/site.ts` (add `announcement: { text: string; href: string } | null`)

**Interfaces:**
- Produces: `<AnnouncementBar />` reads `site.announcement`; renders nothing when null. Full-width slim bar, brand-tinted, text + "Contact us ->" link to `/contact`.

- [ ] **Step 1: Add `announcement`** to `site.ts` with placeholder text "Taking on 2 new projects this month" (flag as placeholder in a comment) and href `/contact`.
- [ ] **Step 2: Create the bar** (token colours, `text-sm`, centred, readable in both themes) and render it in `BaseLayout` above the header.
- [ ] **Step 3: Remove the duplicate desktop "Contact" text link** in `Header.astro`; keep the single "Start a project" button (desktop and mobile).
- [ ] **Step 4: Verify** in browser at 375px and 1280px, light and dark: bar visible on all pages, no horizontal scroll, header shows one CTA.
- [ ] **Step 5: Commit** `feat(website): announcement bar and single header CTA`

### Task 3: Hero rewrite with animated demo

**Files:**
- Create: `apps/website/src/components/HeroDemo.astro`
- Modify: `apps/website/src/components/Hero.astro`, `apps/website/src/styles/global.css` (new keyframes in `@layer components`)

**Interfaces:**
- Consumes: `ProblemBox` (Task 1).
- Produces: `<HeroDemo />`, a terminal-style card (mono font, `ink` surface, three dots header) showing: a request line ("Our team re-types orders from email into the ERP."), then steps `Discovering…`, `Prototyping…`, `Hardening…` revealing in sequence, then a result line ("Orders flow in automatically. Illustrative example."). CSS classes `.demo-line` with `animation-delay` custom property `--i`; final state is the default style so no-JS/reduced-motion shows everything.

- [ ] **Step 1: Add keyframes** `demo-reveal` (opacity/translate, 0.5s) and `demo-caret` (blink) to `global.css`; `.demo-line` uses `animation: demo-reveal .5s both; animation-delay: calc(var(--i) * 0.9s)`. Under `prefers-reduced-motion: reduce`, set `animation: none; opacity: 1`.
- [ ] **Step 2: Create `HeroDemo.astro`** with the lines above, `aria-label="Illustrative example of how a Strophic project runs"`, and a visible "Illustrative example" caption (no fake metrics).
- [ ] **Step 3: Rewrite `Hero.astro`**: keep CMS props (`title`, `subtitle`, `badge`); default headline "Tell us the problem. We ship the system."; one-line default subhead; `ProblemBox size="lg"` as primary CTA; secondary text link "See what we build" -> `/work`; two-column on `lg`, stacked on mobile with `HeroDemo` below. Keep the existing grid/glow background; drop the second outline button.
- [ ] **Step 4: Verify** in browser: demo plays once on load; with reduced-motion emulated all lines are visible; LCP element is text (no large image); screenshot at 375/1280, light/dark.
- [ ] **Step 5: Commit** `feat(website): contact-led hero with animated demo`

### Task 4: Technology marquee

**Files:**
- Create: `apps/website/src/components/TechMarquee.astro`
- Modify: `apps/website/src/styles/global.css` (marquee keyframes)

**Interfaces:**
- Produces: `<TechMarquee items?: string[] />`, default items are technologies actually used in this repo/offering (e.g. TypeScript, Python, PostgreSQL, OpenAI, Anthropic, LangChain, Next.js, Astro, Cloudflare, Vercel, Supabase, Stripe). List is duplicated once for a seamless loop; the duplicate has `aria-hidden="true"`; edge fade via mask; `animation: marquee 40s linear infinite`, paused on hover and disabled under reduced motion (wraps instead of scrolling).

- [ ] **Step 1: Add `marquee` keyframes and `.marquee-track` class** in `global.css`.
- [ ] **Step 2: Create the component** (text chips, no logos) with a small "Tools we build with" label.
- [ ] **Step 3: Verify** in browser: loops without a jump, no horizontal page scroll, reduced motion shows static wrapped chips.
- [ ] **Step 4: Commit** `feat(website): technology marquee`

### Task 5: Homepage restructure and closing CTA

**Files:**
- Modify: `apps/website/src/pages/index.astro`, `apps/website/src/components/CTASection.astro`
- Possibly delete usage of: `Stats` section wrapper (keep component file; still shows the honest "currently building" note)

**Interfaces:**
- Consumes: `TechMarquee` (Task 4), `ProblemBox` (Task 1).
- Produces: homepage order: Hero -> TechMarquee -> Services (CMS) -> "How we work" (why-us differentiators + 4 process steps as one connected timeline) -> Industries as a single row of chips -> Featured work -> Featured products -> Testimonials (only if present) -> Newsletter -> Closing CTA containing `ProblemBox`. All `show(key)` toggles and `sec(key)` overrides retained.

- [ ] **Step 1: Insert `<TechMarquee />`** after the hero, gated by `show("hero")`.
- [ ] **Step 2: Merge `why-us` and `process`** into one section ("How we work"): process steps on a vertical/horizontal line with numbers; differentiators as a compact 4-item row beneath. Keep keys `why-us` and `process` toggles working (section renders if either is enabled; each part respects its own toggle).
- [ ] **Step 3: Collapse industries** to wrapped pill chips (name only, icon optional), keeping the `industries` toggle.
- [ ] **Step 4: Update `CTASection`** default title/intro for contact focus ("Tell us what's slowing you down.") and replace its two buttons with `ProblemBox`; keep the `primary*`/`secondary*` props for the CMS but render the secondary only if explicitly provided.
- [ ] **Step 5: Verify** `npm run typecheck && npm run lint && npm run build` from repo root; then view `npm run dev -w apps/website`, scroll the whole page at 375/768/1280 in light and dark, check no console errors.
- [ ] **Step 6: Commit** `feat(website): restructure homepage around contact CTA`

### Task 6: Final QA and docs

**Files:**
- Modify: `CLAUDE.md` (§12 Phase 5 or a short "Homepage redesign" note: announcement bar config in `site.ts`, `contact-prefill` handoff)

- [ ] **Step 1: Run full gate** `npm run typecheck && npm run lint && npm run build`; expected all green.
- [ ] **Step 2: Browser QA checklist:** each Review Focus line above; keyboard-only path reaches the paste box and submit; focus ring visible; no layout shift on load.
- [ ] **Step 3: Optional Lighthouse** on the built site (`npx lighthouse` against preview) and note scores vs budgets (Perf >95, A11y >95); report, don't hide, any miss.
- [ ] **Step 4: Update `CLAUDE.md`** with the two notes above.
- [ ] **Step 5: Commit** `docs: note homepage redesign`

---

## Self-review

- Spec coverage: announcement bar (T2), hero demo + paste box (T1, T3), marquee (T4), section tightening/industries chips/closing CTA (T5), single header CTA (T2), contact prefill via sessionStorage (T1), budgets/QA (T6). No gaps.
- Types/names consistent: `ProblemBox`, `HeroDemo`, `TechMarquee`, `AnnouncementBar`, storage key `contact-prefill`.
- Note: the website has no unit-test runner, so verification is typecheck/lint/build plus explicit browser checks.
