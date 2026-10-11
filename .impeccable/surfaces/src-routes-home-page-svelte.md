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
- They should come away with "full-stack product developer, Kyiv" and take one of two equally weighted paths: **Reach me** (email, Telegram, GitHub, LinkedIn, X) or **My garage** (the Garage).
- Proof: the Garage, one tile away.

## Decisions

- Route discs: dropped. No extra research line in the Garage module.
- Off the home page: phone number, portrait. The X link was off too, until the user gave it (2026-10-11): it is the fifth Reach me row, "Twitter/X".
- The h-card microformat classes stay on the new elements (`p-name`, `p-job-title`, `p-locality`, `p-country-name`, `u-email`, `u-url` with `rel="me"`).
- Anti-goals: agency gloss; anything too precious to scan in 30 seconds; any real transit authority's identity, marks or licensed typeface; brand marks of any kind.
- Approved comp: `.impeccable/mocks/home-sign-c.png` (comp-led).
- Memorable moment: two giant arrow tiles, ↗ and →, over ruled destination rows.
- Foot strip removed (user, 2026-10-10): GitHub and LinkedIn are promoted to Reach me rows; About, Friends and the cap-height note leave the home page (About and Friends stay reachable from the navbar on every other page).
- Reach me rows are labelled by medium only (Email, Telegram, GitHub, LinkedIn, Twitter/X), each with a copy button before its arrow (user, 2026-10-11): Email copies the bare address, the others their URL.
- Copy feedback (user, 2026-10-12): on success the copy cell's plate says "Copied" for 1.6s, with the check in the cell; on phones the plate covers the cell and the arrow, a check where the arrow was. The row's label is never replaced or covered (an earlier "Copied" label swap was rejected). Screen readers hear the status line. The hover tip sits to the left of the copy cell, inside the row (user, 2026-10-11).
- Reach me's ↗ tile links to Email (user, 2026-10-11), a pointer-only twin of the Email row as the Garage tile is of its row.
- The Garage row reads "Research, in progress" (user, 2026-10-11, from the critique): it names the kind of work and stays honest that it is unfinished; it was "Work in progress".
- A refused copy shows the address over the row's label, selected, to copy by hand, until the visitor moves on (user, 2026-10-11, from the critique).
- Station band (user, 2026-10-11, from the critique): the offer moves beside the name at the name's size (it had been the smallest text on the page), with the stack beneath as facts, "Rails · Node.js · SvelteKit · PostgreSQL" (About's names). A phone held sideways leaves the facts out to keep fitting.
- Links follow the Leaving Rule (user, 2026-10-10): rows that leave the site end in ↗, rows that stay in →.
- Reach me's tile carries the external-link arrow ↗ (user, 2026-10-10), since every way to reach him leaves the site; My garage's tile keeps →.
- The Garage is labelled "My garage" (user, 2026-10-10): it is a pile of unfinished work, not a portfolio. The legend "The work — Garage" becomes "My garage".
- The Garage's contents leave the home page (user, 2026-10-11: "we expose garage contents too early"). My garage is one destination row, "Research, in progress" (→), to the Garage index, which lists them; the tile also links there as a pointer-only twin of the row.
- Pointing at a link sends its direction's tile arrow on, only ever forward (user, 2026-10-10): out through the tile's far edge and back in from behind. Leaving never interrupts it, and links reached during a play queue one more play (a flag).

## Unresolved

- How the rem tiers should respond to browser zoom (systemic; out of scope for this page).

## Direction contract

THESIS: The home page is a wayfinding sign. Two equal directions, Reach me and My garage, share one enamel panel, and letter heights are set by reading distance, as sign standards always set them. It refuses the developer-portfolio hero with project cards.

OWN-WORLD: A matte near-black enamel panel, edge to edge. White sign lettering in one grotesque. White square arrow tiles carrying black arrows, and thin white rules. Nothing else: no colour, no shadow, no gradient. Every link is a ruled destination row ending in an arrow (→ stays on the site, ↗ leaves it), and hover or focus inverts the row to a white panel with black type.

STORY: A founder reads "Andriy Tyurnikov · Full-stack product developer — Kyiv, Ukraine" in one glance and sees two equal ways forward. They write or follow a profile, or they open the Garage.

FIRST VIEWPORT: A slim station band: the name with the offer beside it at the same size, the stack as facts beneath, a rule under both. Below it, two equal columns at sign scale. Each column has a giant arrow tile (↗ on the left, → on the right), then a large heading (Reach me / My garage), then ruled full-width rows: Email, Telegram, GitHub, LinkedIn and Twitter/X on the left, each with a copy cell and ending in ↗, and on the right one row, "Research, in progress", ending in →, level with Email. No foot strip. The rows are the primary actions, at equal weight.

FORM: Wayfinding Sign (Kinneir & Calvert / Unimark transit wayfinding). Position 1 on the ordered grounded list, taken as Impeccable's pick card. Seed key aa7e4fb9.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
