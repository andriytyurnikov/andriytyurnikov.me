---
version: 1
slug: "src-routes-home-navbar-friends-page-svelte"
primary_target: "src/routes/(home)/(navbar)/friends/+page.svelte"
related_targets: []
---

# Friends in Craft

## Scope and mode

- Surface: `src/routes/(home)/(navbar)/friends/+page.svelte`, inside the navbar shell, which is already in the sign world.
- Visitor mode: **Read**. The reader's question is "who does this person work alongside, and where do I find them?"
- World: inherits DESIGN.md (the wayfinding sign). No identity change.

## Audience, job, action, proof

- An evaluator or a peer from the home page's foot link or the navbar. About 15 seconds.
- They should see the four fields and the seven people, and follow a link out.
- Proof is the people themselves; every link leaves the site.

## Decisions

- Copy (user, 2026-10-10): keep the four fields and all seven people with their links, as they are. "The warmth of shared craft" epigraph goes. The commented-out Rubakas link stays hidden.
- Links are external: they open in a new tab with `rel="noopener"`, and their arrows say they leave the site.
- Anti-goals: epigraphs, avatars or photos, emoji, cards, eyebrow labels.

- Approved comp: `.impeccable/mocks/decision/friends-connections.png` (surface round, locked on the decision page, 2026-10-10). Comp-led.

## Unresolved

- None.

## Direction contract

THESIS: Friends in Craft is an interchange's connections panel: each field is a line, shown as an inverted badge, and its people are the destinations it reaches. It refuses the avatar card grid.

OWN-WORLD: DESIGN.md's sign: matte enamel #080808, Sign Paint #f6f6f6 lettering in Inter Tight, a white square tile with a black ↗ arrow, white field badges with black lettering, thin white rules, inversion as the only state. Nothing else.

STORY: A peer or evaluator reads "Friends in Craft" at legend scale, scans four lines by field, and follows a name out to that person's site.

FIRST VIEWPORT: The navbar with Friends inverted. A giant white ↗ tile at left with "Friends in Craft" at legend scale beside it. Then four full-width ruled rows: an inverted white badge carrying the field (Radial and Zoom UIs, Mobile & AR/VR, Web³ and DeFi, Ruby on Rails), then that field's people in bold white, each name ending in ↗; Ruby on Rails carries three names on one row. A closing rule, empty enamel below.

FORM: Interchange connections panel, "Connections board", position 1 of 5 on the ordered list, from the surface round (seed 3a82512e), inside the established wayfinding-sign world.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
