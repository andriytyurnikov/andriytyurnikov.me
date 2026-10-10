---
version: 1
slug: "src-routes-home-page-svelte"
primary_target: "src/routes/(home)/+page.svelte"
related_targets: []
---

# Home page

## Scope and mode

- Surface: `src/routes/(home)/+page.svelte`, the site's home page. It is the first page of a new site-wide look; the Garage, About and Friends follow later in the same world.
- Visitor mode: **Persuade**. Production-ready; the playground is out of scope.

## Audience, job, action, proof

- A founder, CTO or hiring manager arrives from LinkedIn, GitHub or a referral, on a laptop or a phone, with about 30 seconds.
- They should come away with "full-stack product developer, Kyiv" and take one of two equally weighted paths: **Reach me** (email, Telegram) or **The work** (the Garage).
- Proof: the corner note gives the cap height in degrees, computed from the site's own model (1° ≈ 2.4rem) and labelled approximate.

## Decisions

- Route discs: dropped. No extra research line in the Garage module.
- Off the home page: phone number, X link, portrait.
- The h-card microformat classes stay on the new elements (`p-name`, `p-job-title`, `p-locality`, `p-country-name`, `u-email`, `u-url` with `rel="me"`).
- Anti-goals: agency gloss; anything too precious to scan in 30 seconds; any real transit authority's identity, marks or licensed typeface; brand marks of any kind.
- Approved comp: `.impeccable/mocks/home-sign-c.png` (comp-led).
- Memorable moment: two giant opposing arrow tiles over ruled destination rows.

## Unresolved

- How the rem tiers should respond to browser zoom (systemic; out of scope for this page).

## Direction contract

THESIS: The home page is a wayfinding sign. Two equal directions, Reach me and The work, share one enamel panel, and letter heights are set by reading distance, as sign standards always set them. It refuses the developer-portfolio hero with project cards.

OWN-WORLD: A matte near-black enamel panel, edge to edge. White sign lettering in one grotesque. White square arrow tiles carrying black arrows, and thin white rules. Nothing else: no colour, no shadow, no gradient. Every link is a ruled destination row ending in →, and hover or focus inverts the row to a white panel with black type.

STORY: A founder reads "Andriy Tyurnikov · Full-stack product developer — Kyiv, Ukraine" in one glance and sees two equal ways forward. They write, or they open the Garage. The corner note tells them the letters were sized in degrees.

FIRST VIEWPORT: A slim station band: the name on the left, the offer on the right, a rule beneath. Below it, two equal columns at sign scale. Each column has a giant arrow tile (← on the left, → on the right), then a large heading (Reach me / The work — Garage), then ruled full-width rows ending in →: email and Telegram on the left, the five Garage titles on the right. Then a foot strip under a rule: GitHub, LinkedIn, About and Friends on the left, the computed cap-height note on the right. The rows are the primary actions, at equal weight.

FORM: Wayfinding Sign (Kinneir & Calvert / Unimark transit wayfinding). Position 1 on the ordered grounded list, taken as Impeccable's pick card. Seed key aa7e4fb9.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
