# Homepage redesign: product-style, contact-led (Approach B)

Date: 2026-12-11 · Status: awaiting owner approval

## Intent and why
Strophic's homepage should feel like grabbit.now and monid.ai: a blunt headline, one clear action, and
*demonstrations* instead of icon cards. The business goal (CLAUDE.md §1) is converting visitors into leads, so
**the single primary action is "contact us"**. The owner chose this when asked what a visitor should do in
10 seconds ("contact").

## Goals
- One primary CTA ("Start a project" -> `/contact`) repeated consistently; no competing equal-weight button.
- A hero that shows what Strophic does through an animated "problem -> agent -> result" demo.
- A "Paste your problem" box in the hero that hands text to the contact form (prefilled), lowering the effort to reach out.
- A top announcement bar (e.g. "Taking on 2 new projects this month") - text editable via the existing Homepage CMS config where practical.
- A scrolling strip of technologies/integrations Strophic works with.
- Replace the icon-card sections (why-us, process, industries) with tighter, larger-type, demo-flavoured versions.
- Keep Lighthouse budgets (CLAUDE.md §8): Perf >95, A11y >95, minimal JS, `prefers-reduced-motion` respected.

## Non-goals
- No live LLM/agent backend, no new API endpoints (that was approach C).
- No fabricated stats, logos, testimonials or client names (the site was deliberately cleaned of these; see CLAUDE.md Phase 5 honesty pass). Demos must be clearly illustrative examples.
- No changes to the admin, API, or database. No new dependencies.
- Inner pages (services, blog, etc.) are not redesigned now; only shared chrome (header CTA, announcement bar) changes.

## Anti-goals
- A page that looks impressive but slows down or hides the contact path.
- Copying Grabbit/Monid text, layout verbatim, or branding. Inspiration only.
- Breaking CMS-driven sections (`getHomepageSections`, `show(...)` toggles) or the static-build fallback.

## Constraints
- Astro static site, Tailwind v4 tokens (`ink-*`, `brand-*` in `src/styles/global.css`), light/dark/system theming (light = reversed ink ramp): all new components must use tokens, not hex.
- Zero-JS by default: demo animation via CSS; tiny inline `<script>` only for the paste box and optional demo cycling. No Framer Motion/React islands.
- Contact form (`pages/contact.astro`) posts to `/api/v1/contact`; its `message` needs >=10 chars. Prefill happens client-side from a query param or `sessionStorage` (no personal data in URLs: use `sessionStorage`).
- Spam: the paste box is only a handoff; the existing honeypot + rate-limit on the form still applies.

## Approaches considered
- **A. Copy/layout refresh only:** cheapest, but doesn't show what Strophic does.
- **B. A + interactive hero demo + paste box + integrations strip (chosen by owner):** best fit for contact goal, stays static/fast.
- **C. Full product rebuild with live agent demo:** needs backend, cost and abuse handling; premature while work/products sections are empty.

## Design (as decided; builder fills in details)
1. **Announcement bar** above `Header.astro`: one line + link to `/contact`; dismissible not required.
2. **Hero** (`Hero.astro`): headline rewritten to short blunt form (my proposal, owner to edit: "Tell us the problem. We ship the system."); subhead one line; paste box (textarea/input + "Start a project" button) as the primary CTA; secondary text link "See what we build". Right/below: CSS-animated demo card styled like a terminal: a messy request in, steps ticking ("Discovering -> Prototyping -> Hardening"), a result line. Static fallback content when motion is reduced or JS is off.
3. **Integrations marquee**: CSS-only horizontal scroll of technology names (text chips, no third-party logos unless licensed); paused under reduced motion.
4. **Sections**: keep services grid (CMS) but with larger type; fold why-us + process into one "How we work" band with the four steps as a connected timeline; drop the industries grid or collapse to a single line of chips (my call: collapse).
5. **Closing CTA** repeats the paste box, so the page ends on the contact action.
6. **Header**: single "Start a project" button; remove the duplicate plain "Contact" link on desktop.
7. **Contact page**: on load, read `sessionStorage["contact-prefill"]` and fill the `message` field, then clear it.

## Left to the builder
Exact copy polish, animation timing/easing, marquee item list (only technologies actually used), mobile layout, and screenshot QA at mobile/desktop in light and dark. Verify with `npm run typecheck && npm run lint && npm run build`, and a visual check in the browser.

## My calls to check
- Headline wording above is a proposal.
- Industries grid collapsed to chips.
- Prefill via `sessionStorage`, not the URL.
- Announcement-bar text is a placeholder; it must reflect real availability before launch.
