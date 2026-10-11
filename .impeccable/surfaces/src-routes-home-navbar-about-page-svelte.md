---
version: 1
slug: "src-routes-home-navbar-about-page-svelte"
primary_target: "src/routes/(home)/(navbar)/about/+page.svelte"
related_targets: []
---

# About

## Scope and mode

- Surface: `src/routes/(home)/(navbar)/about/+page.svelte`, inside the navbar shell, which is already in the sign world.
- Visitor mode: **Read**. The reader's question is "what does this person work with, and does it cover my stack?"
- World: inherits DESIGN.md (the wayfinding sign). No identity change.

## Audience, job, action, proof

- The evaluator (founder, CTO, hiring manager) from the home page's foot link or the navbar, checking the full-stack offer against their own stack. About 20 seconds.
- They should come away with the three-word self-description, the four interests, and the whole stack, then go to the work or get in touch.
- Proof is the stack itself; the Garage carries the craft evidence.

## Decisions

- Copy (user, 2026-10-10): keep the facts, drop the jokes. "Web enthusiast, generalist, tweaker", the four interests (web, typography, interfaces, systems) and the full stack list, set plainly as a stack. The "Know thyself" epigraph and the "Keywords for HR ;)" framing go. No new claims.
- Anti-goals: epigraphs, emoji, photo backgrounds, cards, eyebrow labels.

- Exits are labelled by medium (Email, Telegram, My garage); Email and Telegram carry a copy button before the arrow, as on Home (user, 2026-10-11). On success the copy cell's plate says "Copied" for 1.6s, as on Home; the exit's label is never touched (user, 2026-10-12).
- Approved comp: `.impeccable/mocks/decision/about-exit-board.png` (surface round; the decision page closed unanswered, then the user chose "Exit board" through the question tool, 2026-10-10). Comp-led.

## Unresolved

- Whether the stack should ever be grouped or ranked by depth of experience. Not without the user's facts.

## Direction contract

THESIS: About is a station exit board: the facts first (who he is, what interests him, the whole stack), then numbered ways out to work together. It refuses the bio-with-portrait and the skills tag cloud.

OWN-WORLD: DESIGN.md's sign: matte enamel #080808, Sign Paint #f6f6f6 lettering in Inter Tight, thin white rules, small white numeral tiles with black figures, inversion as the only state. Nothing else.

STORY: An evaluator reads the three words and the interests, checks the stack against their own in seconds, and leaves through an exit: email, Telegram, or My garage.

FIRST VIEWPORT: The navbar with About inverted. "Web enthusiast, generalist, tweaker." at legend scale across the width, "Interested in web, typography, interfaces, systems." beneath. A "Stack" label over the nineteen names in four ruled columns. Then three full-width ruled exit rows, each a white numeral tile (1, 2, 3), a bold label and an arrow at the right end: Email and Telegram (each with a copy cell, ending in ↗), then My garage (→). A closing rule.

FORM: Station exit board, position 5 of 6 on the ordered list, from the surface round (seed 5e906ef0), inside the established wayfinding-sign world.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
